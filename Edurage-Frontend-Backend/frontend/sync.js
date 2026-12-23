const key = 'edurage-browser-v3';
const indicator = document.getElementById('sync');
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    indicator.textContent = 'Saved in this browser';
  } catch {
    indicator.textContent = 'Storage unavailable. Changes last only until you close this page.';
  }
}
try {
  db = JSON.parse(localStorage.getItem(key)) || sample();
} catch {
  db = sample();
}
save();
render();
