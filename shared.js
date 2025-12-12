// shared.js -- DB helpers used by index.html, habit.html, study.html, syllabus.html
const DB_KEY = 'HT_DB_v1';

function loadDB(){
  try { return JSON.parse(localStorage.getItem(DB_KEY)) || { months: {}, study: {}, syllabus: {} }; }
  catch(e){ return { months: {}, study: {}, syllabus: {} }; }
}
function saveDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }

function daysInMonthKey(key){ // key = 'YYYY-MM'
  const [y,m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}
function monthKeyFromDate(d){ const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'); return `${y}-${m}`; }
function todayISO(){ return new Date().toISOString().slice(0,10); }

// ensure a month exists in DB (creates default habits if missing)
const defaultHabits = ["Wake up 5 am","2L Water","Self Study","NCERT Bio Reading","20 Push Ups","20 Sit up","3 Pull up","15 min Running","Organic REVISION","Organic Class attend","50 MCQ in Botany","50 MCQ in Zoology","Practice/Solved example of chemistry","Sleep 10 pm","Library at 8:30 am","NOT WATCH","Physics Class","Raj Geo","Raj history","Art","Psyco"];
function ensureMonth(key){
  const db = loadDB();
  if(!db.months[key]){
    const days = daysInMonthKey(key);
    db.months[key] = { month:key, days, habits: defaultHabits.map(h => ({ name:h, checked: Array(days).fill(false) })) };
    saveDB(db);
  }
  return db.months[key];
}

// small helper: compute study totals for a view
function computeStudyTotals(view, monthKey){
  const db = loadDB();
  const today = new Date();
  let hours=0, correct=0, wrong=0;
  if(view === 'daily'){
    const d = todayISO(); const e = db.study[d]; if(e){ hours+=e.hours; correct+=e.mcqCorrect; wrong+=e.mcqWrong; }
  } else if(view === 'weekly') {
    for(let i=0;i<7;i++){ const dt=new Date(); dt.setDate(today.getDate()-i); const s=dt.toISOString().slice(0,10); const e=db.study[s]; if(e){ hours+=e.hours; correct+=e.mcqCorrect; wrong+=e.mcqWrong; } }
  } else {
    Object.keys(db.study).forEach(k => { if(k.startsWith(monthKey)){ const e=db.study[k]; hours+=e.hours; correct+=e.mcqCorrect; wrong+=e.mcqWrong; }});
  }
  return { hours, correct, wrong };
}
