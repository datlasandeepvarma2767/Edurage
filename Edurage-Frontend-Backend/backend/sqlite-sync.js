const indicator = document.getElementById('sync');
const storageKey = 'edurage-workspace-2';
const localOnly = location.protocol === 'file:';
let state = JSON.parse(localStorage.getItem(storageKey));
let busy = false;
let blocked = false;
let pending = 0;

function message(text) {
  document.getElementById('sync').textContent = text;
}

function persist() {
  state.roster = db;
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function save() {
  pending++;
  state.dirty = true;
  persist();
  sync();
}

async function sync() {
  if (localOnly) return message('Browser only');
  if (blocked || busy || !state?.dirty) return;
  busy = true;
  try {
    while (state.dirty) {
      const sequence = pending;
      message('Saving…');
      const response = await fetch('/api/roster', {
        method: 'PUT',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({version:state.version, roster:db}),
        signal: AbortSignal.timeout(8000)
      });
      if (response.status === 409) {
        blocked = true;
        document.getElementById('conflict').hidden = false;
        return message('Conflict · local only');
      }
      if (!response.ok) return message('Local only · error ' + response.status);
      state.version = (await response.json()).version;
      state.dirty = sequence !== pending;
      persist();
    }
    message('Saved to SQLite');
  } catch {
    message('Offline · saved locally');
  } finally {
    busy = false;
  }
}

function resolveConflict() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(db,null,2)], {type:'application/json'}));
  link.download = 'edurage-local-copy.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  if (confirm('Check that the backup downloaded. Replace this browser copy with the server records? Cancel to keep your edits.')) {
    localStorage.removeItem(storageKey);
    location.reload();
  }
}

async function start() {
  if (!localOnly && !state?.dirty) {
    try {
      const result = await fetch('/api/roster', {cache:'no-store',signal:AbortSignal.timeout(5000)});
      if (!result.ok) throw Error('Server unavailable');
      const remote = await result.json();
      if (!remote.version) throw Error('Invalid server');
      state = {version:remote.version, roster:remote.roster || sample(), dirty:!remote.roster};
      message('Connected');
    } catch {
      if (!state) {
        message('Start the Edurage server and reload this page.');
        return;
      }
      message('Offline · local copy');
    }
  }
  if (!state) state = {version:null, roster:sample(), dirty:true};
  db = state.roster;
  persist();
  render();
  sync();
}

window.addEventListener('online', sync);
setInterval(sync, 10000);
start();
