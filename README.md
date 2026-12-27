# 视频制作智能体作业 · HyperFrames + 百炼 TTS/LLM + 可复用 skill + video-agent

用 HyperFrames（HTML/CSS/GSAP 渲染成视频）+ 百炼 TTS/LLM，完成 3 条 16:9（1920×1080 / 30fps）视频（01 为按用户要求重做的 3 分 46 秒完整科普版，02/03 为 30 秒级短片），并把整套工作流沉淀为可复用技能 `video-production`，再落成一个零 npm 依赖的智能体应用 `video-agent`（Web UI + 无头 CLI）。

- 三条成片恰好覆盖三类不同题材（知识科普 / 小故事 / 微课），证明流程不是为某一条视频写死的：
  - 01《用灭霸做灭霸视频》：用户脚本 + 用户重命名的 5 段视频素材 → 3 分 46 秒完整版手写 HyperFrames 工程（作业 2、3；按用户反馈由 39.54s 短版重做为 29 镜完整版，5 段素材全部完整播放并保留原声；后按反馈加入科普向纯音乐 BGM《Carefree》与 71 处趣味音效，素材区间 BGM 静音、不叠原声）
  - 02《最后一班地铁》：全新上下文只读 `SKILL.md` 独立验收（作业 4）
  - 03《三步看懂语音合成》：`video-agent` 端到端自动生成（作业 5，最终旗舰演示）

## 1. 与 5 项作业的对应表

| 作业项 | 交付物 | 说明 |
| --- | --- | --- |
| 1. 安装 HyperFrames + skills | `hyperframes/`（本地安装，**不入库**）、`hyperframes.cmd`、`%USERPROFILE%\.trae-cn\skills\{hyperframes,hyperframes-cli,media-use,video-production}`、`.trae\skills\video-production\` | CLI 0.10.68；启动器自动探测本机浏览器；技能同时注册到全局与项目 |
| 2. 分镜 | `storyboards/01-skill-demo.storyboard.md`、`storyboards/01-skill-demo.json` | 29 镜（3 分 46 秒），含 spoken / onScreenText / visual / 动画转场 / 时长 / 字幕与素材位；`视频素材/` 与 `用灭霸做灭霸视频-分镜脚本.docx` 为用户提供素材 |
| 3. 迭代分镜 + TTS + 渲染 | `video-projects/01-skill-demo/`、`deliverables/01-skill-demo.mp4`、`deliverables/report-01.md`、`deliverables/check-01.json`、`deliverables/frames/01-*.jpg` | 逐镜 TTS（ffprobe 实测排轴）、check、渲染、四维度改前/改后自评 |
| 4. 沉淀 skill 并验收 | `skills/video-production/SKILL.md`、`storyboards/02-skill-acceptance.{json,storyboard.md}`、`video-projects/02-skill-acceptance/`、`deliverables/02-skill-acceptance.mp4`、`deliverables/acceptance-report.md`、`deliverables/check-02.json` | 新上下文独立执行，7 镜小故事；SKILL 含机器可读 `RULES` 区块 |
| 5. 智能体应用 | `video-agent/`（Web UI + CLI + 测试 + `README.md` + `package-lock.json`）、`deliverables/03-agent-demo.mp4`、`deliverables/agent-run-03/`、`deliverables/report-03.md` | LLM 分镜 → TTS → 实测排轴 → 生成 HyperFrames 工程 → check（自动修复）→ render → ffprobe/黑帧/响度/抽帧验证 → 交付 |

## 2. 三条成片

| # | 成片 | 题材 / 角色 | 实测时长 | 大小 | 分镜与证据 |
| --- | --- | --- | --- | --- | --- |
| 01 | [deliverables/01-skill-demo.mp4](deliverables/01-skill-demo.mp4) | 知识科普《用灭霸做灭霸视频》（作业 2、3，用户脚本 + 5 段素材，29 镜完整版，含科普向 BGM + 71 处音效） | 225.967s（6779 帧，3:45.97） | 42,021,839 B | `storyboards/01-skill-demo.*`、`deliverables/report-01.md`、`deliverables/frames/01-skill-demo-01..05.jpg` + `01-skill-demo-material-1..5.jpg` |
| 02 | [deliverables/02-skill-acceptance.mp4](deliverables/02-skill-acceptance.mp4) | 小故事《最后一班地铁》（作业 4，全新上下文按 SKILL 验收） | 33.967s（1019 帧） | 4,789,263 B | `storyboards/02-skill-acceptance.*`、`deliverables/acceptance-report.md`、`deliverables/frames/02-skill-acceptance-01..05.jpg` |
| 03 | [deliverables/03-agent-demo.mp4](deliverables/03-agent-demo.mp4) | 微课《三步看懂语音合成》（作业 5，video-agent 端到端，**最终旗舰**） | 28.200s（846 帧） | 2,201,131 B | `deliverables/agent-run-03/{input,storyboard.json,storyboard.md,manifest.json,report.md,logs,frames}`、`deliverables/report-03.md` |

三条均为 1920×1080、30fps、H.264（yuv420p）+ AAC 48kHz 双声道；02、03 的 `blackdetect` 无黑段，01 仅 7 处 0.13–0.23s 深紫转场低谷（`#140b20`，YAVG≈28，非纯黑，无长黑段）；`volumedetect` 均有人声，01 的 5 段素材区段单独验证保留原声且未叠 BGM/旁白；01 另有科普向 BGM《Carefree》（CC BY 3.0，署名见 `assets/music/CREDITS.md`）与 71 处趣味音效；0/25/50/75/100% 五帧已抽到 `deliverables/frames/` 与 `deliverables/agent-run-03/frames/`，01 另有 5 张素材播放中抽帧。

## 3. 验收结果汇总（均为真实运行，可复核）

| 成片 | check（HyperFrames 0.10.68） | render | ffprobe | blackdetect | volumedetect mean / max | 抽帧 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | exit 0，`ok=true`，0 error；warning：`font_face_local_only`×29、`composition_file_too_large`×1、`clip_media_fit`×1、`line_unread`×20；layout 3 条 info、contrast 35/35、audio 0 finding、`duplicate_audio_track` 0（详见 report-01 §3） | HyperFrames 0.10.68 分 5 段静音并行渲染（`--workers 1 --no-browser-gpu --experimental-fast-capture`），5 段均 exit 0；ffmpeg concat + 100 轨混音（23 旁白 + 71 音效 + 1 BGM + 5 素材原声）+ mux（单次全片渲染在长片 AAC 编码失败，详见 report-01 §4）；墙钟约 28m（含 p2/p3 首轮超时重跑）；音频增强后只重跑 check 与混音/封装，画面未重渲染 | 225.967s / 6779 帧 / 1920×1080 / 30fps / h264 + aac | 无长黑段；7 处 0.13–0.23s 深紫转场低谷（YAVG≈28，非纯黑） | −23.6 dB / −2.7 dB（BGM 旁白下约 −33 dB、素材区间 −91 dB 静音；5 段素材区段 mean 与首版一致） | 5 张（152,389 / 201,771 / 198,148 / 176,052 / 144,822 B）+ 素材位 5 张 |
| 02 | exit 0，`ok=true`，0 error；warning `font_face_local_only`×8、`clip_media_fit`×1；layout 0 warning、contrast 20/20、craft 272 采样 0 finding | exit 0，15m53.1s（另等待 03 占锁，墙钟约 22m26s） | 33.967s / 1920×1080 / 30fps / h264 + aac | 无黑段 | −22.9 dB / −1.8 dB | 5 张（44,534 / 31,919 / 101,131 / 76,404 / 88,937 B） |
| 03 | 第 1 轮 exit 0，`ok=true`，0 error，7 warning（`font_face_local_only`×5、`clip_media_fit`×1、`line_unread`×1）；layout/motion/contrast/audio 0 finding；0 修复 | exit 0，655.2s（含等待 02 释放渲染锁约 3.5 分钟） | 28.200s / 1920×1080 / 30fps / h264 + aac / 624,434 bps | 无黑段 | −23.2 dB / −6.8 dB | 5 张（93,258 / 137,549 / 142,311 / 103,243 / 126,586 B） |

补充证据：
- **video-agent 单元测试**：`cd video-agent; npm.cmd test` → 21 tests / 21 pass / 0 fail（输入校验、分镜 schema、时间轴、路径安全、composer 协议）。
- **Web UI**：真实浏览器打开 `http://127.0.0.1:8787/` 验证通过——表单 4 种类型/2 种入口可见；任务历史显示 `完成 微课 · 03-agent-demo`；点击后进度 100%、`<video>` 预览 `readyState=4 / duration=28.2s`、下载链接与 5 个产物链接可用（见 `deliverables/report-03.md` 第 8 节）。
- **API 冒烟**：`/api/health` 200（无密钥/endpoint）；非法 `POST /api/jobs` 400 并返回中文错误列表；`/api/jobs/..%2F..%2F.env`、`artifact?name=..%2F..%2F.env` 均 404。
- **密钥扫描**：用根 `.env` 的真实 key/base_url 明文与 `sk-…`、内部 endpoint 域名等字面模式扫描 Git 跟踪的 183 个文件（全部源码/分镜/报告/配置模板；二进制音视频跳过）→ 0 命中；本次 01 音频增强新增的脚本/授权文本同样 0 命中；`.env` 未入库。
- **如实说明**：当前运行环境模型不能读图，因此没有做目视检查；画面质量以 `check` 的 layout/contrast/craft 报告、`ffprobe`、`blackdetect`、`volumedetect`、`signalstats` 与抽帧文件大小等程序化证据佐证，5 张抽帧留档供人工目视复核。

## 4. 架构与目录

```
default-workspace/
├── README.md                 本文件（作业总说明）
├── AGENTS.md / HYPERFRAMES.md  工作区规则与本机 HyperFrames 实测笔记
├── .env.example              根 .env 模板（占位符；真实密钥只在未入库的 .env）
├── qwen-tts.mjs              百炼 TTS 调用脚本（从根 .env 读 key/base_url）
├── hyperframes.cmd           HyperFrames 启动器（自动探测本机浏览器；hyperframes/ 工具链不入库）
├── 视频素材/                 用户提供的原始素材（含灵光AI 提示词/片段等）
├── 用灭霸做灭霸视频-分镜脚本.docx   用户提供的脚本
├── skills/video-production/SKILL.md   可复用技能源文件（含 RULES 机器可读规则）
├── .trae/skills/video-production/     项目内技能副本（与全局目录同步）
├── storyboards/              01、02 的分镜 JSON + Markdown
├── video-projects/
│   ├── 01-skill-demo/        手写 HyperFrames 工程（index.html + compositions/s01..s29.html + tools/ 生成脚本 + assets，含 5 段用户素材）
│   └── 02-skill-acceptance/  独立验收工程（index.html + compositions/s1..s7.html + assets）
├── video-agent/              智能体应用（详见 video-agent/README.md）
│   ├── server.js / cli.js / public/index.html / lib/ / test/ / assets/
│   ├── README.md / .env.example / package.json / package-lock.json
│   └── jobs/<taskId>/        任务产物（gitignore；每任务即一个 HyperFrames 工程）
└── deliverables/
    ├── 01-skill-demo.mp4 / 02-skill-acceptance.mp4 / 03-agent-demo.mp4
    ├── report-01.md / acceptance-report.md / report-03.md
    ├── check-01.json / check-02.json
    ├── frames/*.jpg
    └── agent-run-03/         03 的原始输入、分镜、manifest、report、check、日志、抽帧
```

**video-agent 流水线**（规则来自 `SKILL.md`，单一事实来源）：

```
输入(Web/CLI) → 校验(SKILL RULES) → 串行队列
  → LLM 分镜(deepseek-v4.1-flash-1214；SKILL 注入 + schema 校验 + ≤2 轮修复 + 缓存)
  → 逐镜 TTS(qwen-tts.mjs / qwen-audio-3.1-tts-plus；缓存) → ffprobe 实测时长
  → 时间轴(镜头/字幕/越界检测) → 生成 HyperFrames 工程(7 版式 + 主题色 + 字幕 + 音效)
  → hyperframes check → 自动修复(≤2 轮：data-layout-* / 缩短越界音频)
  → hyperframes render(--workers 4 --no-browser-gpu)
  → ffprobe + blackdetect + volumedetect + 抽帧验证
  → MP4 + storyboard.json/md + manifest.json + report.md + 日志
```

## 5. 快速开始

```powershell
# 1) 根 .env（不入库）：复制模板并填真实值
Copy-Item .env.example .env
#    DASHSCOPE_API_KEY=...
#    DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com

# 2) 一键启动 video-agent（零 npm 依赖；PowerShell 用 npm.cmd）
cd video-agent
npm.cmd install --ignore-scripts
npm.cmd start            # 等价 node server.js → http://127.0.0.1:8787/
```

无头 CLI 示例（生成同款微课）：

```powershell
node video-agent/cli.js run --id 03-agent-demo --type 微课 --mode auto `
  --topic "TTS 是怎么把文字变成声音的" --duration 30 `
  --voice longanlingxin_v3.1 --audience "对 AI 语音好奇的初学者" `
  --style "清晰、有节奏的入门微课，浅米色纸感底配暖橙重点" `
  --deliver deliverables/03-agent-demo.mp4 --deliver-meta deliverables/agent-run-03 --force
```

重渲染已有工程（需要本地 `hyperframes/` 工具链，未入库）：

```powershell
cd video-projects/01-skill-demo
..\..\hyperframes.cmd check
..\..\hyperframes.cmd render --workers 4 --no-browser-gpu --output renders/01-skill-demo.mp4
```

> 01 完整版 3:45.97 的成片链路：本机 Chromium 无 WebGL 只能单 worker，且单次全片渲染在长片 AAC 编码阶段失败（首次 41 条根音频，音频增强后为 95 条），因此先用 `node tools/build-parts.cjs` 拆 5 个无声分段并并行渲染；音频用 `node tools/build-bgm.cjs` 生成科普向 BGM 床 `assets/music/carefree-bed.mp3`，再用 `node tools/mix-final-audio.cjs`（读取 canonical `index.html` 的 95 条根音频：23 旁白 + 71 音效 + 1 BGM，加 5 段素材原声共 100 轨）生成 `out/mix-01.wav`，最后 `ffmpeg` concat 5 段画面并 mux 音频；音频增强只重跑 check 与混音/封装，未重渲染画面。命令与实测见 `deliverables/report-01.md` §2.1、§4、§5。02、03 为单次直接渲染。

## 6. 环境与模型

- **Node**：系统 Node v24.21（要求 ≥ 18.17）；HyperFrames 启动器自带 Node 22.24。
- **HyperFrames**：CLI 0.10.68，本地安装于 `hyperframes/`（含 `tools/ffmpeg/bin/ffmpeg.exe`、`ffprobe.exe`），**不入库**；复现时按官方方式安装到工作区根的 `hyperframes/`，或设置 `HYPERFRAMES_BIN` / `FFPROBE_BIN` / `FFMPEG_BIN` 指向已有安装。`hyperframes.cmd` 自动探测本机 Chrome → Chromium → Edge。
- **LLM**：百炼 OpenAI 兼容接口 `/compatible-mode/v1/chat/completions`，模型 `deepseek-v4.1-flash-1214`（推理模型：`completion_tokens` 含 `reasoning_content`，App 固定 `max_tokens=14000`）。该 Key 对 `qwen-plus`、`qwen4-35b-a3b`、`glm-5.4`、`qwen3-coder-flash-2025-07-28` 返回 403，已在 SKILL `RULES` 中列为禁用模型。
- **TTS**：`qwen-audio-3.1-tts-plus`，默认音色 `longanlingxin_v3.1`，可选 `xunanchuan_v3.1`、`longanhuan_v3.1`、`longanfengyue_v3.1`；通过根 `qwen-tts.mjs` 调用，按镜头分段合成。
- **配置**：`DASHSCOPE_API_KEY`、`DASHSCOPE_BASE_URL` 只放根 `.env`（模板见 `.env.example`，占位符，不含任何本机专属地址）或环境变量；服务端读取，永不下发浏览器/CLI 输出/日志/manifest。

## 7. skill 说明（`skills/video-production/SKILL.md`）

- 带 `name` / `description` frontmatter，自包含：适用场景、输入契约、输出产物、分镜 JSON schema、从素材到分镜步骤、TTS 与时间轴规范、HyperFrames 合成规范与验收清单、check/render/失败修复流程、成本与安全边界、四类题材（知识科普 / 微课 / 小故事 / 广告宣传）差异。
- 文末 `<!-- RULES:START --> … <!-- RULES:END -->` 是机器可读规则（分辨率、时长、镜头数、输入上限、模型白/黑名单、TTS 参数、字幕/字体规格、四类题材配色、渲染参数、最大修复轮数），video-agent 运行时直接解析，改规则只改这一处。
- 不含密钥、不写死本机绝对路径（用相对路径/环境变量，并写明本机回退）；`sha256` 记录在 `manifest.json`。
- **注册方式**：源文件在 `skills/video-production/`；同时复制到 `%USERPROFILE%\.trae-cn\skills\video-production\`（本机 Trae 全局技能目录）和 `.trae/skills/video-production/`。新开对话可用 `/video-production` 或让 agent 读取该路径。若你的 Trae 技能目录不同，把 `skills/video-production/` 整个拷到对应技能根目录即可（无需其他依赖）。

## 8. video-agent 用法摘要

完整文档见 [`video-agent/README.md`](video-agent/README.md)（安装、`.env.example`、启动、UI、CLI、API、架构图、与 skill 关系、安全/成本、已知限制、故障排查）。

- **Web UI**：`http://127.0.0.1:8787/`。输入类型/入口（AI 自动补全或粘贴/上传 `.txt/.md` 素材）/时长/画幅/音色/风格/受众 → 实时进度 10 步 + 错误 + 日志 → 完成后 `<video>` 预览、下载 MP4、查看分镜/Manifest/报告 → 任务历史可回看。
- **CLI**：`node cli.js run|list|status`；`--deliver` / `--deliver-meta` 只能是工作区内相对路径。
- **API**：`GET /api/health`、`GET /api/jobs`、`POST /api/jobs`、`GET /api/jobs/:id`、`GET /api/jobs/:id/download`（支持 Range）、`GET /api/jobs/:id/artifact?name=…`（白名单）。
- **稳健性**：单任务串行（防 Chrome/FFmpeg/渲染锁冲突）；输入长度/时长/镜头数上限；LLM JSON 提取 + 严格 schema 校验 + 最多 2 轮修复；TTS/LLM 磁盘缓存；`.cmd` 子进程按 Windows 规则加引号（兼容中文/空格路径）；日志脱敏；路径穿越防护。

## 9. 素材与授权

| 来源 | 用途 | 授权/说明 |
| --- | --- | --- |
| 用户提供的 `用灭霸做灭霸视频-分镜脚本.docx`、`视频素材/`（用户重命名的 `开头钩子.mp4`、`圣诞素材1.mp4`、`圣诞素材2.mp4`、`圣诞素材3.mp4`、`成片（剪辑后）.mp4`） | 01 分镜文案与 5 段素材（s05/s13/s18/s23/s27 全部完整原声播放，转码为 `assets/video/hook-teacher.mp4`、`xmas1..3.mp4`、`final24.mp4`） | 用户为本作业提供，属作业输入；来源与用途记录在 `storyboards/01-skill-demo.storyboard.md` 的素材授权表 |
| HTML/CSS/SVG 自绘 | 三条视频的全部图表、图解、剪影、动画 | 无外部图片/视频（01 的 5 段用户素材除外） |
| 字体 | 全部中文字幕/标题 | 仅本机 `Microsoft YaHei`（`@font-face local(...)`），无在线字体 |
| 音效（旧 `whoosh-short` / `pop` / `click` / `impact-bass-1`；01 音频增强新增 `click-soft` / `typing` / `chime` / `sparkle` / `ping` / `notification` / `glitch-1` / `error` / `key-press` / `riser`） | 01 转场/强调/打字机/提示/收尾等 71 处；03 的转场与点缀 | 来自 `/media-use` skill 内置的 Pixabay 免费音效，授权与来源见 `video-projects/01-skill-demo/assets/sfx/CREDITS.md`、`video-agent/assets/sfx/CREDITS.md` |
| BGM：Kevin MacLeod《Carefree》 | 01 科普向纯音乐铺底（旁白下约 −33 dB；5 段素材原声区间静音；s29 抬高淡出） | **CC BY 3.0（需署名）**，来源 Wikimedia Commons / Openverse；署名行与来源见 `video-projects/01-skill-demo/assets/music/CREDITS.md`，剪辑脚本 `tools/build-bgm.cjs` |
| GSAP 3.15.0 | 时间轴动画 | 本地文件 `assets/vendor/gsap.min.js`（GreenSock 标准免费许可，允许在免费项目中使用），不依赖 CDN |
| 02 小故事 | 纯文本旁白 + 自绘 | 无外部素材、无 BGM/SFX |
| 百炼 TTS / LLM | 三条视频的配音；02 的文案由全新上下文执行者撰写，03 的文案由 App 调 LLM 生成 | 通过用户自己的百炼 Key 调用，密钥不入库 |

## 10. 已知限制与风险

- **无目视检查**：模型不能读图；所有“无黑帧/无缺字/无溢出/音画同步”的结论来自 check 版面与对比度报告、TTS 实测时长排轴、ffprobe、blackdetect、volumedetect、signalstats 与抽帧留档，建议评阅时人工翻看 `deliverables/frames/`。
- **check 预期 warning**：`font_face_local_only`（本机字体）、根级 `<audio>` 的 `clip_media_fit`（check 内加载超时误报，成片响度实测有声）；03 另有 1 条 `line_unread`（短字幕停留略短）。
- **渲染耗时**：02、03 单次直接渲染约 11–16 分钟/条（02 因复杂 SVG 雨线特效达 15m53s）；同一 `HYPERFRAMES_CACHE_DIR` 全局渲染锁串行，两条并发时会排队等待。01 完整版为 5 段静音分段并发渲染 + ffmpeg 混音/mux，总墙钟约 28 分钟（含 2 段首轮并发启动浏览器超时重跑），原因与完整命令见 `deliverables/report-01.md` §4；音频增强只重新混音/封装，未重渲染画面。
- **音频未试听复核**：当前模型不能听声音，01 的 BGM 曲风按曲目标题/元数据选取，音量、素材区间静音与无削波由 `volumedetect` 分段实测；若需调整 BGM/音效密度，改 `tools/build-bgm.cjs` 或 `tools/build.cjs` 后按 README 重跑混音链路即可。公开发布 01 时请保留 `assets/music/CREDITS.md` 的 CC BY 3.0 署名。
- **App 范围**：仅 16:9、仅 HTML/CSS/SVG 自绘版式（7 种，不含 App 内 `material` 版式/视频素材上传）；`style` 只影响文案与节奏，配色按 SKILL 题材主题表；依赖工作区根的 `hyperframes/`、`qwen-tts.mjs`、`.env`，单独拷贝 `video-agent/` 不能运行。
- **推理模型成本/时延**：单次 LLM 调用约 30–65s（含 reasoning tokens 3k–9k）；分镜不合规会多花 1 轮，App 以缓存与严格预算提示控制。
- **仓库不带本地工具链**：`hyperframes/`（含 Node/FFmpeg/node_modules）与 `.env` 被 `.gitignore` 排除，克隆后需按第 6 节自备环境。
- **video-agent 的 `--force` 会重建任务目录**（旧任务产物被移除）；请先确认历史产物已复制或不再需要。

## 11. 提交清单

入库（Git 跟踪）：`README.md`、`AGENTS.md`、`HYPERFRAMES.md`、`.gitignore`、`.env.example`、`qwen-tts.mjs`、`hyperframes.cmd`、`skills/video-production/SKILL.md`、`.trae/skills/video-production/SKILL.md`、`storyboards/*`、`video-projects/01-skill-demo/`、`video-projects/02-skill-acceptance/`（均排除 `renders/`、`frames/`、`.hyperframes/`）、`video-agent/`（源码、`public/`、`assets/`、`test/`、`README.md`、`.env.example`、`package.json`、`package-lock.json`）、`deliverables/`（3 条 MP4、`report-01.md`、`acceptance-report.md`、`report-03.md`、`check-01.json`、`check-02.json`、`frames/`、`agent-run-03/`）、`视频素材/`、`用灭霸做灭霸视频-分镜脚本.docx`。

不入库（`.gitignore`）：`.env` 与 `.env.*`（保留 `.env.example`）、`hyperframes/`、`node_modules/`、`video-agent/jobs/`、`video-agent/outputs/`、`out/`、`video-projects/*/renders/`、`video-projects/*/frames/`、`**/.hyperframes/`、`*.log`、`*.pcm`、`long/`。
