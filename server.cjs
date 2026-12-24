const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const services = require('./site-data.json');
const serviceSlugs = new Set(services.map(service => service.slug));
const businessTypes = new Set(['Proprietorship','Partnership','LLP','Private Limited Company','Public Limited Company','HUF','Other']);
const gstPlans = new Map([['basic','Basic Registration'],['standard','Standard + 3 Months Filing'],['premium','Premium Business Bundle']]);
const pages = new Set(['index.html','homepage-video.html','services.html','portfolio.html','about.html','contact.html','admin.html']);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp4':'video/mp4','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.jpg':'image/jpeg'};
const adminPasswordPath = path.join(__dirname,'.admin-password');
function getAdminPassword() {
  const hostedPassword = process.env.ADMIN_PASSWORD;
  if (hostedPassword && hostedPassword.length >= 12) return hostedPassword;
  try { return fs.readFileSync(adminPasswordPath,'utf8').trim(); }
  catch { return ''; }
}

function createApp({databasePath = process.env.DATABASE_PATH || path.join(__dirname,'data','enquiries.sqlite')} = {}) {
  if (databasePath !== ':memory:') fs.mkdirSync(path.dirname(databasePath),{recursive:true});
  const db = new DatabaseSync(databasePath);
  db.exec(`CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
    email TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL
  )`);
  const enquiryColumns = db.prepare('PRAGMA table_info(enquiries)').all();
  if (!enquiryColumns.some(column => column.name === 'status')) db.exec("ALTER TABLE enquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'New'");
  const insert = db.prepare("INSERT INTO enquiries (service,name,phone,email,message,created_at,status) VALUES (?,?,?,?,?,?, 'New')");
  const sessions = new Map();
  const loginAttempts = new Map();
  const allowedStatuses = new Set(['New','In progress','Waiting for client','Completed','Closed']);
  const sessionCookie = 'vs_admin_session';
  const sessionLifetime = 12 * 60 * 60 * 1000;
  const json = (res,status,data) => {
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(JSON.stringify(data));
  };
  const readJson = async req => {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk.toString();
      if (Buffer.byteLength(raw) > 16384) throw new Error('Request too large');
    }
    return JSON.parse(raw || '{}');
  };
  const getSession = req => {
    const cookie = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(sessionCookie + '='));
    if (!cookie) return null;
    const token = cookie.slice(sessionCookie.length + 1);
    const session = sessions.get(token);
    if (!session || session.expiresAt < Date.now()) { sessions.delete(token); return null; }
    return {token, ...session};
  };
  const setSessionCookie = (res,token,maxAge) => {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie',`${sessionCookie}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`);
  };
  const requireAdmin = (req,res) => {
    const session = getSession(req);
    if (!session) { json(res,401,{message:'Please sign in to the admin dashboard.'}); return null; }
    return session;
  };
  const csvCell = value => {
    let text = String(value ?? '');
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"','""') + '"';
  };
  const server = http.createServer(async (req,res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if (pathname === '/healthz' && ['GET','HEAD'].includes(req.method)) { json(res,200,{ok:true}); return; }
      if (pathname === '/api/admin/login' && req.method === 'POST') {
        const password = getAdminPassword();
        if (!password || password.length < 12) { json(res,503,{message:'Admin login is not configured. Set an ADMIN_PASSWORD with at least 12 characters on the server.'}); return; }
        const ip = req.socket.remoteAddress || 'unknown';
        const attempt = loginAttempts.get(ip) || {count:0,startedAt:Date.now()};
        if (Date.now() - attempt.startedAt > 15 * 60 * 1000) { attempt.count = 0; attempt.startedAt = Date.now(); }
        if (attempt.count >= 5) { json(res,429,{message:'Too many attempts. Please wait 15 minutes and try again.'}); return; }
        let data;
        try { data = await readJson(req); } catch { json(res,400,{message:'Please check the submitted details.'}); return; }
        const supplied = typeof data.password === 'string' ? Buffer.from(data.password) : Buffer.alloc(0);
        const expected = Buffer.from(password);
        if (supplied.length !== expected.length || !require('node:crypto').timingSafeEqual(supplied.length === expected.length ? supplied : Buffer.alloc(expected.length),expected)) {
          attempt.count += 1; loginAttempts.set(ip,attempt); json(res,401,{message:'Password did not match.'}); return;
        }
        loginAttempts.delete(ip);
        const token = require('node:crypto').randomBytes(32).toString('hex');
        const csrf = require('node:crypto').randomBytes(24).toString('hex');
        sessions.set(token,{csrf,expiresAt:Date.now()+sessionLifetime});
        setSessionCookie(res,token,sessionLifetime/1000);
        json(res,200,{ok:true,csrf});
        return;
      }
      if (pathname.startsWith('/api/admin/')) {
        const session = requireAdmin(req,res);
        if (!session) return;
        if (pathname === '/api/admin/session' && req.method === 'GET') { json(res,200,{ok:true,csrf:session.csrf}); return; }
        if (!['GET','HEAD'].includes(req.method) && req.headers['x-admin-csrf'] !== session.csrf) { json(res,403,{message:'Please refresh the admin page and try again.'}); return; }
        if (pathname === '/api/admin/logout' && req.method === 'POST') {
          sessions.delete(session.token);
          setSessionCookie(res,'',0);
          json(res,200,{ok:true});
          return;
        }
        if (pathname === '/api/admin/enquiries' && req.method === 'GET') {
          const rows = db.prepare('SELECT id,service,name,phone,email,message,created_at,status FROM enquiries ORDER BY id DESC').all();
          json(res,200,{enquiries:rows});
          return;
        }
        if (pathname === '/api/admin/export.csv' && req.method === 'GET') {
          const rows = db.prepare('SELECT id,created_at,service,name,phone,email,message,status FROM enquiries ORDER BY id DESC').all();
          const header = ['ID','Submitted','Service','Name','Phone','Email','Message','Status'];
          const csv = '\uFEFF' + [header,...rows.map(row=>[row.id,row.created_at,row.service,row.name,row.phone,row.email,row.message,row.status])].map(row=>row.map(csvCell).join(',')).join('\r\n');
          res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="enquiries.csv"','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
          res.end(csv);
          return;
        }
        const statusMatch = /^\/api\/admin\/enquiries\/(\d+)\/status$/.exec(pathname);
        if (statusMatch && req.method === 'PATCH') {
          let data;
          try { data = await readJson(req); } catch { json(res,400,{message:'Please check the submitted details.'}); return; }
          if (!allowedStatuses.has(data.status)) { json(res,400,{message:'Choose a valid enquiry status.'}); return; }
          const result = db.prepare('UPDATE enquiries SET status=? WHERE id=?').run(data.status,Number(statusMatch[1]));
          if (!result.changes) { json(res,404,{message:'Enquiry not found.'}); return; }
          json(res,200,{ok:true});
          return;
        }
        json(res,404,{message:'Admin endpoint not found.'});
        return;
      }
      if (pathname === '/api/enquiries' && req.method === 'POST') {
        let raw = '';
        for await (const chunk of req) {
          raw += chunk.toString();
          if (Buffer.byteLength(raw) > 32768) { json(res,413,{message:'Enquiry is too large.'}); return; }
        }
        let data;
        try {
          data = (req.headers['content-type'] || '').includes('application/json')
            ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw));
        } catch { json(res,400,{message:'Please check the form details.'}); return; }
        const fields = Object.fromEntries(['service','name','phone','email','message','businessType','plan'].map(key => [key,typeof data?.[key] === 'string' ? data[key].trim() : '']));
        if (fields.service === 'gst-registration' && businessTypes.has(fields.businessType)) {
          fields.message = 'Business type: ' + fields.businessType + '\nGST registration callback requested.' +
            (gstPlans.has(fields.plan) ? '\nSelected plan: ' + gstPlans.get(fields.plan) : '');
        }
        if (!serviceSlugs.has(fields.service) || (fields.service === 'gst-registration' && !businessTypes.has(fields.businessType)) || !fields.name || fields.name.length > 100 ||
            !/^\d{10}$/.test(fields.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
            fields.email.length > 254 || !fields.message || fields.message.length > 3000) {
          json(res,400,{message:'Please complete all fields and enter a 10-digit mobile number and valid email format.'});
          return;
        }
        insert.run(fields.service,fields.name,fields.phone,fields.email,fields.message,new Date().toISOString());
        if ((req.headers.accept || '').includes('application/json')) json(res,201,{ok:true});
        else {
          res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
          res.end(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Enquiry received</title><h1>Thank you!</h1><p>Your enquiry has been received.</p><a href="/services/${fields.service}.html#service-enquiry">Return to service page</a>`);
        }
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      let file;
      const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
      if (pages.has(relative)) file = path.join(__dirname,relative);
      else if (/^services\/[a-z0-9-]+\.html$/.test(relative) && serviceSlugs.has(path.basename(relative,'.html'))) file = path.join(__dirname,relative);
      else if (/^assets\/[^/]+$/.test(relative)) file = path.join(__dirname,'assets',path.basename(relative));
      if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('Not found'); return; }
      const stat = fs.statSync(file);
      const headers = {'Content-Type':types[path.extname(file)] || 'application/octet-stream','Accept-Ranges':'bytes'};
      const range = req.headers.range && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (range) {
        const start = Number(range[1]), end = Math.min(range[2] ? Number(range[2]) : stat.size-1,stat.size-1);
        if (start > end || start >= stat.size) { res.writeHead(416); res.end(); return; }
        res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});
        if (req.method === 'HEAD') res.end(); else fs.createReadStream(file,{start,end}).pipe(res);
      } else {
        res.writeHead(200,{...headers,'Content-Length':stat.size});
        if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
      }
    } catch {
      if (!res.headersSent) json(res,500,{message:'Unable to process the request. Please try again.'});
      else res.end();
    }
  });
  server.on('close',() => db.close());
  return {server,db};
}
function startServer() {
  const {server} = createApp();
  const port = Number(process.env.PORT || 4173);
  const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
  server.listen(port,host,() => console.log(`Website running at http://${host}:${port}`));
}
if (require.main === module) startServer();
module.exports = {createApp,startServer};
