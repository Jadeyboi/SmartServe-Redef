@echo off
echo.
echo ========================================
echo   SMARTSERVE QUICK FIX
echo ========================================
echo.
echo Fixing invalid tokens and vacant tables...
echo.

python fix_now.py

echo.
echo Press any key to exit...
pause > nul
