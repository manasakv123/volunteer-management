@echo off
echo ============================================
echo  VMS Platform - Local Startup
echo ============================================

echo [1/7] Starting Config Server (port 8888)...
start "Config Server" cmd /k "cd config-server && mvn spring-boot:run"
timeout /t 12 /nobreak >nul

echo [2/7] Starting Eureka Server (port 8761)...
start "Eureka Server" cmd /k "cd eureka-server && mvn spring-boot:run"
timeout /t 15 /nobreak >nul

echo [3/7] Starting API Gateway (port 8080)...
start "API Gateway" cmd /k "cd api-gateway && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

echo [4/7] Starting User Service (port 8081)...
start "User Service" cmd /k "cd user-service && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

echo [5/7] Starting Event Service (port 8082)...
start "Event Service" cmd /k "cd event-service && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

echo [6/7] Starting Notification Service (port 8083)...
start "Notification Service" cmd /k "cd notification-service && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

echo [7/7] Starting Frontend (port 5173)...
start "Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ============================================
echo  All services started!
echo  Frontend    : http://localhost:5173
echo  API Gateway : http://localhost:8080/vms-api
echo  Eureka UI   : http://localhost:8761
echo  Config      : http://localhost:8888
echo ============================================
pause
