(async function(){
  const listEl = document.getElementById('list');
  const preview = document.getElementById('resume-preview');
  const rawXml = document.getElementById('raw-xml');

  function el(tag,txt,cls){ const e = document.createElement(tag); if(txt) e.textContent = txt; if(cls) e.className = cls; return e; }

  async function fetchList(){
    listEl.innerHTML = 'Loading...';
    try{
      const res = await fetch('http://localhost:4000/api/resumes');
      if(!res.ok) throw new Error('Network error: '+res.status+' '+res.statusText);
      const j = await res.json().catch(()=>null);
      if(!j || !j.ok) throw new Error((j && j.error) ? j.error : 'Invalid server response');
      renderList(j.rows);
    }catch(e){
      listEl.innerHTML = '';
      const msg = document.createElement('div'); msg.className='muted'; msg.textContent = 'Unable to load resumes: '+e.message;
      const hint = document.createElement('div'); hint.className='muted'; hint.style.marginTop='8px'; hint.textContent = 'Make sure the server is running at http://localhost:4000 (see server/README).';
      const retry = document.createElement('button'); retry.textContent = 'Retry'; retry.className='mini'; retry.style.marginTop='8px'; retry.addEventListener('click', fetchList);
      listEl.appendChild(msg); listEl.appendChild(hint); listEl.appendChild(retry);
    }
  }

  function renderList(rows){
    listEl.innerHTML = '';
    if(!rows || rows.length===0){ listEl.textContent = 'No resumes found.'; return; }
    const ul = document.createElement('ul'); ul.style.listStyle='none'; ul.style.padding='0';
    rows.forEach(r=>{
      const li = document.createElement('li'); li.style.padding='8px 0'; li.style.borderBottom='1px solid rgba(255,255,255,0.03)';
      const name = el('strong', r.name || '(no name)'); name.style.marginRight='8px';
      const meta = document.createElement('span');
      const dateStr = (function(){ try{ const d = new Date(r.created_at); return isNaN(d.getTime()) ? (r.created_at||'') : d.toLocaleString(); }catch(e){ return r.created_at||''; } })();
      meta.textContent = (r.email||'') + (dateStr?(' — '+dateStr):''); meta.style.color='var(--muted)'; meta.style.marginLeft='8px';

      const actions = document.createElement('span'); actions.style.float='right';
      const viewBtn = document.createElement('button'); viewBtn.textContent = 'View'; viewBtn.className='mini'; viewBtn.addEventListener('click', ()=>loadResume(r.id));
      const analyzeBtn = document.createElement('button'); analyzeBtn.textContent = 'Analyze'; analyzeBtn.className='mini'; analyzeBtn.style.marginLeft='8px'; analyzeBtn.addEventListener('click', ()=>{ window.open('analysis.html?id='+encodeURIComponent(r.id),'_blank'); });
      const dlBtn = document.createElement('button'); dlBtn.textContent = 'Download XML'; dlBtn.className='mini'; dlBtn.style.marginLeft='8px'; dlBtn.addEventListener('click', ()=>{ if(r.raw_xml){ const blob = new Blob([r.raw_xml], {type:'application/xml'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download=(r.name? r.name.replace(/\s+/g,'_') : 'resume') + '.xml'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); } else { alert('No raw XML available for this resume.'); } });

      actions.appendChild(viewBtn); actions.appendChild(analyzeBtn); actions.appendChild(dlBtn);

      li.appendChild(name); li.appendChild(meta); li.appendChild(actions);
      ul.appendChild(li);
    });
    listEl.appendChild(ul);
  }

  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function renderPreviewFromRow(row){
    preview.innerHTML = '';
    rawXml.textContent = row.raw_xml || '';
    const h1 = document.createElement('h1'); h1.textContent = row.name || 'Your Name';
    const h3 = document.createElement('h3'); h3.textContent = (row.email || '') + (row.phone?(' • '+row.phone):'');
    const sum = document.createElement('p'); sum.textContent = row.summary || '';
    preview.appendChild(h1); preview.appendChild(h3); preview.appendChild(sum);

    if(row.education){ const ed = document.createElement('div'); ed.innerHTML = '<h4>Education</h4>' + escapeHtml(row.education).split('\n').map(l=>'<div>'+l+'</div>').join(''); preview.appendChild(ed); }
    if(row.skills){ const sk = document.createElement('div'); sk.innerHTML = '<h4>Skills</h4><div>'+escapeHtml(row.skills)+'</div>'; preview.appendChild(sk); }
    if(row.experience){ const ex = document.createElement('div'); ex.innerHTML = '<h4>Experience</h4>' + escapeHtml(row.experience).replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>'); preview.appendChild(ex); }
    if(row.projects){ const pr = document.createElement('div'); pr.innerHTML = '<h4>Projects</h4>' + escapeHtml(row.projects).split('\n').map(l=>'<div>'+l+'</div>').join(''); preview.appendChild(pr); }
  }

  async function loadResume(id){
    preview.innerHTML = 'Loading...'; rawXml.textContent = '';
    try{
      const res = await fetch('http://localhost:4000/api/resume/'+encodeURIComponent(id));
      if(!res.ok) throw new Error('Network error: '+res.status+' '+res.statusText);
      const j = await res.json().catch(()=>null);
      if(!j || !j.ok) throw new Error((j && j.error) ? j.error : 'Invalid server response');
      renderPreviewFromRow(j.row);
    }catch(e){ preview.innerHTML = 'Error: '+e.message }
  }

  // bind refresh button
  const refreshBtn = document.getElementById('refreshList'); if(refreshBtn) refreshBtn.addEventListener('click', fetchList);

  // initial
  fetchList();
})();
