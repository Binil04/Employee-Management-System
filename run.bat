@echo off
title EMS Portal - Employee Management System

echo.
echo ============================================================
echo   Employee Management System - EMS Portal
echo   Spring Boot 3.2.5 + MySQL + Bootstrap 5
echo ============================================================
echo.

REM ---------------------------------------------------------------
REM  Step 1: Locate Java
REM  First try JAVA_HOME env variable, then fall back to PyCharm JBR
REM ---------------------------------------------------------------
IF DEFINED JAVA_HOME (
    echo [INFO] Using JAVA_HOME: %JAVA_HOME%
) ELSE (
    echo [INFO] JAVA_HOME not set. Using bundled JBR from PyCharm...
    SET "JAVA_HOME=C:\Program Files\JetBrains\PyCharm 2025.3.2.1\jbr"
)

REM Verify Java is accessible
IF NOT EXIST "%JAVA_HOME%\bin\java.exe" (
    echo.
    echo [ERROR] Java not found at: %JAVA_HOME%\bin\java.exe
    echo         Please install Java 21 and set JAVA_HOME, or update the path in this file.
    echo         Download: https://adoptium.net/temurin/releases/?version=21
    echo.
    pause
    exit /b 1
)

echo [INFO] Java found: %JAVA_HOME%

REM ---------------------------------------------------------------
REM  Step 2: Locate Maven
REM  First try system mvn, then fall back to the downloaded copy
REM ---------------------------------------------------------------
SET "MVN_CMD=mvn"
where mvn >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [INFO] Maven not found on system PATH. Using downloaded Maven...
    SET "MVN_CMD=%~dp0..\apache-maven-3.9.9\bin\mvn.cmd"
)

IF NOT EXIST "%MVN_CMD%" (
    REM Try the scratch directory relative to project root
    SET "MVN_CMD=%~dp0..\..\apache-maven-3.9.9\bin\mvn.cmd"
)

IF NOT EXIST "%MVN_CMD%" (
    echo.
    echo [ERROR] Maven not found. Expected location:
    echo         %~dp0..\apache-maven-3.9.9\bin\mvn.cmd
    echo.
    echo         Please install Maven from: https://maven.apache.org/download.cgi
    echo         Or update MVN_CMD path in this run.bat file.
    echo.
    pause
    exit /b 1
)

echo [INFO] Maven found: %MVN_CMD%
echo.

REM ---------------------------------------------------------------
REM  Step 3: Check MySQL reminder
REM ---------------------------------------------------------------
echo [REMINDER] Before continuing, make sure:
echo   1. MySQL Server is running on port 3306
echo   2. Database 'ems_db' exists  (CREATE DATABASE ems_db;)
echo   3. Your password is set in src\main\resources\application.properties
echo.
echo Press any key to start the application, or Ctrl+C to cancel...
pause >nul

REM ---------------------------------------------------------------
REM  Step 4: Start the Spring Boot Application
REM ---------------------------------------------------------------
echo.
echo [INFO] Starting Employee Management System...
echo [INFO] This may take 20-40 seconds on first run (downloading dependencies).
echo [INFO] Once started, open your browser at: http://localhost:8080
echo.
echo ============================================================

"%MVN_CMD%" spring-boot:run

REM ---------------------------------------------------------------
REM  Step 5: Handle exit
REM ---------------------------------------------------------------
echo.
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Application stopped with an error. Exit code: %ERRORLEVEL%
    echo.
    echo Common fixes:
    echo   - Check MySQL is running and password is correct in application.properties
    echo   - Ensure port 8080 is not in use by another application
    echo   - Check console output above for detailed error messages
) ELSE (
    echo [INFO] Application stopped gracefully.
)

echo.
pause
