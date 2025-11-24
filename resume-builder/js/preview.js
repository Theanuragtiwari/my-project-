(function(){
  const preview = document.getElementById('resume-preview');
  const refreshBtn = document.getElementById('refreshBtn');
  const fetchServerBtn = document.getElementById('fetchServerBtn');
  const fetchId = document.getElementById('fetchId');

  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function render(data){
    preview.innerHTML = '';
    const h1 = document.createElement('h1'); h1.textContent = data.name || 'Your Name';
    const h3 = document.createElement('h3'); h3.textContent = (data.email || '') + (data.phone?(' • '+data.phone):'');
    const sum = document.createElement('p'); sum.textContent = data.summary || '';
    preview.appendChild(h1); preview.appendChild(h3); preview.appendChild(sum);

    if(data.education){ const ed = document.createElement('div'); ed.innerHTML = '<h4>Education</h4>' + data.education.split('\n').map(line=>'<div>'+escapeHtml(line)+'</div>').join(''); preview.appendChild(ed); }
    if(data.skills){ const sk = document.createElement('div'); sk.innerHTML = '<h4>Skills</h4>' + '<div>'+escapeHtml(data.skills).split(',').map(s=>' <span>'+s.trim()+'</span>').join(', ')+'</div>'; preview.appendChild(sk); }
    if(data.experience){ const ex = document.createElement('div'); ex.innerHTML = '<h4>Experience</h4>' + data.experience.split('\n\n').map(block=>'<div>'+escapeHtml(block).replace(/\n/g,'<br>')+'</div>').join(''); preview.appendChild(ex); }
    if(data.projects){ const pr = document.createElement('div'); pr.innerHTML = '<h4>Projects</h4>' + data.projects.split('\n').map(line=>'<div>'+escapeHtml(line)+'</div>').join(''); preview.appendChild(pr); }
  }

  function loadLocal(){
    try{ const raw = localStorage.getItem('iwp.resume'); if(!raw) return null; return JSON.parse(raw); }catch(e){return null}
  }

  refreshBtn.addEventListener('click', ()=>{ const d = loadLocal(); if(!d) return alert('No local resume saved'); render(d); });
  fetchServerBtn.addEventListener('click', async ()=>{
    const id = fetchId.value.trim(); if(!id) return alert('Enter id');
    try{ const res = await fetch('http://localhost:4000/api/resume/'+encodeURIComponent(id)); const j = await res.json(); if(!j.ok) return alert('Load error: '+(j.error||'unknown')); render(j.row); }catch(e){ alert('Fetch error: '+e.message) }
  });

  // auto load from local on open
  const initial = loadLocal(); if(initial) render(initial);
})();
