import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, ArrowDownToLine, CalendarDays, Check, ChevronDown, ClipboardCheck, GraduationCap, LayoutDashboard, Plus, Search, Settings2, Trash2, Users, X, Menu } from "lucide-react";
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
 const [draftAttendance,setDraftAttendance]=useState(()=>JSON.parse(JSON.stringify(load().attendance||{})));
 const [notice,setNotice]=useState("");
 const [page,setPage]=useState("Overview");
 const [mobileNavOpen,setMobileNavOpen]=useState(false);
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
 const selectedReportClass=data.classes.find(c=>c.id===reportClass)||data.classes[0];
 const getStatus=(cid,sid,d)=>draftAttendance?.[cid]?.[d]?.[sid]||"";
 const getSavedStatus=(cid,sid,d)=>data.attendance?.[cid]?.[d]?.[sid]||"";
 const setStatus=(cid,sid,d,status)=>setDraftAttendance(prev=>{const day={...(prev[cid]?.[d]||{})};if(status)day[sid]=status;else delete day[sid];return {...prev,[cid]:{...(prev[cid]||{}),[d]:day}}});
 const isDirty=()=>JSON.stringify(draftAttendance?.[activeId]?.[date]||{})!==JSON.stringify(data.attendance?.[activeId]?.[date]||{});
 const changeAttendanceContext=(change)=>{if(isDirty()){if(!confirm("You have unsaved attendance changes. Discard them and continue?"))return;setDraftAttendance(prev=>({...prev,[activeId]:{...(prev[activeId]||{}),[date]:{...(data.attendance?.[activeId]?.[date]||{})}}}));}change();};
 function saveAttendance(){const day=draftAttendance?.[activeId]?.[date]||{};setData(prev=>({...prev,attendance:{...prev.attendance,[activeId]:{...(prev.attendance?.[activeId]||{}),[date]:{...day}}}}));setNotice("Attendance saved successfully.");window.setTimeout(()=>setNotice(""),3000)}
 const todayStats=useMemo(()=>{let p=0,a=0;data.classes.forEach(c=>c.students.forEach(s=>{let v=getSavedStatus(c.id,s.id,today());if(v==="Present")p++;if(v==="Absent")a++}));return {p,a}},[data]);
 const markedCount=active?active.students.filter(s=>getStatus(active.id,s.id,date)).length:0;
 const allStudents=data.classes.reduce((n,c)=>n+c.students.length,0);
 function addClass(e){e.preventDefault();if(!className.trim())return;const c={id:uid(),name:className.trim(),students:[]};setData(p=>({...p,classes:[...p.classes,c]}));setActiveId(c.id);setClassName("");setModal("");setPage("Classes")}
 function addStudent(e){e.preventDefault();if(!studentName.trim()||!active)return;setData(p=>({...p,classes:p.classes.map(c=>c.id===active.id?{...c,students:[...c.students,{id:uid(),name:studentName.trim()}]}:c)}));setStudentName("");setModal("")}
 function removeStudent(sid){if(!confirm("Delete this student? Attendance history for this student will remain in saved records."))return;setData(p=>({...p,classes:p.classes.map(c=>c.id===active.id?{...c,students:c.students.filter(s=>s.id!==sid)}:c)}))}
 function removeClass(cid){if(!confirm("Delete this class and its attendance records?"))return;setData(p=>{const att={...p.attendance};delete att[cid];return {...p,classes:p.classes.filter(c=>c.id!==cid),attendance:att}});if(activeId===cid)setActiveId(data.classes.find(c=>c.id!==cid)?.id||"")}
 function exportPDF(){
   try {
     const c=selectedReportClass;
     if(!c) throw new Error("Please select a class.");
     if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Please select a valid month.");
     const [y,m]=month.split("-").map(Number);
     const days=new Date(y,m,0).getDate();
     const dates=Array.from({length:days},(_,i)=>`${month}-${String(i+1).padStart(2,"0")}`);
     const rows=c.students.map(student=>{
       const marks=dates.map(d=>data.attendance?.[c.id]?.[d]?.[student.id]).filter(v=>v==="Present"||v==="Absent");
       const present=marks.filter(v=>v==="Present").length;
       const absent=marks.filter(v=>v==="Absent").length;
       const total=present+absent;
       return [student.name,String(present),String(absent),total?`${(present/total*100).toFixed(1)}%`:"—"];
     });
     const doc=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
     const monthLabel=new Date(y,m-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"});
     doc.setFont("helvetica","bold");doc.setFontSize(20);doc.setTextColor(31,39,53);doc.text("Attendance Report",14,20);
     doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(100);doc.text(`Class: ${c.name}`,14,29);doc.text(`Month: ${monthLabel}`,14,35);
     const markedDates=dates.filter(d=>c.students.some(st=>{const v=data.attendance?.[c.id]?.[d]?.[st.id];return v==="Present"||v==="Absent"})).length;
     doc.setFontSize(9);doc.text(`Students: ${c.students.length}    Dates with attendance: ${markedDates}`,14,42);
     autoTable(doc,{startY:49,head:[["Student name","Present days","Absent days","Attendance %"]],body:rows.length?rows:[["No students in this class","—","—","—"]],theme:"grid",headStyles:{fillColor:[28,35,50],textColor:255,fontStyle:"bold"},alternateRowStyles:{fillColor:[247,248,250]},styles:{font:"helvetica",fontSize:9,cellPadding:3.2,textColor:[45,51,61]},columnStyles:{1:{halign:"center"},2:{halign:"center"},3:{halign:"center"}},margin:{left:14,right:14}});
     const present=rows.reduce((n,r)=>n+Number(r[1]),0),absent=rows.reduce((n,r)=>n+Number(r[2]),0);
     const finalY=doc.lastAutoTable?.finalY||55;
     doc.setFontSize(9);doc.setTextColor(80);doc.text(`Total present marks: ${present}     Total absent marks: ${absent}`,14,Math.min(finalY+10,280));
     const slug=c.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"class";
     doc.save(`${slug}-${monthLabel.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-attendance.pdf`);
   } catch(error) {
     console.error("Monthly attendance PDF generation failed:",error);
     setNotice(`PDF download failed: ${error?.message||"Please try again."}`);
     window.setTimeout(()=>setNotice(""),5000);
   }
 }
 const nav=[["Overview",LayoutDashboard],["Classes",GraduationCap],["Attendance",ClipboardCheck],["Reports",Activity]];
 return <div className="app-shell">
  <aside id="primary-navigation" className={`sidebar ${mobileNavOpen?"mobile-open":""}`}><div className="brand"><div className="brand-icon"><ClipboardCheck size={20}/></div><span>attendly</span></div><div className="nav-label">WORKSPACE</div>{nav.map(([n,I])=><button key={n} className={`nav-item ${page===n?"selected":""}`} onClick={()=>{setPage(n);setMobileNavOpen(false)}}><I size={18}/>{n}</button>)}<div className="side-bottom"><div className="side-note"><div className="note-icon"><Settings2 size={17}/></div><div><b>Private by design</b><small>Your data stays in this browser.</small></div></div></div></aside>
  <main className="main"><header className="topbar"><button className="mobile-menu-toggle" aria-label={mobileNavOpen?"Close navigation menu":"Open navigation menu"} aria-expanded={mobileNavOpen} aria-controls="primary-navigation" onClick={()=>setMobileNavOpen(v=>!v)}>{mobileNavOpen?<X size={20}/>:<Menu size={20}/>}</button><div className="mobile-brand"><div className="brand-icon"><ClipboardCheck size={18}/></div>attendly</div><div className="crumb">Workspace <span>/</span> {page}</div><div className="top-right"><span className="local-pill"><i/> Saved locally</span><div className="avatar">A</div></div></header>{mobileNavOpen&&<button className="mobile-nav-backdrop" aria-label="Close navigation menu" onClick={()=>setMobileNavOpen(false)}/>}
  <div className="content">
   {page==="Overview"&&<><div className="page-heading"><div><div className="eyebrow">YOUR CLASSROOM, ORGANIZED</div><h1>Good morning.</h1><p>Here’s your attendance at a glance.</p></div><button className="primary" onClick={()=>setPage("Attendance")}><ClipboardCheck size={16}/> Take attendance</button></div>
    <div className="stats"><Stat icon={GraduationCap} label="Total classes" value={data.classes.length}/><Stat icon={Users} label="Total students" value={allStudents}/><Stat icon={Check} label="Present today" value={todayStats.p}/><Stat icon={X} label="Absent today" value={todayStats.a}/></div>
    <div className="section-head"><div><h2>Your classes</h2><p>Choose a class to manage students and attendance.</p></div><button className="subtle-btn" onClick={()=>setModal("class")}><Plus size={16}/> Add class</button></div>
    <div className="class-grid">{data.classes.map((c,i)=><button className="class-card" key={c.id} onClick={()=>{setActiveId(c.id);setPage("Classes")}}><div className="class-card-top"><div className={`class-symbol tone-${i%4}`}><GraduationCap size={20}/></div><span className="card-arrow">↗</span></div><h3>{c.name}</h3><p>{c.students.length} students</p><div className="class-card-foot"><span>Manage class</span><span>→</span></div></button>)}<button className="add-card" onClick={()=>setModal("class")}><span><Plus size={20}/></span><b>Create a class</b><small>Add a new group of students</small></button></div>
   </>}
   {page==="Classes"&&<><div className="page-heading"><div><div className="eyebrow">CLASSROOM MANAGEMENT</div><h1>Your classes</h1><p>Add students and keep each class organized.</p></div><button className="primary" onClick={()=>setModal("class")}><Plus size={16}/> Add class</button></div><div className="two-panel"><section className="panel class-list"><div className="panel-title"><h2>All classes</h2><span>{data.classes.length} total</span></div>{data.classes.map(c=><button key={c.id} onClick={()=>setActiveId(c.id)} className={`class-select ${active?.id===c.id?"active":""}`}><div className="mini-symbol"><GraduationCap size={17}/></div><div><b>{c.name}</b><small>{c.students.length} students</small></div><span className="chev">›</span></button>)}</section><section className="panel"><div className="panel-title"><div><h2>{active?.name||"Select a class"}</h2><span>{active?.students.length||0} students</span></div>{active&&<button className="icon-btn danger" title="Delete class" onClick={()=>removeClass(active.id)}><Trash2 size={16}/></button>}</div>{active&&<><div className="student-toolbar"><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find student"/></div><button className="primary small" onClick={()=>setModal("student")}><Plus size={15}/> Add student</button></div><div className="student-list">{active.students.filter(s=>s.name.toLowerCase().includes(query.toLowerCase())).map((s,i)=><div className="student-row" key={s.id}><div className="student-avatar">{s.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</div><span>{s.name}</span><button className="icon-btn danger" onClick={()=>removeStudent(s.id)}><Trash2 size={15}/></button></div>)}{active.students.length===0&&<Empty title="No students yet" text="Add students to start taking attendance."/>}</div></>}</section></div></>}
   {page==="Attendance"&&<><div className="page-heading"><div><div className="eyebrow">DAILY RECORD</div><h1>Take attendance</h1><p>Mark each student present or absent.</p></div><div className="date-control"><CalendarDays size={17}/><input type="date" value={date} onChange={e=>changeAttendanceContext(()=>setDate(e.target.value))}/></div></div><section className="panel attendance-panel"><div className="attendance-head"><div className="select-wrap"><label>CLASS</label><select value={active?.id||""} onChange={e=>changeAttendanceContext(()=>setActiveId(e.target.value))}>{data.classes.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select><ChevronDown size={15}/></div><div className="attendance-progress"><b>{markedCount} of {active?.students.length||0}</b><span>marked</span></div></div>{active?.students.length? <><div className="mark-all"><span>STUDENT LIST</span><div><button onClick={()=>active.students.forEach(s=>setStatus(active.id,s.id,date,"Present"))}>All present</button><button onClick={()=>active.students.forEach(s=>setStatus(active.id,s.id,date,"Absent"))}>All absent</button></div></div><div className="attendance-list">{active.students.map((s,i)=>{const st=getStatus(active.id,s.id,date);return <div className="attendance-row" key={s.id}><div className="student-avatar">{s.name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}</div><div className="att-name"><b>{s.name}</b><small>Student {String(i+1).padStart(2,"0")}</small></div><div className="status-buttons"><button className={st==="Present"?"present active": "present"} onClick={()=>setStatus(active.id,s.id,date,st==="Present"?"":"Present")}><Check size={14}/> Present</button><button className={st==="Absent"?"absent active":"absent"} onClick={()=>setStatus(active.id,s.id,date,st==="Absent"?"":"Absent")}><X size={14}/> Absent</button></div></div>})}</div><div className="save-hint"><span>{isDirty()?"You have unsaved changes.":"Attendance is saved on this device."}</span><span>{date}</span></div><div className="save-actions"><button className="primary" onClick={saveAttendance} disabled={!isDirty()}><Check size={16}/> Save Attendance</button></div></>:<Empty title="No students in this class" text="Add students from the Classes page before taking attendance."/>}</section></>}
   {page==="Reports"&&<><div className="page-heading"><div><div className="eyebrow">MONTHLY SUMMARY</div><h1>Attendance reports</h1><p>Export a clean PDF report for any class and month.</p></div></div><section className="panel report-panel"><div className="report-icon"><Activity size={22}/></div><h2>Build a monthly report</h2><p>Select a class and month to generate a student-wise attendance summary.</p><div className="report-fields"><div className="field"><label>CLASS</label><select value={selectedReportClass?.id||""} onChange={e=>setReportClass(e.target.value)}>{data.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="field"><label>MONTH</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></div></div><div className="report-preview"><div><span>Students included</span><b>{selectedReportClass?.students.length||0}</b></div><div><span>Marked days</span><b>{(()=>{const c=selectedReportClass;if(!c)return 0;return Object.entries(data.attendance?.[c.id]||{}).filter(([d,marks])=>d.startsWith(month)&&Object.values(marks||{}).some(v=>v==="Present"||v==="Absent")).length})()}</b></div></div><button className="primary download" disabled={!data.classes.length} onClick={exportPDF}><ArrowDownToLine size={17}/> Download monthly PDF</button><small className="privacy-copy">Only saved attendance records are included. Unmarked dates are not counted as present or absent.</small></section></>}
  </div></main>{notice&&<div className={`toast ${notice.startsWith("PDF download failed")?"toast-error":""}`} role="status">{notice}</div>}
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal("")}}><form className="modal" onSubmit={modal==="class"?addClass:addStudent}><button type="button" className="modal-close" onClick={()=>setModal("")}><X size={18}/></button><div className="modal-icon">{modal==="class"?<GraduationCap/>:<Users/>}</div><h2>{modal==="class"?"Create a class":"Add a student"}</h2><p>{modal==="class"?"Give your new class a name.":"Add a student to "+(active?.name||"this class")+"."}</p><label>{modal==="class"?"CLASS NAME":"STUDENT NAME"}</label><input autoFocus value={modal==="class"?className:studentName} onChange={e=>modal==="class"?setClassName(e.target.value):setStudentName(e.target.value)} placeholder={modal==="class"?"e.g. Taekwondo Beginners":"Enter full name"} required/><button className="primary modal-submit" type="submit"><Plus size={16}/> {modal==="class"?"Create class":"Add student"}</button></form></div>}
 </div>
}
function Stat({icon:Icon,label,value}){return <div className="stat-card"><div className="stat-icon"><Icon size={18}/></div><div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div></div>}
function Empty({title,text}){return <div className="empty"><div><Users size={21}/></div><b>{title}</b><p>{text}</p></div>}
createRoot(document.getElementById("root")).render(<App/>);