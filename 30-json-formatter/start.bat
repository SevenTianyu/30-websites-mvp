@echo off
chcp 65001 >nul
echo 🚀 启动 JSON Formatter 工具...
echo 📍 访问地址: http://localhost:3530
echo.
python -m http.server 3530
pause
