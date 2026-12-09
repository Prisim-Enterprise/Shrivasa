@echo off
cd /d "%~dp0"
if not exist site\index.html (call npm install && node rebrand.mjs)
start "" http://localhost:3000
node server.mjs
