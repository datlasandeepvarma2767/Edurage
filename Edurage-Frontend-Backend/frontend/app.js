const $=s=>document.querySelector(s),dlg=$('dialog'),pages=['Dashboard','Students','Attendance','Grades','Fees','Hostel','Canteen','Health records','Settings'];
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2 M12 7a4 4 0 11-8 0 4 4 0 018 0 M16 4q6 3 0 7 M17 14q5 1 5 7',
  'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
  'M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5M22 9v7',
  'M4 5h16v15H4a2 2 0 01-2-2V6q0-2 2-2l13-2v3M21 10h-6v5h6z',
  'M3 5v15m0-4h18v4m0-4v-5q0-2-2-2h-7v7M9 11a2 2 0 11-4 0 2 2 0 014 0',
  'M3 3v6q4 5 8 0V3M7 3v18M20 21V3q-6 2-5 11h5',
  'M12 21Q-4 11 4 5q5-3 8 2 4-5 8-2 7 6-8 16M5 12h4l2-3 2 6 2-3h4',
  'M4 6h5m4 0h7M4 18h8m4 0h4M9 3v6h4V3zM12 15v6h4v-6z',
  'M17 10a7 7 0 11-14 0 7 7 0 0114 0m-2 5 6 6',
  'M12 5v14M5 12h14',
  'M4 12h16m-6-6 6 6-6 6',
  'M4 6h16M4 12h16M4 18h16',
  'M5 5l14 14M5 19 19 5',
  'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  'M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 20q2 2 4 0'];
const ic=i=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(t,f,c='',title='')=>`<button type="button" class="${c}" onclick="${f}" title="${title}">${t}</button>`,options=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join('');
const depts=['CSE','ECE','Mechanical','Civil','Electrical'],colors=['#188060','#8e7bd9','#e9a540','#589bce','#98c86d'],money=n=>'₹'+n.toLocaleString('en-IN'),date=d=>{
  let a=new Date();
  a.setDate(a.getDate()-d);
  return new Date(+a-a.getTimezoneOffset()*60000).toISOString().slice(0,10)
},today=date(0);

// Example records for a fresh workspace. All values are fictional.
function sample() {
  const firstNames = 'Aarav Ananya Rohan Priya Arjun Sneha Kabir Ishita Aditya Meera Dev Riya Karan Nisha Siddharth Aditi Varun Neha Rahul Sana Vihaan Tara Yash Kavya'.split(' ');
  const surnames = 'Sharma Patel Singh Verma Reddy Gupta Das Shah Rao Mehta Bose Kumar Malik Nair Jain Joshi'.split(' ');
  const departments = [0, 1, 0, 2, 3, 4, 1, 0, 2, 0];
  const dailyCounts = [110, 118, 105, 113, 98, 109, 102, 115, 94, 111];
  const students = [];

  for (let i = 0; i < 128; i++) {
    const att = {};
    // Rotate the sample absences so different students miss each day.
    for (let daysAgo = 0; daysAgo < 30; daysAgo++) {
      const position = (i * 41 + daysAgo * 13) % 128;
      att[date(daysAgo)] = position < dailyCounts[daysAgo % 10] ? 'Present' : 'Absent';
    }
    const first = firstNames[i % firstNames.length];
    const last = surnames[(i + Math.floor(i / firstNames.length) * 3) % surnames.length];
    students.push({
      id: 128 - i,
      name: first + ' ' + last,
      dept: depts[departments[i % departments.length]],
      year: i % 4 + 1,
      fee: 25000,
      paid: i % 5 ? 25000 : 10000,
      room: i % 3 ? '' : 'B-' + (101 + i),
      meal: i % 3 ? 'None' : 'Standard',
      grades: {Mathematics: 62 + i % 38},
      att
    });
  }
  return {next:129, students};
}

let db,page=0,term='',filter='',day=today,range=7,subject='Mathematics',timer,install;

function toast(t){
  clearTimeout(timer);
  $('output').textContent=t;
  $('output').hidden=false;
  timer=setTimeout(()=>$('output').hidden=true,2800)
}

function go(i){
  page=i;
  selection='All records';
  term='';
  filter='';
  $('aside').classList.remove('show');
  render()
}

// Build the navigation and the active screen.
function render(){
  $('aside').innerHTML='<div class="brand row"><img src="icon192.png" alt="">Edurage</div>'+pages.map((x,i)=>(i===0?'<small>Overview</small>':i===1?'<small>Academics</small>':i===5?'<small>Campus</small>':i===8?'<div style="flex:1;min-height:28px"></div>':'')+btn(ic(i)+x,'go('+i+')',page===i?'active':'')).join('')+'<div class="profile row"><div class="avatar" style="background:#c4ef94;color:#163f31">ED</div><div>Campus office<br><span>Administrator</span></div></div>';
  $('header').innerHTML=btn(ic(12),"document.querySelector('aside').classList.toggle('show')",'mobile bare','Menu')+`<label class="search">${ic(9)}<input type="search" placeholder="Search by student name or ID" value="${esc(term)}" oninput="search(this.value)"><kbd>/</kbd></label><div class="push row"><span class="hide row">${ic(2)} ${new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span>${btn(ic(15),'alerts()','bare','Notifications')}<div class="avatar" style="background:#d9eee4;color:#146349">ED</div></div>`;
  content()
}

function search(v){
  term=v;
  if(!page||page===8){
    page=1;
    filter='';
    document.querySelectorAll('aside button').forEach((b,i)=>b.classList.toggle('active',i===1))
  }
  content()
}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!dlg.open&&!/INPUT|SELECT/.test(e.target.tagName)){
    e.preventDefault();
    $('.search input').focus()
  }
})
document.addEventListener('click',e=>{
  if(!e.target.closest('aside,.mobile'))$('aside').classList.remove('show')
})
const all = () => db.students;
const sum = fn => all().reduce((total, student) => total + fn(student), 0);
const sid = student => 'ED' + String(student.id).padStart(4,'0');
const find = id => all().find(student => student.id === id);

function rate(d) {
  let n=sum(s=>!!s.att[d]);
  return n?Math.round(100*sum(s=>s.att[d]==='Present')/n):null
};

function content(){
  $('section').innerHTML=`<div class="row spread heading"><div><h1>${pages[page]}</h1><p>${['Today’s register and outstanding fees.','Manage student profiles and enrolments.','Mark daily attendance. Changes save immediately.','Record subject marks out of 100.','Track tuition payments and outstanding balances.','Manage hostel room assignments.','Manage student meal plans.','Use fictional information only. Records are stored locally.','Manage your local workspace.'][page]}</p></div>${page<2?btn(ic(10)+'Add student','edit()','primary'):page<8?btn(ic(14)+'Export CSV','csv()'):''}</div>`+(page===0?dashboard():page===8?settings():list())
}

// Leave a gap on days when nobody took attendance.
function plot(){
  let a=Array.from({length:range},(_,i)=>rate(date(range-i-1))),base=Math.min(60,Math.floor(Math.min(...a.filter(v=>v!=null))/20)*20),x=i=>44+470*i/(range-1),y=v=>12+(100-v)*160/(100-base),line='',area='',dots='',labels='',start;
  a.forEach((v,i)=>{
    let d=date(range-i-1),X=x(i),Y=y(v);
    if(v!=null){
      if(a[i-1]==null){
        start=X;
        line+=' M'+X+' '+Y;
        area+=' M'+X+' 172 L'+X+' '+Y
      }else{
        let m=(X+x(i-1))/2,c=' C'+m+' '+y(a[i-1])+' '+m+' '+Y+' '+X+' '+Y;
        line+=c;
        area+=c
      }
      if(a[i+1]==null)area+=' L'+X+' 172Z';
      dots+=`<circle cx="${X}" cy="${Y}" r="${range===7?4:2.6}" fill="white" stroke="#178362" stroke-width="2.4"><title>${d} · ${v}%</title></circle>`
    }
    if(range===7||i%6===0||i===29)labels+=`<text x="${X}" y="199" text-anchor="middle">${new Date(d+'T12:00').toLocaleDateString('en-GB',range===7?{weekday:'short'}:{day:'numeric',month:'short'})}</text>`
  })
  return `<svg class="plot" viewBox="0 0 540 210" preserveAspectRatio="none" fill="#74837b" font-size="12"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#53c593" stop-opacity=".36"/><stop offset="1" stop-color="#53c593" stop-opacity=".02"/></linearGradient></defs>${[0,1,2,3,4].map(i=>`<text y="${16+i*40}">${100-i*(100-base)/4}%</text><path d="M44 ${12+i*40}h470" stroke="#dce5df" stroke-dasharray="4 4"/>`).join('')}<path d="${area}" fill="url(#g)"/><path d="${line}" fill="none" stroke="#178362" stroke-width="3"/>${dots+labels}</svg>`
}
const subjects=['Mathematics','Programming','Networks','Algorithms','English'],status=['Unmarked','Present','Absent'],plans=['None','Standard','Vegetarian','Special'];

// Use the same columns for the student table and CSV export.
function columns(s){
  let k=page||1,head=['Student','Student ID','Department',...['','Year|Attendance|Fee status','Status · '+day+'|Attendance','Marks|Result','Total fees|Paid|Balance','Room','Meal plan','Blood group|Emergency contact|Notes'][k].split('|')];
  if(!s)return head;
  let a=Object.values(s.att),att=a.length?Math.round(100*a.filter(v=>v==='Present').length/a.length)+'%':'—',g=s.grades[subject],balance=s.fee-s.paid;
  return [s.name,sid(s),s.dept,...[[],['Year '+s.year,att,balance?'Pending':'Paid'],[s.att[day]||'Unmarked',att],[g??'—',g==null?'—':g>=40?'Pass':'Fail'],[money(s.fee),money(s.paid),money(balance)],[s.room||'Unassigned'],[s.meal],[s.blood,s.phone,s.notes]][k]]
}

function table(data){
  return '<div class="scroll"><table><thead><tr>'+columns().map(x=>'<th>'+x+'</th>').join('')+'<th></th></tr></thead><tbody>'+data.map(s=>{
    let cells=columns(s).map(esc),c=colors[s.id%5];
    cells[0]=btn(`<div class="avatar" style="background:${c}22;color:#264239">${esc(s.name.split(/ +/).slice(0,2).map(n=>n[0]).join(''))}</div>`+cells[0],'edit('+s.id+')','who');
    if(page<2)cells[5]='<span class="pill '+(s.paid<s.fee?'due':'')+'">'+cells[5]+'</span>';
    if(page===2)cells[3]=`<select aria-label="Status ${sid(s)}" onchange="mark(${s.id},this.value);save();content()">${options(status,cells[3])}</select>`;
    cells.push(page===4&&s.fee>s.paid?btn('Record payment','pay('+s.id+')','link'):btn(page?'Edit':ic(11),'edit('+s.id+')','link','Edit student'));
    return '<tr>'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
  }).join('')+'</tbody></table>'+(data.length?'':'<div class="pad">No students found.</div>')+'</div>'
}

function mark(id,v){
  if(v==='Unmarked')delete find(id).att[day];else find(id).att[day]=v
}

function bulk(){
  if(rows().length&&confirm('Mark all '+rows().length+' listed students present on '+day+'? This replaces existing marks.')){
    rows().forEach(s=>mark(s.id,'Present'));
    save();
    content()
  }
}

function modal(title,body){
  dlg.innerHTML='<div class="row spread"><h2>'+esc(title)+'</h2>'+btn(ic(13),'dlg.close()','bare','Close')+'</div>'+body;
  dlg.showModal()
}

function field(t,k,v='',type='text',attr=''){
  return `<label>${t}${Array.isArray(type)?`<select name="${k}">${options(type,v)}</select>`:`<input name="${k}" type="${type}" value="${esc(v)}" ${attr}>`}</label>`
}

function form(title,html,apply,remove=''){
  modal(title,'<form><div class="fields">'+html+'</div><p class="danger" id="error"></p><div class="row">'+remove+btn('Cancel','dlg.close()','push')+'<button class="primary">Save</button></div></form>');
  $('dialog form').onsubmit=e=>{
    e.preventDefault();
    let error=apply(Object.fromEntries(new FormData(e.target)));
    if(error){
      $('#error').textContent=error;
      return
    }
    save();
    dlg.close();
    content();
    toast(indicator.textContent)
  }
}

// The active screen determines which fields the form changes.
function edit(id){
  let s=find(id)||{name:'',fee:25000,paid:0,att:{},grades:{},meal:'None'},num='required min="0" max="100000000"';
  let html=field('Full name','name',s.name,'text','required maxlength="65"')+field('Department','dept',s.dept,depts)+field('Year','year',s.year,[1,2,3,4])+field('Email','email',s.email,'email')+field('Total fees (₹)','fee',s.fee,'number',num)+field('Paid (₹)','paid',s.paid,'number',num)+field('Hostel room','room',s.room)+field('Meal plan','meal',s.meal,plans);
  if(page===7)html=field('Blood group','blood',s.blood)+field('Emergency contact','phone',s.phone)+field('Health notes','notes',s.notes);
  if(page===3)html=field(subject+' / 100','score',s.grades[subject],'number','min="0" max="100"');
  form(!id?'Add student':s.name+' · '+sid(s),html,d=>{
    if(page===3){
      if(d.score==='')delete s.grades[subject];else s.grades[subject]=+d.score;
      return
    }
    if(page!==7){
      d.name=d.name.trim();
      if(!d.name)return 'Enter a student name.';
      d.fee=+d.fee;
      d.paid=+d.paid;
      if(d.paid>d.fee)return 'Paid amount exceeds total fees.'
    }
    Object.assign(s,d);
    if(!id){
      s.id=db.next++;
      all().unshift(s);
      term=filter='';
      $('.search input').value=''
    }
  },id&&page===1?btn('Delete','removeStudent('+id+')','danger'):'')
}

function removeStudent(id){
  if(confirm('Delete this student and all their records?')){
    db.students=all().filter(s=>s.id!==id);
    save();
    dlg.close();
    content()
  }
}

function pay(id){
  let s=find(id);
  form('Payment · '+s.name,field('Amount (₹)','amount',s.fee-s.paid,'number','required min="1" max="'+(s.fee-s.paid)+'"'),d=>{
    const amount = Number(d.amount);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > s.fee - s.paid) {
      return 'Enter an amount within the outstanding balance.';
    }
    s.paid += amount;
  })
}

function alerts(){
  modal('Notifications','<p>'+sum(s=>s.paid<s.fee)+' students have outstanding fees.</p>'+btn('Review fees','dlg.close();openRegister(4,\'Pending\')','link')+'<p>'+sum(s=>!s.att[today])+' students have no attendance mark today.</p>'+btn('Open attendance','dlg.close();openRegister(2,\'Unmarked\')','link'))
}

// Quote CSV fields and guard against spreadsheet formulas.
function csv(){
  let data=[columns(),...rows().map(columns)].map(r=>r.map(v=>'"'+String(v??'').replace(/^(\s*[+=@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv'}));
  a.download='Edurage-'+pages[page]+'-'+day+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

function settings(){
  return '<div class="card tools"><h2>Local data</h2><p>This demo starts with fictional records. Changes stay in this browser on this device. Clearing site data erases them. Use sample information only.</p><div class="row tools">'+btn('Clear records','reset(false)','danger')+btn('Restore sample data','reset(true)')+'</div><h2>Install Edurage</h2><p>Open this site in Chrome or Edge and choose Install app from the browser menu. On iPhone, use Safari → Share → Add to Home Screen.</p><p id="offline">Checking offline availability…</p>'+(install?btn('Install app','install.prompt()','primary'):'')+'</div>'
}

function reset(seed){
  if(confirm('Replace all current records? This cannot be undone.')){
    db=seed?sample():{next:1,students:[]};
    save();
    go(0)
  }
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  install=e;
  if(page===8)content()
});
let ready=false;
if(location.protocol !== 'file:' && 'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>ready=true).catch(()=>ready=false);
setInterval(()=>{
  if($('#offline'))$('#offline').textContent=ready?'Offline access is ready.':'Offline access is not ready in this browser.'
},1000);
