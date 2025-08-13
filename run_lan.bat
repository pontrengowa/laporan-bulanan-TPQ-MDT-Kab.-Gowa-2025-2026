@echo off
echo Menjalankan server Python untuk akses LAN...
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /c:"IPv4 Address"') do set raw=%%A
set IP=%raw: =%
echo IP lokal Anda: %IP%
echo Buka dari perangkat lain: http://%IP%:8000
python -m http.server 8000 --bind 0.0.0.0
pause
