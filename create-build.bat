@echo off
REM Set environment variables dynamically
SET REACT_APP_LOGS_ENV=production

REM Delete the previous build folder
if exist build (
    echo Deleting the previous build folder...
    rmdir /s /q build
    echo Previous build deleted.
) else (
    echo No previous build folder found.
)
REM Display the variables for confirmation
echo REACT_APP_LOGS_ENV=%REACT_APP_LOGS_ENV%

REM Run the build command
echo Starting the build process...
npm run build


