# 视频制作智能体作业 · 工作区规则

Trae 打开本目录时会读取本文件。开始前先读 `README.md`、`HYPERFRAMES.md`、`hyperframes-demo/AGENTS.md`。

## 已核验环境（2026-12-27）
- 工作目录：`E:\FDE前言\deepseek_项目开发\default-workspace`
- HyperFrames CLI 0.10.68：`.\hyperframes.cmd`（**不要用 npx**）；渲染参数是 `--output`。启动器会自动探测本机 Chrome/Chromium/Edge。
- 渲染建议：`.\hyperframes.cmd render --workers 4 --no-browser-gpu --output renders/xxx.mp4`（软件 GPU 比硬件 GPU 快约 5 倍）；同一账号同时只能跑一个渲染（全局渲染锁，会自动排队等待）。
- 系统 Node 24.21；HyperFrames 启动器内置 Node 22.24；FFmpeg/ffprobe 在 `hyperframes/tools/ffmpeg/bin/`。新版 ffmpeg 已移除 `-vsync`，抽帧用 `-fps_mode passthrough`。
- HyperFrames skills：`hyperframes`、`hyperframes-cli`、`media-use` 已安装到 `%USERPROFILE%\.trae-cn\skills`；新开对话可用 `/hyperframes` 等。若不可用，读 `hyperframes/node_modules/hyperframes/dist/skills/<name>/SKILL.md`。项目 skill `video-production` 同时注册在 `%USERPROFILE%\.trae-cn\skills\video-production\` 与 `.trae\skills\video-production\`，源文件为 `skills/video-production/SKILL.md`。
- TTS：`node qwen-tts.mjs "文本" --out out/demo.wav`；默认 `qwen-audio-3.1-tts-plus` + `longanlingxin_v3.1`；plus 只有 4 个系统音色（`longanlingxin_v3.1`、`xunanchuan_v3.1`、`longanhuan_v3.1`、`longanfengyue_v3.1`）。
- 百炼 LLM：`.env` 中 `DASHSCOPE_API_KEY` / `DASHSCOPE_BASE_URL`；OpenAI 兼容接口 `/compatible-mode/v1/chat/completions`；**已验证可用模型 `deepseek-v4.1-flash-1214`**（推理模型，`completion_tokens` 含 `reasoning_content`，`max_tokens` 需 14000 级别，否则 content 为空）。qwen-plus、qwen4-35b-a3b、glm-5.4、qwen3-coder-flash-2025-07-28 对该 Key 返回 403，不要使用。
- Git 2.56 已装（`%LOCALAPPDATA%\Programs\Git\cmd\git.exe`）；未安装 gh；本机无 GitHub 登录态；仓库本地提交使用占位身份（`git config --local`）。
- 当前模型不能读图：抽帧以程序化证据（check layout/contrast、ffprobe、blackdetect、volumedetect、帧文件）为主，抽帧留档供人工复核。
- 密钥只在 `.env`，不要打印、截图、提交或写给前端。`.env` 已加入 `.gitignore`。
- PowerShell 禁止运行 npm.ps1；需要时用 npm.cmd/npx.cmd，`video-agent` 零依赖。

## 工作规则
- 写/改 composition 前先读相应的 HyperFrames skill；不要凭记忆写 `window.__timelines`、`data-*` 等协议。
- 视频用 HTML/CSS/GSAP 由 HyperFrames 渲染；TTS 用百炼。中文使用本机可用字体（Microsoft YaHei 等），不要依赖远程字体。
- 每个阶段必须真实运行 `check` / `render` / `ffprobe` 验证，保留命令和结果；不要伪造。
- DSH 沙箱内可能出现 `spawn EPERM` 或 Chrome `0x80000003`；Trae 普通终端不受影响。若遇 Chrome 问题，先设置 `$env:HYPERFRAMES_CHROME_SANDBOX='0'`。
- 不要把 `hyperframes/` 的 node_modules、Node、FFmpeg 或任何 .env 提交到 Git；最终成片放 `deliverables/` 并提交。
- 作业共 5 项：安装 HyperFrames + skills；分镜；迭代分镜 + 渲染 + TTS；沉淀 skill 并验收；开发输入素材自动输出视频、调用百炼 API 的智能体应用。最终还要提交渲染视频、公开 GitHub 仓库和 GitHub 账号名。

## 提交前检查
- `deliverables/` 下有 3 条成片：skill 演示、skill 验收、App 端到端演示；有对应 storyboard/manifest/验收报告。
- `skills/video-production/SKILL.md` 自包含、可复用、无密钥。
- `video-agent/` 可一条命令启动，`.env.example` 完整，`.env` 未提交。
- `git status` 干净；仓库公开；README 写明启动方式和架构。
