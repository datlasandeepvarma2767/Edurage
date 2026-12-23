const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { randomUUID } = require('node:crypto');

const root = path.join(__dirname, '../frontend');
const types = {
  html: 'text/html', js: 'text/javascript', css: 'text/css',
  png: 'image/png', webmanifest: 'application/manifest+json'
};

function validRoster(data) {
  if (!Number.isSafeInteger(data?.next) || data.next < 1 || !Array.isArray(data.students)) return false;
  const ids = new Set();
  return data.students.every(s => {
    if (!Number.isSafeInteger(s?.id) || s.id < 1 || s.id >= data.next || ids.has(s.id)) return false;
    ids.add(s.id);
    return typeof s.name === 'string' && s.name.trim() && s.name.length <= 65 &&
      typeof s.dept === 'string' && [1,2,3,4].includes(Number(s.year)) &&
      Number.isSafeInteger(s.fee) && Number.isSafeInteger(s.paid) &&
      s.fee >= s.paid && s.paid >= 0 && s.fee <= 100000000 &&
      s.grades && typeof s.grades === 'object' && !Array.isArray(s.grades) &&
      Object.values(s.grades).every(x => Number.isInteger(x) && x >= 0 && x <= 100) &&
      s.att && typeof s.att === 'object' && !Array.isArray(s.att) &&
      Object.values(s.att).every(x => ['Present','Absent'].includes(x));
  });
}

function createServer(file = path.join(__dirname, 'edurage.sqlite')) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, version TEXT, roster TEXT)');
  db.prepare('INSERT OR IGNORE INTO workspace VALUES (1, ?, NULL)').run(randomUUID());
  const read = db.prepare('SELECT version, roster FROM workspace WHERE id=1');
  const update = db.prepare('UPDATE workspace SET version=?, roster=? WHERE id=1 AND version=?');

  const server = http.createServer(async (req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    function send(code, data) {
      res.writeHead(code, {'Content-Type':'application/json'});
      res.end(JSON.stringify(data));
    }
    try {
      if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== 'http://' + host)) {
        return send(403, 'Local requests only');
      }
      const route = req.url.split('?')[0];
      if (route === '/api/roster') {
        if (req.method === 'GET') {
          const row = read.get();
          return send(200, {version:row.version, roster:JSON.parse(row.roster)});
        }
        if (req.method !== 'PUT') return send(405, 'Use GET or PUT');
        if (req.headers['content-type'] !== 'application/json') return send(415, 'JSON required');
        let size = 0;
        const chunks = [];
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 8000000) return send(413, 'Roster too large');
          chunks.push(chunk);
        }
        const body = JSON.parse(Buffer.concat(chunks).toString());
        if (typeof body?.version !== 'string' || !validRoster(body.roster)) return send(400, 'Invalid roster');
        // A stale browser must never silently overwrite a newer version.
        const version = randomUUID();
        const result = update.run(version, JSON.stringify(body.roster), body.version);
        if (!result.changes) return send(409, 'Another copy changed');
        return send(200, {version});
      }
      const name = route === '/' ? 'index.html' : route.slice(1);
      const type = types[path.extname(name).slice(1)];
      if (req.method !== 'GET' || !/^[a-z0-9-]+\.[a-z]+$/i.test(name) || !type ||
          !fs.existsSync(path.join(root,name))) return send(404, 'Not found');
      res.writeHead(200, {'Content-Type':type});
      // Serve the connected client locally. The original web build stays untouched.
      if (name === 'sync.js') {
        return res.end(fs.readFileSync(path.join(__dirname, 'sqlite-sync.js')));
      }
      if (name === 'index.html') {
        const html = fs.readFileSync(path.join(root, name), 'utf8');
        const button = '<button hidden id="conflict" onclick="resolveConflict()">Back up and reload</button>';
        return res.end(html.replace('</span> </div>', '</span> ' + button + '</div>'));
      }
      if (name === 'app.js') {
        const script = fs.readFileSync(path.join(root, name), 'utf8');
        return res.end(script.replace(
          'Changes stay in this browser on this device. Clearing site data erases them.',
          'Changes save in this browser and sync to SQLite on this computer.'
        ));
      }
      res.end(fs.readFileSync(path.join(root,name)));
    } catch (err) {
      if (err instanceof SyntaxError) return send(400,'Invalid JSON');
      console.error(err.message);
      send(500,'Unable to process request');
    }
  });
  server.on('close', () => db.close());
  return server;
}

module.exports = createServer;
if (require.main === module) {
  createServer().listen(8394, '127.0.0.1', () => {
    console.log('Open http://127.0.0.1:8394/ in Chrome or Edge. Press Ctrl+C to stop.');
    if (process.platform === 'win32' && process.argv.includes('--open')) {
      require('node:child_process').exec('start "" http://127.0.0.1:8394/');
    }
  });
}
