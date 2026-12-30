import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, ArrowDownToLine, CalendarDays, Check, ChevronDown, ClipboardCheck, GraduationCap, LayoutDashboard, Plus, Search, Settings2, Trash2, Users, X } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./styles.css";

const KEY = "attendly-v1";
const today = () => new Date().toISOString().slice(0,10);
const uid = () => Math.random().toString(36).slice(2,10);
const seed = {
  classes: [
    {id:"c1",name:"Taekwondo Beginners",students:[{id:"s1",name:"Aarav Sharma"},{id:"s2",name:"Rohan Patil"},{id:"s3",name:"Ishita Deshmukh"}]},
    {id:"c2",name:"Taekwondo Advanced",students:[{id:"s4",name:"Aditya Kulkarni"},{id:"s5",name:"Kabir Shah"}]}
  ],
  attendance: {}
};
function load(){try{return JSON.parse(localStorage.getItem(KEY))||seed}catch{return seed}}
function App(){
 const [data,setData]=useState(load);
 const [page,setPage]=useState("Overview");
 const [activeId,setActiveId]=useState("c1");
 const [date,setDate]=useState(today());
 const [month,setMonth]=useState(today().slice(0,7));
 const [query,setQuery]=useState("");
 const [modal,setModal]=useState("");
 const [className,setClassName]=useState("");
 const [studentName,setStudentName]=useState("");
 const [editStudent,setEditStudent]=useState(null);
 const [reportClass,setReportClass]=useState("c1");
 useEffect(()=>localStorage.setItem(KEY,JSON.stringify(data)),[data]);
 const active=data.classes.find(c=>c.id===activeId)||data.classes[0];
 const getStatus=(cid,sid,d)=>data.attendance?.[cid]?.[d]?.[sid]||"";
 const setStatus=(cid,sid,d,status)=>setData(prev=>({...prev,attendance:{...prev.attendance,[cid]:{...(prev.attendance?.[cid]||{}),[d]:{...(prev.attendance?.[cid]?.[d]||{}),[sid]:status}}}}));
 const todayStats=useMemo(()=>{let p=0,a=0;data.classes.forEach(c=>c.students.forEach(s=>{let v=getStatus(c.id,s.id,today());if(v==="Present")p++;if(v==="Absent")a++}));return {p,a}},[data]);
 const markedCount=active?active.students.filter(s=>getStatus(active.id,s.id,date)).length:0;
 const allStudents=data.classes.reduce((n,c)=>n+c.students.length,0);
 function addClass(e){e.preventDefault();if(!className.trim())return;const c={id:uid(),name:className.trim(),students:[]};setData(p=>({...p,classes:[...p.classes,c]}));setActiveId(c.id);setClassName("");setModal("");setPage("Classes")}
 function addStudent(e){e.preventDefault();if(!studentName.trim()||!active)return;setData(p=>({...p,classes:p.classes.map(c=>c.id===active.id?{...c,students:[...c.students,{id:uid(),name:studentName.trim()}]}:c)}));setStudentName("");setModal("")}
 function removeStudent(sid){if(!confirm("Delete this student? Attendance history for this student will remain in saved records."))return;setData(p=>({...p,classes:p.classes.map(c=>c.id===active.id?{...c,students:c.students.filter(s=>s.id!==sid)}:c)}))}
 function removeClass(cid){if(!confirm("Delete this class and its attendance records?"))return;setData(p=>{const att={...p.attendance};delete att[cid];return {...p,classes:p.classes.filter(c=>c.id!==cid),attendance:att}});if(activeId===cid)setActiveId(data.classes.find(c=>c.id!==cid)?.id||"")}
 function exportPDF(){
   const c=data.classes.find(x=>x.id===reportClass);if(!c)return;
   const [y,m]=month.split("-").map(Number);const days= new Date(y,m,0).getDate();
   const dates=Array.from({length:days},(_,i)=>`${month}-${String(i+1).padStart(2,"0")}`).filter(d=>c.students.some(s=>getStatus(c.id,s.id,d)));
   const rows=c.students.map(s=>{const p=dates.filter(d=>getStatus(c.id,s.id,d)==="Present").length;const a=dates.filter(d=>getStatus(c.id,s.id,d)==="Absent").length;const total=p+a;return [s.name,p,a,total?`${Math.round(p/total*100)}%`:"—"]});
   const doc=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
   doc.setFont("helvetica","bold");doc.setFontSize(20);doc.text("Attendance Report",14,20);
   doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(100);doc.text(c.name,14,28);doc.text(new Date(y,m-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"}),14,34);
   doc.setFontSize(9);doc.text(`Marked attendance days: ${dates.length}`,14,42);
   autoTable(doc,{startY:48,head:[["Student","Present","Absent","Attendance"]],body:rows,theme:"grid",headStyles:{fillColor:[28,35,50]},styles:{fontSize:9,cellPadding:3}});
   const present=rows.reduce((n,r)=>n+Number(r[1]),0),absent=rows.reduce((n,r)=>n+Number(r[2]),0);
   doc.setFontSize(9);doc.setTextColor(80);doc.text(`Total present marks: ${present}     Total absent marks: ${absent}`,14,doc.lastAutoTable.finalY+10);
   doc.save(`${c.name.replace(/[^a-z0-9]+/gi,"-").toLowerCase()}-${month}-attendance.pdf`);
 }
 const nav=[["Overview",LayoutDashboard],["Classes",GraduationCap],["Attendance",ClipboardCheck],["Reports",Activity]];
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-icon"><ClipboardCheck size={20}/></div><span>attendly</span></div><div className="nav-label">WORKSPACE</div>{nav.map(([n,I])=><button key={n} className={`nav-item ${page===n?"selected":""}`} onClick={()=>setPage(n)}><I size={18}/>{n}</button>)}<div className="side-bottom"><div className="side-note"><div className="note-icon"><Settings2 size={17}/></div><div><b>Private by design</b><small>Your data stays in this browser.</small></div></div></div></aside>
  <main className="main"><header className="topbar"><div className="mobile-brand"><div className="brand-icon"><ClipboardCheck size={18}/></div>attendly</div><div className="crumb">Workspace <span>/</span> {page}</div><div className="top-right"><span className="local-pill"><i/> Saved locally</span><div className="avatar">A</div></div></header>
  <div className="content">
   {page==="Overview"&&<><div className="page-heading"><div><div className="eyebrow">YOUR CLASSROOM, ORGANIZED</div><h1>Good morning.</h1><p>Here’s your attendance at a glance.</p></div><button className="primary" onClick={()=>setPage("Attendance")}><ClipboardCheck size={16}/> Take attendance</button></div>
    <div className="stats"><Stat icon={GraduationCap} label="Total classes" value={data.classes.length}/><Stat icon={Users} label="Total students" value={allStudents}/><Stat icon={Check} label="Present today" value={todayStats.p}/><Stat icon={X} label="Absent today" value={todayStats.a}/></div>
    <div className="section-head"><div><h2>Your classes</h2><p>Choose a class to manage students and attendance.</p></div><button className="subtle-btn" onClick={()=>setModal("class")}><Plus size={16}/> Add class</button></div>
    <div className="class-grid">{data.classes.map((c,i)=><button className="class-card" key={c.id} onClick={()=>{setActiveId(c.id);setPage("Classes")}}><div className="class-card-top"><div className={`class-symbol tone-${i%4}`}><GraduationCap size={20}/></div><span className="card-arrow">↗</span></div><h3>{c.name}</h3><p>{c.students.length} students</p><div className="class-card-foot"><span>Manage class</span><span>→</span></div></button>)}<button className="add-card" onClick={()=>setModal("class")}><span><Plus size={20}/></span><b>Create a class</b><small>Add a new group of students</small></button></div>
   </>}
   {page==="Classes"&&<><div className="page-heading"><div><div className="eyebrow">CLASSROOM MANAGEMENT</div><h1>Your classes</h1><p>Add students and keep each class organized.</p></div><button className="primary" onClick={()=>setModal("class")}><Plus size={16}/> Add class</button></div><div className="two-panel"><section className="panel class-list"><div className="panel-title"><h2>All classes</h2><span>{data.classes.length} total</span></div>{data.classes.map(c=><button key={c.id} onClick={()=>setActiveId(c.id)} className={`class-select ${active?.id===c.id?"active":""}`}><div className="mini-symbol"><GraduationCap size={17}/></div><div><b>{c.name}</b><small>{c.students.length} students</small></div><span className="chev">›</span></button>)}</section><section className="panel"><div className="panel-title"><div><h2>{active?.name||"Select a class"}</h2><span>{active?.students.length||0} students</span></div>{active&&<button className="icon-btn danger" title="Delete class" onClick={()=>removeClass(active.id)}><Trash2 size={16}/></button>}</div>{active&&<><div className="student-toolbar"><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find student"/></div><button className="primary small" onClick={()=>setModal("student")}><Plus size={15}/> Add student</button></div><div className="student-list">{active.students.filter(s=>s.name.toLowerCase().includes(query.toLowerCase())).map((s,i)=><div className="student-row" key={s.id}><div className="student-avatar">{s.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</div><span>{s.name}</span><button className="icon-btn danger" onClick={()=>removeStudent(s.id)}><Trash2 size={15}/></button></div>)}{active.students.length===0&&<Empty title="No students yet" text="Add students to start taking attendance."/>}</div></>}</section></div></>}
   {page==="Attendance"&&<><div className="page-heading"><div><div className="eyebrow">DAILY RECORD</div><h1>Take attendance</h1><p>Mark each student present or absent.</p></div><div className="date-control"><CalendarDays size={17}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div></div><section className="panel attendance-panel"><div className="attendance-head"><div className="select-wrap"><label>CLASS</label><select value={active?.id||""} onChange={e=>setActiveId(e.target.value)}>{data.classes.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select><ChevronDown size={15}/></div><div className="attendance-progress"><b>{markedCount} of {active?.students.length||0}</b><span>marked</span></div></div>{active?.students.length? <><div className="mark-all"><span>STUDENT LIST</span><div><button onClick={()=>active.students.forEach(s=>setStatus(active.id,s.id,date,"Present"))}>All present</button><button onClick={()=>active.students.forEach(s=>setStatus(active.id,s.id,date,"Absent"))}>All absent</button></div></div><div className="attendance-list">{active.students.map((s,i)=>{const st=getStatus(active.id,s.id,date);return <div className="attendance-row" key={s.id}><div className="student-avatar">{s.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</div><div className="att-name"><b>{s.name}</b><small>Student {String(i+1).padStart(2,"0")}</small></div><div className="status-buttons"><button className={st==="Present"?"present active": "present"} onClick={()=>setStatus(active.id,s.id,date,st==="Present"?"":"Present")}><Check size={14}/> Present</button><button className={st==="Absent"?"absent active":"absent"} onClick={()=>setStatus(active.id,s.id,date,st==="Absent"?"":"Absent")}><X size={14}/> Absent</button></div></div>})}</div><div className="save-hint"><span><Check size={15}/> Changes save automatically on this device.</span><span>{date}</span></div></>:<Empty title="No students in this class" text="Add students from the Classes page before taking attendance."/>}</section></>}
   {page==="Reports"&&<><div className="page-heading"><div><div className="eyebrow">MONTHLY SUMMARY</div><h1>Attendance reports</h1><p>Export a clean PDF report for any class and month.</p></div></div><section className="panel report-panel"><div className="report-icon"><Activity size={22}/></div><h2>Build a monthly report</h2><p>Select a class and month to generate a student-wise attendance summary.</p><div className="report-fields"><div className="field"><label>CLASS</label><select value={reportClass} onChange={e=>setReportClass(e.target.value)}>{data.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="field"><label>MONTH</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></div></div><div className="report-preview"><div><span>Students included</span><b>{data.classes.find(c=>c.id===reportClass)?.students.length||0}</b></div><div><span>Marked days</span><b>{(()=>{const c=data.classes.find(x=>x.id===reportClass);if(!c)return 0;return Object.keys(data.attendance?.[c.id]||{}).filter(d=>d.startsWith(month)).length})()}</b></div></div><button className="primary download" disabled={!data.classes.find(c=>c.id===reportClass)?.students.length} onClick={exportPDF}><ArrowDownToLine size={17}/> Download monthly PDF</button><small className="privacy-copy">Only saved attendance records are included. Unmarked dates are not counted as present or absent.</small></section></>}
  </div></main>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal("")}}><form className="modal" onSubmit={modal==="class"?addClass:addStudent}><button type="button" className="modal-close" onClick={()=>setModal("")}><X size={18}/></button><div className="modal-icon">{modal==="class"?<GraduationCap/>:<Users/>}</div><h2>{modal==="class"?"Create a class":"Add a student"}</h2><p>{modal==="class"?"Give your new class a name.":"Add a student to "+(active?.name||"this class")+"."}</p><label>{modal==="class"?"CLASS NAME":"STUDENT NAME"}</label><input autoFocus value={modal==="class"?className:studentName} onChange={e=>modal==="class"?setClassName(e.target.value):setStudentName(e.target.value)} placeholder={modal==="class"?"e.g. Taekwondo Beginners":"Enter full name"} required/><button className="primary modal-submit" type="submit"><Plus size={16}/> {modal==="class"?"Create class":"Add student"}</button></form></div>}
 </div>
}
function Stat({icon:Icon,label,value}){return <div className="stat-card"><div className="stat-icon"><Icon size={18}/></div><div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div></div>}
function Empty({title,text}){return <div className="empty"><div><Users size={21}/></div><b>{title}</b><p>{text}</p></div>}
createRoot(document.getElementById("root")).render(<App/>);