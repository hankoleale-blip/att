# Attendly — Class Attendance MVP

A simple React + Vite attendance app. Create classes, add students, mark daily Present/Absent attendance, and export monthly PDF reports.

## Run locally
1. Install Node.js (18 or newer).
2. Extract this ZIP and open the folder in a terminal.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite.

## Deploy to Vercel
1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. No environment variables or backend are required.

## Data and privacy
- Data is stored in browser `localStorage` under `attendly-v1`.
- It stays in the browser profile/device where it was entered; it is not synced between devices.
- Clearing browser site data can erase attendance records. Export reports regularly and keep a backup before changing browsers/devices.
- This MVP does not include authentication or cloud backup.

## PDF report logic
Only dates with at least one saved attendance mark are considered marked days. Each student's percentage is Present / (Present + Absent) for that student. Unmarked dates are excluded.
