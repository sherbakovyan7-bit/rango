@echo off
cd /d "%~dp0"
start "Rango signaling - keep open" cmd /k python signaling.py
start "" "http://127.0.0.1:8089/#schedule"
python server.py
pause
