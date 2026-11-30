@echo off
title Touchless HMS — 1-Click XAMPP & phpMyAdmin Launcher
echo ==============================================================
echo    Touchless Hospital Management System (XAMPP Mode)
echo    American University of the Middle East (AUM) — Senior Capstone (2026)
echo    Supervisor: Louai Saker · Team: Danah AlGhareeb, Fai AlRashidi, Hussain Almutairi, Shaheen Omar
echo ==============================================================
echo.

:: 1. Check if MySQL is running; if not, launch it
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] MySQL service is active on port 3306.
) else (
    echo [STARTING] Launching MySQL database daemon...
    if exist "C:\xampp2\mysql\bin\mysqld.exe" (
        start /B "" "C:\xampp2\mysql\bin\mysqld.exe" --defaults-file="C:\xampp2\mysql\bin\my.ini" --standalone
    ) else if exist "C:\xampp\mysql\bin\mysqld.exe" (
        start /B "" "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
    )
    timeout /t 2 /nobreak >nul
)

:: 2. Check if Apache is running
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I /N "httpd.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] Apache Web Server is active on port 8000.
) else (
    echo [STARTING] Launching Apache web server...
    if exist "C:\xampp2\apache\bin\httpd.exe" (
        start /B "" "C:\xampp2\apache\bin\httpd.exe"
    ) else if exist "C:\xampp\apache\bin\httpd.exe" (
        start /B "" "C:\xampp\apache\bin\httpd.exe"
    )
    timeout /t 2 /nobreak >nul
)

echo.
echo Opening Split-Screen Demo URLs...
:: Open the Touchless HMS Website in Browser
start http://localhost:8000/touchless-hms/login.html

:: Open phpMyAdmin showing the appointments table in Touchless HMS
start http://localhost:8000/phpmyadmin/index.php?route=/sql^&db=touchless_hms^&table=appointments^&pos=0

echo ==============================================================
echo  READY FOR VIDEO RECORDING!
echo.
echo  - LEFT WINDOW:  http://localhost:8000/touchless-hms/login.html
echo  - RIGHT WINDOW: http://localhost:8000/phpmyadmin/
echo.
echo  Press Windows Key + Left Arrow on the Website window.
echo  Press Windows Key + Right Arrow on the phpMyAdmin window.
echo  Press Win + Alt + R to start recording!
echo ==============================================================
echo.
pause
