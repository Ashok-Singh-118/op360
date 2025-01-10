@echo off
REM Check if web.config exists
if exist web.config (
    echo web.config found.
    REM Check if the build folder exists
    if exist build (
        echo Build folder found. Copying web.config...
        copy web.config build
        if %errorlevel%==0 (
            echo web.config copied successfully.
        ) else (
            echo Failed to copy web.config.
        )
    ) else (
        echo Build folder not found. Ensure you run the build process first.
    )
) else (
    echo web.config not found. Please ensure it is in the current directory.
)

REM Keep the command prompt open
echo Script execution completed.
pause
