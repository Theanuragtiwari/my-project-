require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const xml2js = require('xml2js');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
// accept text/xml and application/xml as raw text
app.use(bodyParser.text({ type: ['application/xml', 'text/xml', 'application/*+xml'], limit: '1mb' }));
app.use(bodyParser.json({ limit: '1mb' }));

let pool;
async function initDb(){
  pool = await mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'iwp_resumes',
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    charset: 'utf8mb4'
  });
  // ensure table exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS resumes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      name VARCHAR(255) NULL,
      email VARCHAR(255) NULL,
      phone VARCHAR(100) NULL,
      location VARCHAR(255) NULL,
      raw_xml LONGTEXT,
      summary TEXT,
      education TEXT,
      skills TEXT,
      experience TEXT,
      projects TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
}

app.post('/api/resume', async (req, res) => {
  try{
    const contentType = (req.headers['content-type']||'').toLowerCase();
    let parsed = {};
    let rawXml = null;

    if(contentType.includes('xml') && typeof req.body === 'string'){
      rawXml = req.body;
      // parse XML
      const parser = new xml2js.Parser({explicitArray:false, trim:true});
      const obj = await parser.parseStringPromise(rawXml);
      // obj.resume expected
      const r = obj && obj.resume ? obj.resume : {};
      parsed.name = r.personal && r.personal.name || '';
      parsed.email = r.personal && r.personal.email || '';
      parsed.phone = r.personal && r.personal.phone || '';
      parsed.location = r.personal && r.personal.location || '';
      parsed.summary = r.summary || '';
      parsed.education = (r.education && r.education.item) ? (Array.isArray(r.education.item)?r.education.item.join('\n'):r.education.item) : '';
      parsed.skills = (r.skills && r.skills.skill) ? (Array.isArray(r.skills.skill)?r.skills.skill.join(', '):r.skills.skill) : '';
      parsed.experience = (r.experience && r.experience.entry) ? (Array.isArray(r.experience.entry)?r.experience.entry.join('\n\n'):r.experience.entry) : '';
      parsed.projects = (r.projects && r.projects.project) ? (Array.isArray(r.projects.project)?r.projects.project.join('\n'):r.projects.project) : '';
    } else if (req.body && typeof req.body === 'object'){
      parsed = req.body;
    } else {
      return res.status(400).json({ok:false,error:'Unsupported content type or empty body'});
    }

    // sanitization helpers
    const stripTags = (s='') => String(s).replace(/<[^>]*>/g,'').trim();
    const validEmail = (e='') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
    const validPhone = (p='') => /^[0-9+()\-\s]{6,30}$/.test(p);

    // sanitize parsed fields
    Object.keys(parsed).forEach(k=>{ if(typeof parsed[k] === 'string') parsed[k] = stripTags(parsed[k]); });

    // basic validation
    const errors = [];
    if(!parsed.name && !parsed.email) errors.push('Provide at least a name or an email');
    if(parsed.email && !validEmail(parsed.email)) errors.push('Invalid email format');
    if(parsed.phone && !validPhone(parsed.phone)) errors.push('Invalid phone format');
    if(parsed.summary && parsed.summary.length > 5000) errors.push('Summary too long');
    if(errors.length) return res.status(400).json({ok:false,errors});

    // trim overly long fields
    ['name','email','phone','location'].forEach(k=>{ if(parsed[k] && parsed[k].length>255) parsed[k]=parsed[k].slice(0,255); });

    // insert into DB
    const [result] = await pool.execute(
      `INSERT INTO resumes (name,email,phone,location,raw_xml,summary,education,skills,experience,projects)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [parsed.name||null, parsed.email||null, parsed.phone||null, parsed.location||null, rawXml, parsed.summary||null, parsed.education||null, parsed.skills||null, parsed.experience||null, parsed.projects||null]
    );

    res.json({ok:true,id:result.insertId});
  }catch(err){
    console.error('resume post error', err);
    res.status(500).json({ok:false,error:err.message});
  }
});

// list resumes with basic pagination
app.get('/api/resumes', async (req,res)=>{
  try{
    const page = Math.max(1, parseInt(req.query.page||'1'));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit||'20')));
    const offset = (page-1)*limit;
    const [rows] = await pool.query('SELECT id,created_at,name,email,phone,location,summary FROM resumes ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
    res.json({ok:true,page,limit,rows});
  }catch(err){
    console.error('resumes list error', err);
    res.status(500).json({ok:false,error:err.message});
  }
});

// get a single resume (full record)
app.get('/api/resume/:id', async (req,res)=>{
  try{
    const id = parseInt(req.params.id);
    if(!id) return res.status(400).json({ok:false,error:'invalid id'});
    const [rows] = await pool.query('SELECT * FROM resumes WHERE id=?', [id]);
    if(!rows || rows.length===0) return res.status(404).json({ok:false,error:'not found'});
    // return row, but avoid exposing any internal-only fields (none yet)
    res.json({ok:true,row:rows[0]});
  }catch(err){
    console.error('resume fetch error', err);
    res.status(500).json({ok:false,error:err.message});
  }
});

// ATS analyzer: accepts JSON resume and returns score, breakdown, and role recommendations
app.post('/api/analyze', async (req, res) => {
  try{
    // accept application/json
    const r = req.body;
    if(!r || typeof r !== 'object') return res.status(400).json({ok:false,error:'Expect JSON resume object in request body'});

    // Normalized fields
    const summary = String(r.summary || '').trim();
    const education = String(r.education || '').trim();
    const skillsRaw = String(r.skills || '').trim();
    const experienceRaw = String(r.experience || '').trim();
    const projects = String(r.projects || '').trim();

    const skills = skillsRaw ? skillsRaw.split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean).map(s=>s.toLowerCase()) : [];
    const experienceBlocks = experienceRaw ? experienceRaw.split(/\n\n+/).map(b=>b.trim()).filter(Boolean) : [];

    // 1) Sections present (out of 5): Summary, Education, Skills, Experience, Projects
    const sectionsList = ['summary','education','skills','experience','projects'];
    const present = {
      summary: !!summary,
      education: !!education,
      skills: skills.length>0,
      experience: experienceBlocks.length>0,
      projects: !!projects
    };
    const presentCount = Object.values(present).filter(Boolean).length;
    const sectionsScore = Math.round((presentCount / sectionsList.length) * 20);

    // 2) Keywords: match against role dictionary. We'll compute best match ratio across roles.
    const rolesMap = require('./roles.json');
    const targetRole = (r.targetRole || '').trim();
    function keywordMatchRatioForRole(roleKeywords){
      if(!roleKeywords || roleKeywords.length===0) return 0;
      const lowerReq = roleKeywords.map(k=>k.toLowerCase());
      const matched = lowerReq.filter(k=> skills.includes(k) || skills.some(s=>s.includes(k)) );
      return matched.length / lowerReq.length;
    }
    let keywordsScore = 0;
    if(targetRole && rolesMap[targetRole]){
      const ratio = keywordMatchRatioForRole(rolesMap[targetRole]);
      keywordsScore = Math.round(ratio * 40);
    } else {
      const roleScores = Object.keys(rolesMap).map(role=>({role,req:rolesMap[role],ratio:keywordMatchRatioForRole(rolesMap[role])}));
      roleScores.sort((a,b)=>b.ratio - a.ratio);
      const bestKeywordRatio = roleScores.length?roleScores[0].ratio:0;
      keywordsScore = Math.round(bestKeywordRatio * 40);
    }

    // 3) Metrics: look for numbers in experience bullets (%, counts, years) and compute ratio
    let metricMatches = 0;
    experienceBlocks.forEach(block=>{ if(/\d+[%\d]*(?:\s*(?:years|yrs|yr))?/i.test(block)) metricMatches++; });
    const metricsScore = Math.round((experienceBlocks.length? (metricMatches / experienceBlocks.length) : 0) * 15);

    // 4) Format/parseability: count headings/sections and plain-textness
    let headingsCount = presentCount; // simple proxy
    // penalize if raw XML/HTML tags present
    const hasTags = /<[^>]+>/.test(summary+education+experienceRaw+projects);
    let formatScore = Math.round((Math.min(headingsCount,5) / 5) * 15);
    if(hasTags) formatScore = Math.max(0, formatScore - 4);

    // 5) Length/completeness: ensure at least one education and one experience, reasonable length
    const wordCount = (summary + ' ' + experienceRaw + ' ' + projects).split(/\s+/).filter(Boolean).length;
    let lengthScore = 0;
    if(education && experienceBlocks.length>=1) {
      if(wordCount >= 200 && wordCount <= 1200) lengthScore = 10;
      else if(wordCount >= 100) lengthScore = 7;
      else lengthScore = 4;
    }

    // normalize to 100 (sum of allocated weights already add to 100)
    const breakdown = {
      sections: sectionsScore,
      keywords: keywordsScore,
      metrics: metricsScore,
      format: formatScore,
      length: lengthScore
    };
    const atsScore = breakdown.sections + breakdown.keywords + breakdown.metrics + breakdown.format + breakdown.length;

    // Role recommendations: for each role compute match % and missing keywords
    function computeRoleMatch(roleObj){
      const req = roleObj.req || [];
      const lowerReq = req.map(x=>String(x).toLowerCase());
      const matched = lowerReq.filter(k=> skills.includes(k) || skills.some(s=>s.includes(k)) );
      const matchPercent = Math.round((matched.length / lowerReq.length) * 100);
      const missing = lowerReq.filter(k=> !matched.includes(k));
      // simple seniority heuristic: estimate years from numbers in experience text
      const years = Array.from((experienceRaw.match(/(\d+)\s*(?:years|yrs|yr)/gi) || [])).map(m=>parseInt(m,10)).reduce((a,b)=>a+b,0);
      const seniorityBonus = Math.min(1, years/5);
      // final combined score: 70% skill match + 30% seniority heuristic
      const combined = Math.round((matchPercent * 0.7) + (seniorityBonus * 100 * 0.3));
      return { role: roleObj.role, match: combined, missingKeywords: missing, actionItems: generateActionItems(missing, roleObj.role) };
    }

    function generateActionItems(missingKeywords, roleName){
      const items = [];
      if(missingKeywords.length) items.push('Add skills: '+ missingKeywords.slice(0,5).map(k=>capitalize(k)).join(', '));
      if(!summary) items.push('Add a concise 2–3 sentence summary focused on '+ roleName);
      if(experienceBlocks.length===0) items.push('Add at least one experience entry with bullets and metrics');
      return items;
    }

    function capitalize(s){ return s && s[0].toUpperCase()+s.slice(1); }

    const recs = Object.keys(rolesMap).map(rn=>({ role: rn, req: rolesMap[rn] })).map(obj=>computeRoleMatch(obj));
    recs.sort((a,b)=>b.match - a.match);
    const recommendations = recs.slice(0,3);

    // Improvements: simple suggestions array
    const improvements = [];
    if(!summary) improvements.push('Add a short summary that highlights your focus and most relevant skill');
    if(skills.length<3) improvements.push('Add more skills (3+) using comma-separated skills');
    if(experienceBlocks.length===0) improvements.push('Add experience items (internships, projects) with bullets and metrics');
    if(metricMatches===0 && experienceBlocks.length>0) improvements.push('Add measurable metrics (e.g., reduced X by 20%, improved Y from A to B)');

    res.json({
      ok: true,
      atsScore: Math.max(0, Math.min(100, atsScore)),
      breakdown,
      recommendations,
      improvements
    });
  }catch(err){
    console.error('analyze error', err);
    res.status(500).json({ok:false,error:err.message});
  }
});

// expose roles configuration
app.get('/api/roles', (req,res)=>{
  try{
    const roles = require('./roles.json');
    res.json({ok:true,roles:Object.keys(roles)});
  }catch(err){ res.status(500).json({ok:false,error:err.message}); }
});

// health
app.get('/ping', (req,res)=>res.json({ok:true}));

initDb().then(()=>{
  app.listen(port, ()=>console.log('Resume server listening on', port));
}).catch(err=>{
  console.error('DB init error', err);
  process.exit(1);
});
