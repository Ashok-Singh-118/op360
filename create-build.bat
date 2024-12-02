@echo off
REM Set environment variables dynamically
SET REACT_APP_LOGS_ENV=production


REM Display the variables for confirmation
echo REACT_APP_LOGS_ENV=%REACT_APP_LOGS_ENV%

REM Run the build command
echo Starting the build process...
npm run build

REM Pause to view the output if needed
pause
