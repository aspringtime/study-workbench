@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 学习工作台

set "NODE_DIR=C:\deepseek_work\tools\node-v24.22.3-win-x64"
if not exist "%NODE_DIR%\node.exe" (
  echo 找不到 Node：%NODE_DIR%
  echo 如果换了机器，把这一行改成你本地 Node 的路径。
  pause
  exit /b 1
)
set "PATH=%NODE_DIR%;%PATH%"

curl -s -o nul -m 2 http://127.0.0.1:8787/api/health
if %errorlevel% equ 0 (
  echo 服务已经在跑了，直接打开浏览器。
  start "" http://127.0.0.1:8787
  timeout /t 2 >nul
  exit /b 0
)

echo 正在启动服务…
start "" /b "%NODE_DIR%\node.exe" node_modules\tsx\dist\cli.mjs src/server/index.ts

for /l %%i in (1,1,25) do (
  curl -s -o nul -m 1 http://127.0.0.1:8787/api/health && goto :ready
  timeout /t 1 >nul
)
echo 服务没能按时起来，看看上面的报错。
pause
exit /b 1

:ready
start "" http://127.0.0.1:8787
echo.
echo   学习工作台已启动：http://127.0.0.1:8787
echo   这个窗口别关，关掉就等于停掉服务。
echo.
pause
