require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function run(){
  const sqlPath = path.join(__dirname,'schema.sql');
  if(!fs.existsSync(sqlPath)){
    console.error('schema.sql not found at', sqlPath);
    process.exit(1);
  }
  const sql = fs.readFileSync(sqlPath,'utf8');
  try{
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || ''
    });
    // split on ; but keep statements intact
    const statements = sql.split(/;\s*\n/).map(s=>s.trim()).filter(Boolean);
    for(const stmt of statements){
      console.log('Running SQL statement...');
      await conn.query(stmt);
    }
    console.log('Schema applied successfully.');
    await conn.end();
  }catch(err){
    console.error('Error applying schema:', err.message);
    process.exit(1);
  }
}
run();
