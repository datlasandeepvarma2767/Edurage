Edurage Campus

Extract the ZIP first. Keep both folders together.

Browser edition
Open frontend/index.html or serve the frontend folder on HTTPS.
This is the exact nine-file Vercel build. It stores records in this browser.

Local database edition
Install Node.js 24 or newer. Double-click backend/Start-Edurage.bat on Windows
or run node backend/server.cjs from the extracted root. No npm install needed.
Open http://127.0.0.1:8394/ and leave the server running.
The server serves the same interface with sqlite-sync.js in place of sync.js.
It adds a conflict button and updates the Settings text. It creates
backend/edurage.sqlite at runtime. Use Ctrl+C to stop the server.

Test with node backend/test.cjs from the extracted root. This uses a temporary
database. No live database, credentials or student records are packaged.
The two editions have independent storage. Use fictional data only.
There is no account authentication. Publish only the frontend directory.
