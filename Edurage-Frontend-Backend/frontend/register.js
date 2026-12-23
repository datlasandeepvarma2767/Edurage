let selection = 'All records';

function openRegister(screen, group = 'All records', department = '') {
  if (screen === 2) day = today;
  go(screen);
  selection = group;
  filter = department;
  content();
}

function summaryCard(title, value, detail, action, icon) {
  return `<button class="summary" onclick="${action}">
    <span class="row">${ic(icon)} ${title}</span>
    <strong>${value}</strong>
    <span>${detail}</span>
  </button>`;
}

function departmentRegister() {
  const groups = depts.map(department => {
    const enrolled = all().filter(student => student.dept === department);
    const present = enrolled.filter(student => student.att[today] === 'Present').length;
    const percent = enrolled.length ? 100 * present / enrolled.length : 0;
    return `<button class="department" onclick="openRegister(2,'All records','${department}')">
      <span>${department}</span>
      <span class="track"><i style="width:${percent}%"></i></span>
      <b>${present} / ${enrolled.length}</b>
    </button>`;
  });
  return `<div class="card">
    <h2>Department register</h2>
    <p>Present today / enrolled</p>
    <div class="register">${groups.join('')}</div>
  </div>`;
}

function dashboard() {
  const missing = sum(student => !student.att[today]);
  const absent = sum(student => student.att[today] === 'Absent');
  const present = all().length - missing - absent;
  const unpaid = sum(student => student.paid < student.fee);
  const balance = sum(student => student.fee - student.paid);
  const cards = [
    summaryCard('Students', all().length, 'View directory', 'go(1)', 1),
    summaryCard('Present', present, absent + ' absent', "openRegister(2,'Present')", 2),
    summaryCard('Unmarked', missing, 'Take attendance', "openRegister(2,'Unmarked')", 2),
    summaryCard('Fees due', money(balance), unpaid + ' with a balance', "openRegister(4,'Pending')", 4)
  ];
  return `<div class="summary-strip">${cards.join('')}</div>
    <div class="charts">
      <div class="card">
        <div class="row spread">
          <h2>Daily attendance</h2>
          <select aria-label="Attendance period" onchange="range=Number(this.value);content()">
            <option value="7">Last 7 days</option>
            <option value="30" ${range===30?'selected':''}>Last 30 days</option>
          </select>
        </div>
        <p>Present as a share of marked students</p>
        ${plot()}
      </div>
      ${departmentRegister()}
    </div>
    <div class="card table">
      <div class="row spread pad">
        <h2>Recently added</h2>
        ${btn('View directory '+ic(11),'go(1)','link')}
      </div>
      ${table(all().slice(0,5))}
    </div>`;
}

function rows() {
  const query = term.trim().toLowerCase();
  return all().filter(student => {
    if (filter && student.dept !== filter) return false;
    if (!(student.name + ' ' + sid(student)).toLowerCase().includes(query)) return false;
    if (selection === 'All records') return true;
    if (page === 2) return (student.att[day] || 'Unmarked') === selection;
    if (page === 4) return (student.paid < student.fee ? 'Pending' : 'Paid') === selection;
    return true;
  });
}

function list() {
  const records = rows();
  const controls = [`<select aria-label="Department" onchange="filter=this.selectedIndex?this.value:'';content()">
    ${options(['All departments',...depts],filter)}
  </select>`];

  if (page === 2 || page === 4) {
    const choices = page === 2 ? status : ['Pending','Paid'];
    controls.push(`<select aria-label="Status filter" onchange="selection=this.value;content()">
      ${options(['All records', ...choices],selection)}
    </select>`);
  }
  if (page === 2) {
    controls.push(`<input aria-label="Attendance date" type="date" value="${day}" max="${today}"
      onchange="if(this.value&&this.validity.valid){day=this.value;content()}else{this.value=day}">`);
    if (records.length) controls.push(btn('Mark listed present','bulk()'));
  }
  if (page === 3) {
    controls.push(`<select aria-label="Subject" onchange="subject=this.value;content()">
      ${options(subjects,subject)}
    </select>`);
  }
  if (page === 4) {
    const due = records.reduce((total,s) => total + s.fee - s.paid, 0);
    const paid = records.reduce((total,s) => total + s.paid, 0);
    controls.push(`<span>${money(paid)} collected · ${money(due)} due</span>`);
  }
  return `<div class="row tools">${controls.join('')}
      <span class="push">${records.length} of ${all().length} students</span>
    </div>
    <div class="card table">${table(records)}</div>`;
}
