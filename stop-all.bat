@echo off
echo Stopping all VMS services...
taskkill /FI "WINDOWTITLE eq Config Server*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Eureka Server*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq API Gateway*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq User Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Event Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Notification Service*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Frontend*" /F >nul 2>&1
echo Done.
pause
