@echo off
echo Starting build process...

REM Run the build process
call run-build.bat
if %errorlevel% neq 0 (
    echo run-build.bat failed. Exiting...
    exit /b %errorlevel%
)

echo Build process completed successfully.
echo Starting web.config copy process...

REM Run the web config copy process
call copy-web.bat
if %errorlevel% neq 0 (
    echo copy-web.bat failed.
) else (
    echo Web.config copy process completed successfully.
)

REM Keep the command prompt open
echo All processes completed.
pause
