(function(window){
  window.IWP = window.IWP || {};
  const ns = window.IWP;

  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function readFields(){
    return {
      role: document.getElementById('role')?document.getElementById('role').value.trim():'',
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      location: document.getElementById('location').value.trim(),
      summary: document.getElementById('summary').value.trim(),
      education: document.getElementById('education').value.trim(),
      skills: document.getElementById('skills').value.trim(),
      projects: document.getElementById('projects').value.trim(),
      experience: document.getElementById('experience').value.trim()
    };
  }

  function renderPreview(data, previewEl){
    if(!previewEl) previewEl = document.getElementById('resume-preview');
    if(!previewEl) return;
    previewEl.innerHTML = '';
    const h1 = document.createElement('h1'); h1.textContent = data.name || 'Your Name';
    const h3 = document.createElement('h3'); h3.textContent = (data.email || '') + (data.phone?(' • '+data.phone):'');
    const sum = document.createElement('p'); sum.textContent = data.summary || '';
    previewEl.appendChild(h1); previewEl.appendChild(h3); previewEl.appendChild(sum);

    if(data.education){ const ed = document.createElement('div'); ed.innerHTML = '<h4>Education</h4>' + data.education.split('\n').map(line=>'<div>'+escapeHtml(line)+'</div>').join(''); previewEl.appendChild(ed); }
    if(data.skills){ const sk = document.createElement('div'); sk.innerHTML = '<h4>Skills</h4>' + '<div>'+escapeHtml(data.skills).split(',').map(s=>' <span>'+s.trim()+'</span>').join(', ')+'</div>'; previewEl.appendChild(sk); }
    if(data.experience){ const ex = document.createElement('div'); ex.innerHTML = '<h4>Experience</h4>' + data.experience.split('\n\n').map(block=>'<div>'+escapeHtml(block).replace(/\n/g,'<br>')+'</div>').join(''); previewEl.appendChild(ex); }
    if(data.projects){ const pr = document.createElement('div'); pr.innerHTML = '<h4>Projects</h4>' + data.projects.split('\n').map(line=>'<div>'+escapeHtml(line)+'</div>').join(''); previewEl.appendChild(pr); }
  }

  function saveLocal(data){ localStorage.setItem('iwp.resume', JSON.stringify(data)); }
  function loadLocal(){ try{ const raw = localStorage.getItem('iwp.resume'); return raw?JSON.parse(raw):null; }catch(e){ return null; } }
  function fillForm(data){ if(!data) return; ['name','email','phone','location','summary','education','skills','projects','experience'].forEach(k=>{ const el = document.getElementById(k); if(el) el.value = data[k]||''; }); }

  // set role when filling
  function fillRole(data){ const el = document.getElementById('role'); if(!el) return; el.value = data.role || '' }

  function findKeywords(text){ const kw = ['javascript','react','node','express','sql','mongodb','python','linux','security','devops','docker']; const found=[]; const lower=text.toLowerCase(); kw.forEach(k=>{ if(lower.includes(k)) found.push(k); }); return found; }
  function checkRoleKeywords(role, text){ const lower = text.toLowerCase(); const map = { frontend: ['javascript','react','css','html','webpack','vite','accessibility','performance'], backend: ['node','express','api','sql','database','postgres','mysql','mongodb','docker'], security: ['security','pentest','vulnerability','xss','csrf','encryption','pw','auth','oauth'], data: ['data','machine','ml','python','pandas','numpy','sql','model'] }; const req = map[role] || []; const missing=[]; req.forEach(k=>{ if(!lower.includes(k)) missing.push(k); }); return missing; }

  function analyzeInline(data){
    const analysisEl = document.getElementById('analysis'); if(!analysisEl) return;
    analysisEl.innerHTML = '';
    const text = [data.summary, data.experience, data.projects].join(' ');
    const words = text.split(/\s+/).filter(Boolean);
    const len = words.length;
    const keywords = findKeywords(text);
    const gaps = [];
    if(!data.summary) gaps.push('Missing summary');
    if(!data.skills) gaps.push('No skills listed');
    if(!data.experience) gaps.push('No experience listed');
    if(!data.education) gaps.push('No education listed');
    const aLen = document.createElement('div'); aLen.className='analysis-item'; aLen.textContent = 'Length: '+len+' words';
    const aKey = document.createElement('div'); aKey.className='analysis-item'; aKey.textContent = 'Keywords: '+(keywords.length?keywords.join(', '):'None found');
    const aG = document.createElement('div'); aG.className='analysis-item'; aG.textContent = 'Gaps: '+(gaps.length?gaps.join('; '):'Good');
    analysisEl.appendChild(aLen); analysisEl.appendChild(aKey); analysisEl.appendChild(aG);
  }

  async function analyzeAuto(data){
    // Prefer server analyzer when available, fallback to inline analyzer
    const payload = {
      summary: data.summary,
      education: data.education,
      skills: data.skills,
      experience: data.experience,
      projects: data.projects,
      role: data.role
    };
    const analysisEl = document.getElementById('analysis');
    if(!analysisEl) return;
    analysisEl.innerHTML = '<div class="muted">Running analysis...</div>';
    try{
      const res = await fetch('http://localhost:4000/api/analyze', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
      const j = await res.json();
      if(j && j.ok){
        // render a compact summary
        analysisEl.innerHTML = '';
        const score = document.createElement('div'); score.className='analysis-item'; score.textContent = 'ATS score: ' + (j.atsScore||0) + ' / 100';
        analysisEl.appendChild(score);
        const br = document.createElement('div'); br.className='analysis-item'; br.innerHTML = '<strong>Top recommendations</strong>: ' + ((j.recommendations||[]).slice(0,3).map(r=>r.role+'('+r.match+'%)').join(', ') || 'None');
        analysisEl.appendChild(br);
        const missing = document.createElement('div'); missing.className='analysis-item'; missing.textContent = 'Missing keywords: ' + ((j.recommendations && j.recommendations[0] && j.recommendations[0].missingKeywords && j.recommendations[0].missingKeywords.join(', ')) || 'N/A');
        analysisEl.appendChild(missing);
        return j;
      }else{
        // fallback
        analyzeInline(data);
        return null;
      }
    }catch(e){
      // network/server not available -> fallback to inline analyzer
      analyzeInline(data);
      return null;
    }
  }

  function bindForm(){
    const saveBtn = document.getElementById('save-btn');
    const previewBtn = document.getElementById('preview-btn');
    const xmlBtn = document.getElementById('xml-btn');
    const uploadBtn = document.getElementById('upload-btn');
    const pdfBtn = document.getElementById('pdf-btn');
    const printBtn = document.getElementById('print-btn');

    const loadByIdBtn = document.getElementById('loadByIdBtn');
    const loadResumeIdInput = document.getElementById('loadResumeId');
    const clearFormBtn = document.getElementById('clearFormBtn');
    const loadStatus = document.getElementById('loadStatus');
    const generateBtn = document.getElementById('generate-btn');
    const sampleRoleSel = document.getElementById('sampleRole');

    saveBtn && saveBtn.addEventListener('click', ()=>{ const data = readFields(); saveLocal(data); alert('Saved locally'); });
      previewBtn && previewBtn.addEventListener('click', async ()=>{ const data = readFields(); renderPreview(data); await analyzeAuto(data); });
    xmlBtn && xmlBtn.addEventListener('click', ()=>{ const data = readFields(); window.IWP.export.exportXML(data); });
      uploadBtn && uploadBtn.addEventListener('click', async ()=>{ const data = readFields(); try{ const json = await window.IWP.export.uploadXML(data); if(json && json.ok){ alert('Uploaded — saved id '+json.id); localStorage.setItem('iwp.lastSavedId', String(json.id)); updateLastSavedDisplay(); } }catch(e){ alert('Upload error: '+e.message); } });
    pdfBtn && pdfBtn.addEventListener('click', ()=>{ const data = readFields(); renderPreview(data); window.IWP.export.exportPDF(data); });
    printBtn && printBtn.addEventListener('click', ()=>{ const data = readFields(); const w = window.open('','_blank'); w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Print Resume</title><style>body{font-family:Arial;padding:20px;color:#111}h1{margin:0}h3{color:#555}</style></head><body>'); w.document.write(document.getElementById('resume-preview').innerHTML); w.document.write('</body></html>'); w.document.close(); w.print(); });

    // Load by ID
    if(loadByIdBtn && loadResumeIdInput){
      loadByIdBtn.addEventListener('click', async ()=>{
        const id = loadResumeIdInput.value.trim();
        if(!id) return alert('Enter resume id');
        if(loadStatus) loadStatus.textContent = 'Loading...';
        try{
          await loadResumeById(id);
          if(loadStatus) loadStatus.textContent = 'Loaded resume '+id;
        }catch(e){
          if(loadStatus) loadStatus.textContent = 'Load failed: '+e.message;
          alert('Load failed: '+e.message);
        }
      });
    }

    // Clear form
    if(clearFormBtn){
      clearFormBtn.addEventListener('click', ()=>{
        ['name','email','phone','location','summary','education','skills','projects','experience','role'].forEach(k=>{ const el = document.getElementById(k); if(el) el.value = ''; });
        renderPreview({});
        if(document.getElementById('analysis')) document.getElementById('analysis').innerHTML = '';
        if(loadStatus) loadStatus.textContent = '';
      });
    }

    // Generate sample resume
    if(generateBtn && sampleRoleSel){
      generateBtn.addEventListener('click', ()=>{
        const role = (sampleRoleSel.value || '').trim();
        const sample = generateSample(role);
        if(sample){
          fillForm(sample); fillRole(sample); saveLocal(sample); renderPreview(sample); analyzeAuto(sample);
          if(loadStatus) loadStatus.textContent = 'Generated sample for '+(role||'generic');
        } else {
          alert('No sample available');
        }
      });
    }

    // load existing
    const existing = loadLocal(); if(existing){ fillForm(existing); fillRole(existing); }
    updateLastSavedDisplay();
    // initial preview
    const initialData = readFields(); renderPreview(initialData); analyzeInline(initialData);
  }

  function updateLastSavedDisplay(){
    const id = localStorage.getItem('iwp.lastSavedId');
    const el = document.getElementById('lastSavedId'); if(el) el.textContent = id?('Last saved ID: '+id):'No resume saved to server';
    const el2 = document.getElementById('lastSavedIdIndex'); if(el2) el2.textContent = id?('Last saved ID: '+id):'';
  }

  async function loadResumeById(id){
    if(!id) throw new Error('id required');
    const res = await fetch('http://localhost:4000/api/resume/'+encodeURIComponent(id));
    if(!res.ok) throw new Error('Network error: '+res.status+' '+res.statusText);
    const j = await res.json().catch(()=>null);
    if(!j || !j.ok) throw new Error((j && j.error) ? j.error : 'Invalid server response');
    const row = j.row || {};
    // Fill form fields from row
    fillForm(row);
    fillRole(row);
    // Save to local so preview/load functions work
    saveLocal({ name: row.name, email: row.email, phone: row.phone, location: row.location, summary: row.summary, education: row.education, skills: row.skills, projects: row.projects, experience: row.experience, role: row.role });
    renderPreview(row);
    await analyzeAuto(row);
    // update lastSavedId if server returned id
    if(j.id) localStorage.setItem('iwp.lastSavedId', String(j.id));
    updateLastSavedDisplay();
    return j;
  }

    // Generate sample resume content for a given role (simple templates)
    function generateSample(role){
      const templates = {
        frontend: {
          name: 'Alex Frontend',
          email: 'alex.frontend@example.com',
          phone: '9876543210',
          role: 'Frontend Developer',
          location: 'City, Country',
          summary: 'Frontend developer with experience building responsive web apps using React, modern CSS and performance optimizations.',
          education: 'BSc Computer Science | University X | 2024',
          skills: 'JavaScript, React, HTML, CSS, Webpack, Vite, Accessibility',
          projects: 'Portfolio Site | Single-page React portfolio\nUI Library | Reusable components',
          experience: 'Frontend Intern | Startup Y | Jun 2024 - Aug 2024 | Built features in React and improved page load by 30%'
        },
        backend: {
          name: 'Sam Backend',
          email: 'sam.backend@example.com',
          phone: '9876501234',
          role: 'Backend Developer',
          location: 'City, Country',
          summary: 'Backend developer focused on APIs, databases and scalable services using Node.js and SQL.',
          education: 'BTech IT | University Z | 2023',
          skills: 'Node.js, Express, MySQL, REST APIs, Docker, SQL',
          projects: 'API Service | RESTful API for product catalog\nETL Pipeline | Data ingestion scripts',
          experience: 'Backend Intern | Company A | May 2023 - Jul 2023 | Built API endpoints and optimized queries'
        },
        security: {
          name: 'Riley Sec',
          email: 'riley.sec@example.com',
          phone: '9001122334',
          role: 'Security Engineer',
          location: 'City, Country',
          summary: 'Security-focused engineer with experience in vulnerability analysis, penetration testing and secure coding.',
          education: 'BSc Cybersecurity | Institute Q | 2022',
          skills: 'Pentesting, XSS, CSRF, OWASP, Burp Suite, Kali, Linux',
          projects: 'Web App Audit | Discovered and remediated XSS issues\nAutomation Scripts | Security scanning automation',
          experience: 'Security Intern | SecFirm | Jun 2022 - Aug 2022 | Performed web app pentests and wrote reports'
        },
        data: {
          name: 'Dana Data',
          email: 'dana.data@example.com',
          phone: '8123456789',
          role: 'Data Analyst',
          location: 'City, Country',
          summary: 'Data analyst with hands-on experience in Python, pandas and building dashboards to drive insights.',
          education: 'BSc Mathematics | College B | 2023',
          skills: 'Python, pandas, SQL, Excel, Visualization, ML basics',
          projects: 'Sales Dashboard | Built interactive dashboard\nModeling | Prototype ML model for churn',
          experience: 'Data Intern | Analytics Co | Jun 2023 - Aug 2023 | Built ETL and reports'
        }
      };
      if(!role) return templates.frontend; // default
      const key = role.toLowerCase();
      return templates[key] || templates.frontend;
    }

  ns.form = { readFields, renderPreview, saveLocal, loadLocal, fillForm, bindForm, updateLastSavedDisplay, loadResumeById };
})(window);
