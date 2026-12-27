@echo off
setlocal
set "HF_HOME=%~dp0hyperframes"
set "NODE_EXE=%HF_HOME%\tools\node-v22.24.0-win-x64\node.exe"
set "HF_CLI=%HF_HOME%\node_modules\hyperframes\bin\hyperframes.mjs"

if not defined HYPERFRAMES_NO_TELEMETRY set "HYPERFRAMES_NO_TELEMETRY=1"
if not defined HYPERFRAMES_CACHE_DIR set "HYPERFRAMES_CACHE_DIR=%HF_HOME%\.cache"
if not defined HYPERFRAMES_FFMPEG_PATH set "HYPERFRAMES_FFMPEG_PATH=%HF_HOME%\tools\ffmpeg\bin\ffmpeg.exe"
if not defined HYPERFRAMES_FFPROBE_PATH set "HYPERFRAMES_FFPROBE_PATH=%HF_HOME%\tools\ffmpeg\bin\ffprobe.exe"
rem No system Chrome on this PC: auto-detect Chrome, then local Chromium, then Edge.
if not defined HYPERFRAMES_BROWSER_PATH (
  for %%B in ("C:\Program Files\Google\Chrome\Application\chrome.exe" "D:\translation\DangoTranslator\rdr\chromium\chrome.exe" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") do (
    if not defined HYPERFRAMES_BROWSER_PATH if exist "%%~B" set "HYPERFRAMES_BROWSER_PATH=%%~B"
  )
)
rem Chrome's sandbox cannot initialize inside the DSH process sandbox (exit 0x80000003); disable it only there.
if not defined HYPERFRAMES_CHROME_SANDBOX if defined DSH_SESSION_ID set "HYPERFRAMES_CHROME_SANDBOX=0"

set "HF_TMP=%HF_HOME%\.tmp"
if not exist "%HF_TMP%" mkdir "%HF_TMP%"
set "TMP=%HF_TMP%"
set "TEMP=%HF_TMP%"
set "TMPDIR=%HF_TMP%"

set "PATH=%HF_HOME%\tools\ffmpeg\bin;%HF_HOME%\tools\node-v22.24.0-win-x64;%PATH%"
"%NODE_EXE%" "%HF_CLI%" %*
