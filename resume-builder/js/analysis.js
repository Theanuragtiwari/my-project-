(function(){
  const resumeIdEl = document.getElementById('resumeId');
  const resumeJsonEl = document.getElementById('resumeJson');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const fetchRolesBtn = document.getElementById('fetchRolesBtn');
  const targetRoleSel = document.getElementById('targetRole');
  const gaugeCanvas = document.getElementById('gaugeCanvas');
  const scoreText = document.getElementById('scoreText');
  const breakdownEl = document.getElementById('breakdown');
  const recsEl = document.getElementById('recommendations');
  const improvementsEl = document.getElementById('improvements');

  async function loadRoles(){
    try{
      const res = await fetch('http://localhost:4000/api/roles');
      const j = await res.json();
      if(!j.ok) throw new Error(j.error||'failed to load');
      targetRoleSel.innerHTML = '<option value="">(none)</option>' + j.roles.map(r=>' <option>'+r+'</option>').join('');
    }catch(e){ alert('Roles load error: '+e.message); }
  }

  function drawGauge(score){
    const ctx = gaugeCanvas.getContext('2d');
    const w = gaugeCanvas.width, h = gaugeCanvas.height, cx = w/2, cy = h/2, r = 64;
    ctx.clearRect(0,0,w,h);
    // background circle
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fillStyle='#111'; ctx.fill();
    // arc for score (0-100 -> -135deg to +135deg)
    const start = -Math.PI*0.75; const end = start + (score/100)*(Math.PI*1.5);
    // color
    let color = '#34d399'; if(score<50) color='#f97316'; if(score<30) color='#ef4444';
    ctx.beginPath(); ctx.lineWidth = 12; ctx.strokeStyle = '#222'; ctx.arc(cx,cy,r, start, start + Math.PI*1.5); ctx.stroke();
    ctx.beginPath(); ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.lineCap='round'; ctx.arc(cx,cy,r, start, end); ctx.stroke();
    scoreText.textContent = score + ' / 100';
  }

  function renderResult(j){
    drawGauge(j.atsScore);
    breakdownEl.innerHTML = '<pre style="white-space:pre-wrap">' + JSON.stringify(j.breakdown, null, 2) + '</pre>';
    recsEl.innerHTML = '';
    (j.recommendations || []).forEach(r=>{
      const div = document.createElement('div');
      div.innerHTML = `<strong>${r.role}</strong> — match ${r.match}%<br>Missing: ${ (r.missingKeywords||[]).join(', ') }<br>Actions: ${ (r.actionItems||[]).join('; ') }`;
      recsEl.appendChild(div);
    });
    improvementsEl.innerHTML = '';
    (j.improvements || []).forEach(i=>{ const li = document.createElement('li'); li.textContent = i; improvementsEl.appendChild(li); });
  }

  async function analyzePayload(payload, targetRole){
    try{
      const body = Object.assign({}, payload || {});
      if(targetRole) body.targetRole = targetRole;
      const res = await fetch('http://localhost:4000/api/analyze', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
      const j = await res.json();
      if(!j.ok) throw new Error(j.error || 'analyze failed');
      renderResult(j);
    }catch(e){ alert('Analyze error: '+e.message); }
  }

  analyzeBtn.addEventListener('click', async ()=>{
    const id = resumeIdEl.value.trim();
    const targetRole = targetRoleSel.value;
    if(id){
      try{
        const res = await fetch('http://localhost:4000/api/resume/'+encodeURIComponent(id));
        const j = await res.json();
        if(!j.ok) throw new Error(j.error||'fetch failed');
        const row = j.row;
        const payload = {
          summary: row.summary,
          education: row.education,
          skills: row.skills,
          experience: row.experience,
          projects: row.projects
        };
        analyzePayload(payload, targetRole);
      }catch(e){ alert('Load resume error: '+e.message); }
    } else {
      try{
        const txt = resumeJsonEl.value.trim();
        if(!txt) return alert('Paste resume JSON or provide id');
        const obj = JSON.parse(txt);
        analyzePayload(obj, targetRole);
      }catch(e){ alert('Invalid JSON: '+e.message); }
    }
  });

  fetchRolesBtn.addEventListener('click', loadRoles);

  // auto-load roles
  loadRoles();

  // if URL has ?id=.. prefill
  const qp = new URLSearchParams(window.location.search);
  if(qp.get('id')) resumeIdEl.value = qp.get('id');
})();
