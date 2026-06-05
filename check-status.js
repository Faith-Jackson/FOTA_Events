fetch("http://localhost:3000/api/db/status").then(r => r.text()).then(t => { console.log("STATUS:", t.substring(0, 100)); process.exit(0); }).catch(e => { console.error(e); process.exit(1); });
