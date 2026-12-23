const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const {once} = require('node:events');
const createServer = require('../backend/server.cjs');

async function test() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'edurage-test-'));
  const file = path.join(temp,'test.sqlite');
  let server;
  async function launch() {
    server = createServer(file).listen(0, '127.0.0.1');
    await once(server, 'listening');
    return 'http://127.0.0.1:' + server.address().port;
  }
  try {
    let url = await launch();
    for (const name of fs.readdirSync(path.join(__dirname,'../frontend'))) {
      assert.equal((await fetch(url+'/'+name)).status,200);
    }
    const nodes = {};
    const node = id => nodes[id] ??= {classList:{remove(){}},showModal(){},close(){}};
    const localStorage = {getItem(k){return this[k]??null}, setItem(k,v){this[k]=v}};
    let online = true;
    const ctx = vm.createContext({
      document:{querySelector:node,getElementById:node,addEventListener(){}},
      window:{addEventListener(){}}, location:{protocol:'http:'}, navigator:{},
      localStorage, AbortSignal, setInterval(){},setTimeout(){},clearTimeout(){},
      FormData:function(fields){return Object.entries(fields)},
      fetch:(route,options)=>online?fetch(url+route,options):Promise.reject(Error('Offline'))
    });
    const run = code => vm.runInContext(code,ctx);
    const scripts = {};
    for (const name of ['app.js','register.js','sync.js']) {
      scripts[name] = await (await fetch(url + '/' + name)).text();
    }
    const html = await (await fetch(url + '/')).text();
    assert.ok(html.includes('id="conflict"'));
    const source = name => scripts[name];
    run(source('app.js'));
    run(source('register.js'));
    await run(source('sync.js'));
    async function wait() {
      for(let i=0;i<200 && run('busy');i++) await new Promise(r=>setTimeout(r,10));
      assert.equal(run('state.dirty'),false);
    }
    await wait();
    const read = async () => (await fetch(url+'/api/roster')).json();
    const original = await read();
    assert.equal(original.roster.students.length,128);
    for(let i=0;i<9;i++) run('go('+i+')');
    function submit(fields) {
      node('dialog form').onsubmit({preventDefault(){},target:fields});
    }
    run("openRegister(2,'Present','CSE')");
    assert.ok(run("rows().length>0 && rows().every(s=>s.dept==='CSE' && s.att[today]==='Present')"));
    run("openRegister(4,'Pending')");
    assert.equal(run('rows().length'),26);
    run('go(1);edit()');
    submit({name:'Test Student',dept:'ECE',year:'1',fee:'500',paid:'100'});
    run("openRegister(2,'Unmarked')");
    assert.equal(run('rows().length'),1);
    run('go(4);pay(129)');
    submit({amount:'401'});
    assert.equal(run('find(129).paid'),100);
    submit({amount:'400'});
    run('go(3);edit(129)');
    submit({score:'89'});
    await wait();
    online=false;
    run("mark(129,'Present');save()");
    assert.ok(run('state.dirty'));
    await new Promise(r=>setImmediate(r));
    online=true;
    await run('sync()');
    await wait();
    await new Promise(r=>server.close(r));
    url = await launch();
    const student = (await read()).roster.students[0];
    assert.equal(student.paid,500);
    assert.equal(student.grades.Mathematics,89);
    assert.equal(student.att[run('today')],'Present');
    const put = body => fetch(url+'/api/roster',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    assert.equal((await put(original)).status,409);
    original.roster.students[0].paid=-1;
    assert.equal((await put(original)).status,400);
    console.log('Passed: assets, screens, registration, fees, grades, offline attendance, SQLite restart, stale writes and validation.');
  } finally {
    if(server?.listening) await new Promise(r=>server.close(r));
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});
