const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const services = require('./site-data.json');
const serviceSlugs = new Set(services.map(service => service.slug));
const businessTypes = new Set(['Proprietorship','Partnership','LLP','Private Limited Company','Public Limited Company','HUF','Other']);
const gstPlans = new Map([['basic','Basic Registration'],['standard','Standard + 3 Months Filing'],['premium','Premium Business Bundle']]);
const pages = new Set(['index.html','homepage-video.html','services.html','portfolio.html','about.html','contact.html']);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp4':'video/mp4','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.jpg':'image/jpeg'};

function createApp({databasePath = path.join(__dirname,'data','enquiries.sqlite')} = {}) {
  if (databasePath !== ':memory:') fs.mkdirSync(path.dirname(databasePath),{recursive:true});
  const db = new DatabaseSync(databasePath);
  db.exec(`CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
    email TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL
  )`);
  const insert = db.prepare('INSERT INTO enquiries (service,name,phone,email,message,created_at) VALUES (?,?,?,?,?,?)');
  const json = (res,status,data) => {
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(data));
  };
  const server = http.createServer(async (req,res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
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
  const host = process.env.HOST || '127.0.0.1';
  server.listen(port,host,() => console.log(`Website running at http://${host}:${port}`));
}
if (require.main === module) startServer();
module.exports = {createApp,startServer};
