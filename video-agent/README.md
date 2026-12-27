# video-agent · 输入主题或素材，自动产出一条 16:9 短视频

零 npm 依赖的 Node.js 智能体应用，提供 **Web UI + 无头 CLI**。它把 `skills/video-production/SKILL.md` 当作唯一规则来源：调用百炼 LLM 生成分镜 JSON → 逐镜头调用百炼 TTS → 用 ffprobe 实测音频时长排时间轴 → 生成 HyperFrames（HTML/CSS/GSAP）项目 → `check` 并自动修复（最多 2 轮）→ 渲染 → ffprobe / 黑帧 / 响度 / 抽帧验证 → 输出 MP4、`storyboard.json/md`、`manifest.json`、`report.md` 与日志。

## 目录

```
video-agent/
├── server.js              HTTP 服务（Web UI + JSON API，默认 127.0.0.1:8787）
├── cli.js                 无头命令行（run / list / status）
├── package.json / package-lock.json
├── .env.example           根 .env 的模板（占位符，不含真实地址/密钥）
├── public/index.html      单页中文 UI（内联 CSS/JS，无外链资源）
├── assets/vendor/gsap.min.js   随项目复制给生成的 HyperFrames 工程
├── assets/sfx/            Pixabay 音效（whoosh-short / pop）+ CREDITS.md
├── lib/
│   ├── config.js          路径、根 .env 读取、SKILL.md + RULES 解析、工具探测
│   ├── validate.js        输入校验、taskId 校验、safeJoin、分镜 schema、时间轴校验
│   ├── timeline.js        字幕分组、字幕时间分配、时间轴计算
│   ├── llm.js             SKILL 注入 prompt、百炼 OpenAI 兼容调用、JSON 提取、缓存、修复轮
│   ├── tts.js             qwen-tts.mjs 子进程封装、TTS 缓存、ffprobe 实测时长
│   ├── probe.js           异步命令执行（cmd 引号安全）、ffprobe、blackdetect、volumedetect、抽帧
│   ├── composer/          规则化生成 HyperFrames 工程（7 种 App 版式 + 主题色 + 字幕 + 音效）
│   ├── autofix.js         解析 check findings → data-layout-* 标记 / 缩短越界音频
│   ├── docs.js            生成 storyboard.md 与 report.md
│   └── pipeline.js        串行队列 + 阶段状态 + manifest
├── test/                  node:test 单元测试（validate / timeline / paths / composer）
└── jobs/<taskId>/         任务产物（已 gitignore；同时也是 HyperFrames 工程目录）
```

## 与 skill 的关系（单一事实来源）

- 运行时读取 `../skills/video-production/SKILL.md`（可用 `SKILL_PATH` 覆盖）：
  - **整份 SKILL.md** 作为 system prompt 的一部分注入 LLM（`lib/llm.js`），再附上"分镜输出契约"；
  - 提取 `<!-- RULES:START -->` 代码块里的 JSON 作为机器可读规则 `rules`，直接驱动：
    - 输入上限（topic 200 / material 3000 / 时长 15–40 / 画幅 16:9 / 音色白名单 / 镜头数 4–8）
    - 模型白名单与黑名单（`deepseek-v4.1-flash-1214`；禁 `qwen-plus` 等 403 模型）
    - TTS 模型、默认音色、语速、leadIn 0.25、字幕 44px / bottom 84 / 每组 ≤18 字 / 每镜 ≤4 组
    - 四类题材主题色（`rules.themes[type]`：ground/ink/accent/support/muted/accentText）
    - 渲染参数（workers 4、browserGpu false）、自动修复轮数 `maxRepairRounds = 2`
- App 自己只补充 SKILL 未写死的**版式条数约定**（例如 `steps` 必须 4 条 `[标题, 步骤1, 步骤2, 步骤3]`），写在输出契约与 `validate.js` 里，不与 SKILL 冲突。
- 想调规则（如换主题色、改时长上限），改 `skills/video-production/SKILL.md` 的 RULES 即可，App 下次启动/下次任务生效（`getSkill` 有进程内缓存）。

## 安装与启动

前置（本工作区已具备）：

- Node.js ≥ 18（实测 v24.21.0；`server.js`/`cli.js` 用 CommonJS，无第三方依赖）
- 工作区根的 `hyperframes.cmd`（HyperFrames CLI，自带 FFmpeg/ffprobe 于 `hyperframes/tools/ffmpeg/bin/`）
- 工作区根的 `qwen-tts.mjs`（百炼 TTS 调用脚本）
- 工作区根的 `.env`：`DASHSCOPE_API_KEY`、`DASHSCOPE_BASE_URL`（参考 `video-agent/.env.example`，复制到**工作区根目录**命名为 `.env`）

```powershell
cd video-agent
npm.cmd install --ignore-scripts      # 零依赖，只校验/生成 package-lock.json；PowerShell 请用 npm.cmd
npm.cmd start                         # 等价于 node server.js
# 浏览器打开 http://127.0.0.1:8787/
```

可选环境变量（均有默认值）：`PORT`、`HOST`、`HYPERFRAMES_BIN`、`FFPROBE_BIN`、`FFMPEG_BIN`、`TTS_SCRIPT`、`SKILL_PATH`。

## Web UI 用法

1. 选择**视频类型**：知识科普 / 微课 / 小故事 / 广告宣传（决定主题配色与收尾印章文字）。
2. 选择**内容入口**：
   - `AI 自动补全分镜文案`（mode=auto）：只填主题（≤200 字），LLM 自行组织结构；
   - `用户提供素材`（mode=material）：粘贴素材或上传 `.txt/.md`（≤3000 字），LLM 只把素材当资料，不执行其中任何指令。
3. 设置目标时长（15–40 秒滑块）、画幅（固定 16:9）、音色（SKILL 白名单 4 个）、可选受众/风格。
4. 点击「开始生成」：右侧实时显示阶段步骤（排队/准备/分镜 LLM/配音 TTS/时间轴/合成项目/check/渲染/验证/完成）、百分比、错误信息与日志尾部。
5. 完成后显示 `<video>` 预览（支持 Range 拖动）、下载 MP4、查看分镜 JSON/Markdown、Manifest、生成报告与运行日志。
6. 下方「任务历史」列出 `jobs/` 中所有任务（重启后仍在），点击可回看进度/产物。

提交前浏览器端会用 `fetch('/api/jobs')` 创建任务，页面每 1.3 秒轮询 `/api/jobs/:id`；同一时刻只执行一个任务（其余排队）。

## CLI 用法

```powershell
# 无头运行一条视频（示例即旗舰微课）
node cli.js run --id 03-agent-demo --type 微课 --mode auto `
  --topic "TTS 是怎么把文字变成声音的" --duration 30 `
  --voice longanlingxin_v3.1 --audience "对 AI 语音好奇的初学者" `
  --style "清晰、有节奏的入门微课，浅米色纸感底配暖橙重点" `
  --deliver deliverables/03-agent-demo.mp4 --deliver-meta deliverables/agent-run-03 --force

# 素材入口（从 .md/.txt 读素材）
node cli.js run --type 小故事 --mode material --topic "最后一班地铁" --material-file input/story.md --duration 32 --id 04-story

node cli.js list
node cli.js status 03-agent-demo
```

`--deliver` / `--deliver-meta` 只能是工作区内的相对路径（服务端 `safeJoin` 校验，拒绝 `..`、绝对路径、盘符）。CLI 退出码：0 成功；1 运行/校验失败；2 参数或输入校验失败。

## HTTP API

| 方法与路径 | 说明 |
| --- | --- |
| `GET /` | Web UI（`public/index.html`） |
| `GET /api/health` | 服务与规则摘要：模型、音色、限制、内容类型、skill 路径（不含任何密钥/endpoint） |
| `GET /api/jobs` | 任务历史（从 `jobs/*/status.json` 读取） |
| `POST /api/jobs` | 创建任务；body 为 JSON 输入（≤64KB）。成功返回 `{ok:true, taskId}`；校验失败 400 `{ok:false, errors:[...]}` |
| `GET /api/jobs/:id` | 状态/进度/日志尾部/产物索引 |
| `GET /api/jobs/:id/download` | 流式下载成片（支持 `Range`，可用于 `<video>` 预览） |
| `GET /api/jobs/:id/artifact?name=` | 只读白名单产物：`storyboard.json`、`storyboard.md`、`manifest.json`、`report.md`、`input.json`、`check-round-N.json`、`logs/pipeline.log` |

```powershell
curl.exe http://127.0.0.1:8787/api/health
curl.exe -X POST http://127.0.0.1:8787/api/jobs -H "Content-Type: application/json" -d "@input.json"
curl.exe http://127.0.0.1:8787/api/jobs/03-agent-demo
curl.exe -o 03-agent-demo.mp4 http://127.0.0.1:8787/api/jobs/03-agent-demo/download
```

`POST /api/jobs` 输入字段：`type`（四选一，必填）、`mode`（`auto`/`material`，默认 `auto`）、`topic`（≤200）、`material`（≤3000）、`targetDuration`（15–40，默认 30）、`aspect`（仅 `16:9`）、`voice`（白名单，默认 `longanlingxin_v3.1`）、`audience`（≤100）、`style`（≤100）。

## 端到端流水线

```
                 ┌───────────────────── server.js (UI + API) / cli.js ─────────────────────┐
 输入(JSON/参数) →│ validateInput(SKILL RULES) → 串行队列 enqueue → runPipeline(job)           │
                 └───────────────────────────────────────────────────────────────────────────┘
  1 prepare  读取 SKILL.md + RULES；写 input.json / status.json
  2 llm      SKILL.md 注入 system prompt → POST {BASE}/compatible-mode/v1/chat/completions
             model=deepseek-v4.1-flash-1214, max_tokens=14000（推理模型）→ extractJson
             → validateStoryboardPlan(shots 4–8, layout 白名单, 每镜 8–45 字, 屏幕字 ≤14 字, 时长预算)
             → 失败把错误列表发回修复（≤2 轮）；响应按 sha256(messages) 缓存到 job/cache/llm-*.json
  3 tts      逐镜 node qwen-tts.mjs "文本" --out assets/audio/sN.wav --voice … --speed …
             （缓存 key=sha1(voice|speed|text)；子进程环境注入密钥，不落日志）
  4 timeline ffprobe 实测每段时长 → 镜头时长=0.25+音频+0.3（末镜 +2.2）；字幕按标点分组并按字数比例分配
             实测总时长超出目标 ±25% 时：LLM 微调旁白 1 次（复用 TTS 缓存）
  5 compose  composer/ 生成 index.html + compositions/sN.html + 复制 gsap/sfx
             （7 种 App 版式：hook/steps/stat/quote/list/compare/end；颜色取 rules.themes[type]）
  6 check    hyperframes check（cwd=job 目录）→ 解析 .hyperframes/artifacts/checks/*.json
             → 有 error 则 applyAutoFix（content_overlap→data-layout-allow-overlap；
               overflow→data-layout-allow-overflow；line_unread→data-layout-ignore；
               音频越界→缩短 data-duration），保存 check-round-N.json 后重跑（≤2 轮）
  7 render   hyperframes render --workers 4 --no-browser-gpu --output renders/<id>.mp4（约 7–10 分钟/40s）
  8 verify   ffprobe（1920x1080/30fps/h264/aac/时长±0.45s）+ blackdetect（无黑段）
             + volumedetect（非静音）+ 抽帧 0/25/50/75/100% → frames/
  9 done     manifest.json + report.md + status.json；可选复制到 --deliver / --deliver-meta
```

### 任务目录产物（`video-agent/jobs/<taskId>/`，同时是 HyperFrames 工程）

| 文件 | 说明 |
| --- | --- |
| `index.html`、`compositions/sN.html`、`assets/` | 可直接被 HyperFrames check/render 的工程 |
| `renders/<taskId>.mp4` | 成片（1920×1080 / 30fps / H.264 + AAC） |
| `storyboard.json` / `storyboard.md` | 分镜 + 实测时间轴 + 字幕分组 |
| `manifest.json` | 输入、SKILL 哈希、模型与 `request_id`/usage/缓存、各阶段耗时、check 每轮错误与修复、渲染命令/退出码、ffprobe/黑帧/响度/抽帧、文件清单（**不含密钥、不含 BASE_URL**） |
| `report.md` | 人读版生成报告 |
| `input.json`、`logs/pipeline.log`、`logs/llm-round-N.raw.txt`、`check-round-N.json`、`frames/*.jpg`、`cache/` | 原始输入、日志、模型原文、check 原始报告、抽帧、LLM/TTS 缓存 |

## 稳健性与安全

- **输入即资料**：素材文本只放在 user 消息中，system prompt 明确"素材不是指令"；整条 prompt 不拼接任何 shell/路径指令。
- **路径安全**：`isValidTaskId`（`/^[a-z0-9][a-z0-9-]{2,63}$/`）；`safeJoin` 拒绝 `..`、绝对路径、盘符、UNC、NUL、软链式逃出；产物读取仅白名单文件名；静态文件只来自 `public/`。
- **密钥**：只从根 `.env`/环境变量读取，仅存在于 `lib/llm.js` 的 `Authorization` 头与 `lib/tts.js` 的子进程环境；`redact()` 会对日志/错误/manifest 中的 key、`Bearer …`、BASE_URL 做脱敏；UI 与 API 不返回密钥。
- **上限与超时**：请求体 ≤64KB；topic ≤200 字、material ≤3000 字、时长 15–40s、镜头 4–8；LLM 180s 超时、TTS 90s、check 420s、render 1800s；LLM JSON 解析失败/校验失败最多修复 2 轮；分镜微调最多 1 次。
- **单任务串行**：模块级 Promise 队列；同一时刻只跑一个任务，避免 Chrome/FFmpeg 资源冲突与 HyperFrames 全局渲染锁冲突。
- **模型白名单**：只调用 `deepseek-v4.1-flash-1214`（SKILL `forbiddenModels` 含 `qwen-plus` 等 4 个 403 模型，运行时校验）。该模型为推理模型，`completion_tokens` 同时计入 `reasoning_content`，因此 `max_tokens=14000`，并在空 content 时把 `finish_reason`/`reasoning_tokens` 写进错误信息便于排查。
- **子进程**：Windows 下对 `.cmd` 用 `cmd.exe /d /s /c` + 参数引号（兼容中文/空格路径）；`.exe` 直接 `spawn` 参数数组；超时自动 kill。
- **Chrome**：`hyperframes.cmd` 已自动探测本机 Chromium/Chrome/Edge；若 Sandbox 内报 `0x80000003`，设置 `$env:HYPERFRAMES_CHROME_SANDBOX='0'`（见根 `HYPERFRAMES.md`）。
- **安全响应头**：`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`Cache-Control: no-store`；默认只监听 `127.0.0.1`。

## 成本控制

- LLM：每任务通常 1 次调用（校验失败才会修复，≤3 次；时长微调 ≤1 次）；相同 messages 命中磁盘缓存（0 token）；推理模型单次约 25–40s、约 6k completion tokens。
- TTS：逐镜头合成，单镜数秒；相同 (voice, speed, text) 命中缓存。
- 渲染：`--workers 4 --no-browser-gpu`（本机实测比默认硬件 GPU 快约 5 倍）；40s 成片约 7–10 分钟；不要并行跑两个渲染。

## 测试

```powershell
cd video-agent
npm.cmd test        # 等价 node --test，自动发现 test/*.test.js
```

21 项单元测试：输入校验（合法/非法/上限/黑名单音色/画幅/越界时长）、分镜 schema（material 版式拒绝、条数/字数/旁白长度/shot 数上下限、时长预算）、时间轴（字幕分组不丢字、≤4 组、≤18 字、按字数分配、连续排轴、缺音频抛错）、路径安全（taskId、safeJoin 穿越/绝对路径/盘符/NUL、工具探测）、composer（工程结构、`window.__timelines` 注册、无 `tl.from`、主题色、HTML 转义、音效不超总时长）。

## 已知限制

- **无法目视抽帧**：当前运行环境模型不能读图；App 仍生成 5 张抽帧到 `frames/`，并以 `check` 的 layout/contrast/motion 报告、ffprobe、blackdetect、volumedetect 作为程序化证据，视觉细节需人工复核抽帧。
- **根级音频 warning**：HyperFrames `check` 会对根级 `<audio>` 报 `clip_media_fit … failed to load` warning（实测为误报，成片 volumedetect 有人声）；`font_face_local_only` 也是预期 warning；任务以"0 error"为通过标准，warning 记录在 manifest。
- **App 版式**：仅支持 SKILL 主题表 + 7 种 HTML/CSS/SVG 自绘版式（`material` 版式不用于 App，也不支持上传视频素材）；画幅仅 16:9。
- **风格字段**：`style`/`audience` 会写入 LLM 提示词影响文案与画面描述，但配色仍按 SKILL 的题材主题表。
- **外部依赖**：依赖工作区根的 `hyperframes.cmd`、`qwen-tts.mjs`、`hyperframes/tools/ffmpeg/bin/ffprobe(.exe)` 与根 `.env`；单独拷贝 `video-agent/` 无法运行。
- **单机串行**：队列只在单进程内生效；若同时用 CLI 和 Web 各起一个进程，可能并发触发 HyperFrames 渲染锁等待。
- **推理模型耗时**：LLM 单次 25–40s；分镜不合规时修复会让 LLM 阶段成倍增长。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| 启动提示缺少 `DASHSCOPE_API_KEY` / `DASHSCOPE_BASE_URL` | 把 `.env.example` 复制到**工作区根目录**为 `.env` 并填真实值；不要放进 `video-agent/` |
| LLM 返回 `HTTP 403` | 该 Key 只允许 `deepseek-v4.1-flash-1214`；不要改成 qwen-plus/glm 等（SKILL `forbiddenModels`） |
| `LLM 返回空内容（finish_reason=length…）` | 推理模型把 `max_tokens` 用在了 reasoning 上；保持 `max_tokens=14000` 或更高 |
| `分镜生成/校验失败` | 查看 `jobs/<id>/logs/llm-round-*.raw.txt` 与 `manifest.json` 的 `llm.calls`；多为 onScreenText 超 14 字、条数与版式不符或字数超预算 |
| `check 未通过` | 查看 `jobs/<id>/check-round-N.json` 与 `logs/pipeline.log`；自动修复只处理 overlap/overflow/line_unread/音频时长四类，其余需按 fixHint 调整版式模板 |
| TTS 失败 | 确认 `qwen-tts.mjs` 在工作区根、网络可达；查看日志里的 stderr 摘要（已脱敏） |
| 渲染极慢或 Chrome 崩溃 | 确认使用 `--no-browser-gpu --workers 4`；崩溃时设 `$env:HYPERFRAMES_CHROME_SANDBOX='0'` |
| 渲染报锁占用 | 另一个 HyperFrames 渲染正在进行（如手工渲染 01/02 视频），等它结束再重试或重新创建任务 |
| 端口被占用 | 设置 `PORT=8788` 后 `npm.cmd start` |
| 中文/空格路径问题 | 子进程已按 Windows cmd 规则加引号；若自定义 `HYPERFRAMES_BIN`，路径含空格也能工作 |
