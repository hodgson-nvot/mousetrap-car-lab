/**
 * Mousetrap Car Lab · class sheet sync
 * Paste this whole file into Extensions → Apps Script in your Google Sheet, then deploy it as a web app.
 * Each student's work arrives here while they work and is written into five tabs:
 *   Students · Answers · Studio runs · Real car · Feedback
 * A student's rows are replaced every time new work arrives, so each tab always shows their latest work.
 */
const KEY = 'mt-6b2ec1a4efd5'; // must match sheetKey in js/store.js

const TABS = {
  'Students': ['Student', 'Class', 'Level', 'Last update', 'Sections done', 'Sections', 'XP', 'Rank', 'Challenge',
    'Kit guess (m)', 'Kit model (m)', 'Kit real avg (m)', 'Kit used sample results', 'Studio runs', 'Best model run (m)',
    'Best 3 m time (s)', 'Real-car versions', 'Hallway trials', 'Best hallway run (m)', 'Minutes total',
    'Min: Start here', 'Min: Lab 1', 'Min: Lab 2', 'Min: Lab 3', 'Min: Kit car', 'Min: Studio', 'Min: Real car', 'Min: Finish'],
  'Answers': ['Student', 'Class', 'Level', 'Section', 'Type', 'Question', 'Answer', 'Correct', 'Reason or explanation', 'Answered at'],
  'Studio runs': ['Student', 'Class', 'Run', 'Time', 'Challenge', 'Drive wheel (mm)', 'Front wheel (mm)', 'Body (cm)', 'Axle (mm)',
    'Lever (cm)', 'Trap to axle (cm)', 'String (cm)', 'Tires', 'Added mass (g)', 'Distance (m)', 'Time over 3 m (s)', 'Changed', 'Reflection'],
  'Real car': ['Student', 'Class', 'Version', 'Logged', 'Changes', 'Settings (wheel/front/body/axle/lever/trap/string)', 'Trial distances (m)',
    'Trial times (s)', 'Average distance (m)', 'Observations', 'Next change', 'Error analysis'],
  'Feedback': ['Student', 'Class', 'Sent', 'Tab', 'Type', 'Note']
};

function doGet() {
  return ContentService.createTextOutput('Mousetrap Car Lab class sheet is running.');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.key !== KEY || !d.student || !d.student.name) return done('ignored');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    setup_(ss);
    const key_ = v => String(v || '').replace(/^[=+\-@\s]+/, '').slice(0, 80);
    const name = key_(d.student.name), cls = key_(d.student.period), lvl = clean_(d.student.level);
    const s = d.summary || {}, m = s.minutesByTab || {};
    const when = new Date();
    upsert_(ss.getSheetByName('Students'), name, cls, [name, cls, lvl, when, s.sections, s.sectionList, s.xp, s.level, s.challenge,
      s.kitGuess, s.kitModel, s.kitReal, s.kitSample, s.runs, s.bestRun, s.best3m, s.versions, s.trials, s.bestReal, s.minutes,
      m['Start here'], m['Lab 1'], m['Lab 2'], m['Lab 3'], m['Kit car'], m['Studio'], m['Real car'], m['Finish']].map(clean_));
    replace_(ss.getSheetByName('Answers'), name, cls, (d.answers || []).map(r => [name, cls, lvl].concat(r).map(clean_)));
    replace_(ss.getSheetByName('Studio runs'), name, cls, (d.runs || []).map(r => [name, cls].concat(r).map(clean_)));
    replace_(ss.getSheetByName('Real car'), name, cls, (d.log || []).map(r => [name, cls].concat(r).map(clean_)));
    replace_(ss.getSheetByName('Feedback'), name, cls, (d.feedback || []).map(r => [name, cls].concat(r).map(clean_)));
    return done('ok');
  } catch (err) {
    return done('error: ' + err);
  } finally {
    lock.releaseLock();
  }
}

function done(t) { return ContentService.createTextOutput(t); }

/* text that starts with = + - @ is stored as plain text, never as a formula */
function clean_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)) { const dt = new Date(v); if (!isNaN(dt)) return dt; }
  if (typeof v === 'string') { const t = v.slice(0, 5000); return /^[=+\-@]/.test(t) ? "'" + t : t; }
  return v;
}

function setup_(ss) {
  Object.keys(TABS).forEach(n => {
    let sh = ss.getSheetByName(n);
    if (!sh) {
      sh = ss.insertSheet(n);
      sh.getRange(1, 1, 1, TABS[n].length).setValues([TABS[n]]).setFontWeight('bold').setBackground('#1c2029').setFontColor('#ffffff');
      sh.setFrozenRows(1); sh.setFrozenColumns(2);
    }
  });
  const first = ss.getSheets()[0];
  if (first.getName() === 'Sheet1' && first.getLastRow() === 0) ss.deleteSheet(first);
}

function upsert_(sh, name, cls, row) {
  const n = sh.getLastRow();
  if (n > 1) {
    const keys = sh.getRange(2, 1, n - 1, 2).getValues();
    for (let i = 0; i < keys.length; i++) {
      if (keys[i][0] === name && keys[i][1] === cls) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return; }
    }
  }
  sh.appendRow(row);
}

function replace_(sh, name, cls, rows) {
  const width = sh.getLastColumn() || (rows[0] ? rows[0].length : 1);
  const n = sh.getLastRow();
  let keep = [];
  if (n > 1) keep = sh.getRange(2, 1, n - 1, width).getValues().filter(r => !(r[0] === name && r[1] === cls));
  const all = keep.concat(rows.map(r => { const x = r.slice(0, width); while (x.length < width) x.push(''); return x; }));
  if (n > 1) sh.getRange(2, 1, n - 1, width).clearContent();
  if (all.length) sh.getRange(2, 1, all.length, width).setValues(all);
}
