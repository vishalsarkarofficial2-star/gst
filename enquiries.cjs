const fs = require('node:fs');
const path = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const databasePath = path.join(__dirname,'data','enquiries.sqlite');
if (!fs.existsSync(databasePath)) {
  console.log('No enquiries have been saved yet.');
  process.exit(0);
}
const db = new DatabaseSync(databasePath,{readOnly:true});
const rows = db.prepare('SELECT id,created_at,service,name,phone,email,message,status FROM enquiries ORDER BY id DESC').all();
console.log(JSON.stringify(rows,null,2));
db.close();
