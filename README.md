# Mousetrap Car Lab

A web app for the TeacherGeek Mousetrap Vehicle 2.0 unit. Students learn the physics screen by screen, model the kit car, design their own car in a 3D studio, race friends' designs, and turn in their work. The teacher dashboard (Race control) builds a class view, leaderboards and a Class Grand Prix from the turned-in files.

## Pages
- `index.html` — the student app
- `teacher.html` — Race control, the teacher dashboard

## Put it online (free, no accounts for students)
Any static host works. Two easy options:
1. **Netlify Drop**: go to app.netlify.com/drop, sign in, and drag this whole folder onto the page. You get a link in a few seconds.
2. **GitHub Pages**: create a repository, upload this folder's files, then Settings → Pages → deploy from the main branch.

## Teacher settings
Open `js/store.js` and edit the block at the top:
- `codes` — the class codes students type (standard and honors)
- `teacherCode` — your code to preview with every tab unlocked
- `minRuns` — Studio runs required before each new real-car version
- `trial` — `true` shows "Fill in sample results" in the Kit car tab; set `false` for a class with built cars

Class periods are in the sign-in list in `index.html` (search for "Engineering 1 Period 6").

## Class sheet (optional)
To collect every student's answers in a Google Sheet that updates while they work, follow `apps-script/SETUP.md`, then put the web app URL in `sheetUrl` in `js/store.js`.

## How data works
Work saves in each student's browser (same computer and browser each time). On the Finish tab, students press **Download my work** and turn in the file (for example on Google Classroom). Drop all the files onto Race control to see the class. Nothing is sent to any server.
