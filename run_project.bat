@echo off
title Campus Connect - Local Runner
cls

echo ====================================================================
echo               CAMPUS CONNECT - COLLEGE MANAGEMENT SYSTEM
echo ====================================================================
echo.
echo Select an option:
echo [1] Start Server (Fast - run existing build)
echo [2] Build Frontend + Start Server (Recommended for changes)
echo [3] Full Setup (npm install + Build Frontend + Start Server)
echo [4] Exit
echo.
set /p opt="Enter your choice (1-4): "

if "%opt%"=="1" goto start_server
if "%opt%"=="2" goto build_and_start
if "%opt%"=="3" goto full_setup
if "%opt%"=="4" goto exit_run
goto invalid_choice

:full_setup
echo.
echo ==========================================
echo 1. Installing Frontend Dependencies...
echo ==========================================
cd frontend
call npm install
cd ..

:build_and_start
echo.
echo ==========================================
echo 2. Building Frontend (Vite Static Assets)...
echo ==========================================
cd frontend
call npm run build
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Frontend build failed. Please check the logs.
    pause
    goto exit_run
)
cd ..

:start_server
echo.
echo ==========================================
echo 3. Running Backend (Spring Boot Server)...
echo ==========================================
echo App will be accessible at: http://localhost:8081
echo Database: jdbc:mysql://localhost:3306/campus_connect (root/root)
echo.
cd backend
call mvn spring-boot:run
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Backend failed to start.
    echo Please make sure:
    echo 1. MySQL is running on port 3306.
    echo 2. You have a root user with password "root" or updated application.properties.
    pause
)
cd ..
goto exit_run

:invalid_choice
echo Invalid choice. Exiting.
pause
goto exit_run

:exit_run
exit
