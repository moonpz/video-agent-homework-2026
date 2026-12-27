# HyperFrames 本地安装说明

安装时间：2026-12-24

当前目录：`E:\FDE前言\deepseek_项目开发\default-workspace`（2026-12-24 晚从 D: 迁移并重新核验）

**状态：已完成并实测通过。** 示例输出：[hyperframes-demo/renders/install-test.mp4](hyperframes-demo/renders/install-test.mp4)（2 秒 / 60 帧 / 10.3 KB）。

## 已安装内容

| 组件 | 版本 / 位置 |
| --- | --- |
| HyperFrames CLI | 0.10.68（官方 npm 包 `hyperframes`）→ `hyperframes/` |
| Node.js | 22.24.0 → `hyperframes/tools/node-v22.24.0-win-x64/` |
| FFmpeg / FFprobe | BtbN master latest（2026-12-23，GPL）→ `hyperframes/tools/ffmpeg/bin/` |
| Chrome | 系统 Chrome 150.0.7871.115 → `C:\Program Files\Google\Chrome\Application\chrome.exe` |
| AI Skills | hyperframes、hyperframes-cli、media-use → `%USERPROFILE%\.trae-cn\skills`（2026-12-24 晚补装） |
| 示例项目 | `hyperframes-demo/` |

系统原有 Node 为 22.17.0，低于 HyperFrames 要求的 `>=22.19.0`；系统也没有 FFmpeg。为避免改动系统环境，Node、FFmpeg 和 HyperFrames 都装在工作区内，由 `hyperframes.cmd` 统一调用。

## 2026-12-27 补充（作业期间实测）

- `hyperframes.cmd` 已增强为自动探测 Chrome → 本机 Chromium → Edge；不再写死 `C:\Program Files\Google\Chrome\Application\chrome.exe`。
- 渲染实测命令：`..\hyperframes.cmd render --workers 4 --no-browser-gpu --output renders/xxx.mp4`。本机硬件 GPU 反而极慢（约 4m55s 才渲染 3.7s 视频），软件 GPU 路径快约 5 倍：40s 成片约 7–10 分钟。
- 同一 Windows 账号同时只允许一个 render（全局锁 `hyperframes/.cache/locks/render.lock`），第二个 render 会自动等待并在日志里提示。
- 新版 FFmpeg 已移除 `-vsync`，手动抽帧请用 `-fps_mode passthrough`。
- `check` 的输出 JSON 位于项目内 `.hyperframes/artifacts/checks/<uuid>.json`；根级 `<audio>` 的 `clip_media_fit` 与 `font_face_local_only` 在本机为预期 warning（成片 `volumedetect` 已证实有人声）。

## 使用

在 PowerShell 中进入工作区：

```powershell
cd "E:\FDE前言\deepseek_项目开发\default-workspace"

.\hyperframes.cmd --version
.\hyperframes.cmd doctor

# 新建项目
.\hyperframes.cmd init my-video --example blank --non-interactive --skip-skills

# 渲染已有项目
cd hyperframes-demo
..\hyperframes.cmd check
..\hyperframes.cmd render --output renders/demo.mp4

# 打开实时预览（会打开浏览器）
..\hyperframes.cmd preview --background
..\hyperframes.cmd preview --status
..\hyperframes.cmd preview --stop
```

注意：渲染输出参数是 `--output`（简写 `-o`），不是 `--out`。

示例项目已改为调用本地启动器，所以以下命令也可用：

```powershell
cd hyperframes-demo
npm run check
npm run render
```

### 启动器做了什么

`hyperframes.cmd` 会自动：

- 使用本地 Node 22.24、FFmpeg/FFprobe 和系统 Chrome；
- 把缓存和临时目录放到 `hyperframes/.cache/`、`hyperframes/.tmp/`；
- 关闭遥测（`HYPERFRAMES_NO_TELEMETRY=1`）；
- 在当前 DeepSeek Harness 会话中自动设置 `HYPERFRAMES_CHROME_SANDBOX=0`（否则 Chrome 在本环境中会以 0x80000003 退出）。

启动器没有修改系统 PATH，也没有替换系统 Node。

## 在 Trae 中使用

Trae 和 DSH 是两个独立的 AI 客户端。HyperFrames 安装在本机工作区，不在 Trae 的“内部配置”里；Trae 不会自动知道我们这个对话。

1. 在 Trae CN 里选择 **文件 → 打开文件夹**，打开 `E:\FDE前言\deepseek_项目开发\default-workspace\hyperframes-demo`。
2. 打开 Trae 的 AI 对话框。Trae 默认会把项目的 `AGENTS.md` 加入上下文；本项目还在 `.trae\rules\00-local-hyperframes.md` 写了本机规则。若设置被改过，请在 Trae 设置中确认 “Include AGENTS.md in context” 处于开启状态。
3. 直接用中文提需求即可。示例提示词：

> 按当前项目的 AGENTS.md 工作。所有 HyperFrames 命令用 `..\hyperframes.cmd`，不要用 npx。先读 index.html，把标题改成“HyperFrames 测试”并加一个淡入动画，然后运行 check，最后渲染到 `renders\trae-test.mp4`。

如果 Trae 打开的是别的文件夹，命令改用绝对路径：

```text
E:\FDE前言\deepseek_项目开发\default-workspace\hyperframes.cmd
```

Trae 的终端是普通 Windows 进程，不受 DSH 沙箱限制；如果它也遇到 Chrome 退出码 `0x80000003`，在终端先执行 `$env:HYPERFRAMES_CHROME_SANDBOX='0'`。

> HyperFrames 配套 skills（`hyperframes`、`hyperframes-cli`、`media-use`）已于 2026-12-24 晚安装到 Trae 全局技能目录 `%USERPROFILE%\.trae-cn\skills`。**新开一个 Trae 对话**后可用 `/hyperframes` 等技能；若当前会话仍不可见，直接阅读 `..\hyperframes\node_modules\hyperframes\dist\skills\hyperframes\SKILL.md`。`hyperframes-registry`、`reverse-any-video`、`style-sampling` 未随本 npm 包内置，需要时再运行 `.\hyperframes.cmd skills update`。

## 沙箱与权限说明

- 当前 DSH 的 workspace-write 沙箱禁止 Node 通过管道启动子进程，HyperFrames 启动 Chrome/FFmpeg 时会报 `spawn EPERM`。这不是安装失败；在普通 PowerShell 窗口运行即可，或在 DSH 中批准一次 `danger-full-access` 后再渲染。
- 渲染时 Chrome 自带的沙箱在当前环境无法初始化（退出码 0x80000003）。启动器在 DSH 会话内会自动关闭 Chrome 沙箱；在普通终端中默认不关闭。如果普通终端也遇到该退出码，可手动设置：

```powershell
$env:HYPERFRAMES_CHROME_SANDBOX = '0'
```

- `doctor` 中的 `whisper-cpp`、Kokoro TTS、MusicGen、Docker 都是可选项，未安装，不影响本地 MP4 渲染。
- 在某些环境下首次渲染可能看到 `gpu-choice.json` 无法保存的警告（`C:\Users\Administrator\.hyperframes` 不可写）；这是非阻塞提示，只影响下次重新探测 GPU。普通终端中会自动保存。
- 示例项目是用 `--skip-skills` 初始化的；配套 skills 是 2026-12-24 晚从 npm 包内置目录复制到 Trae 的（见上），没有改动示例项目。

## 验证记录

使用 `hyperframes-demo` 的 blank 模板做了一次实际渲染：

```powershell
cd hyperframes-demo
..\hyperframes.cmd render --start 0 --end 2 --quality draft --workers 1 --output renders/install-test.mp4
```

结果：60 帧全部捕获并编码成功，输出 2.0 秒 MP4（10.3 KB）。渲染过程中 Chrome 以 `HYPERFRAMES_CHROME_SANDBOX=0` 启动，FFmpeg 编码正常。

### 2026-12-24 晚会话复核

- 在 DSH 的 workspace-write 沙箱内运行 `check` 时，Node 启动 Chrome 报 `spawn EPERM`（这是 DSH 沙箱限制，不是安装问题）。脱离该沙箱后实际渲染成功：`renders/verify-config-20261224.mp4`，1.0 秒、1920x1080、30fps、H.264、62.1 KB，耗时 52.5 秒（其中 setup/capture 占大部分）。
- TTS 再次实测成功：`out/verify-config.wav`（145,964 字节，30 字，`qwen-audio-3.1-tts-plus` / `longanlingxin_v3.1`）。
- 百炼文本模型 `deepseek-v4.1-flash-1214` 经 OpenAI 兼容接口调用成功；`qwen-plus`、`qwen4-35b-a3b`、`glm-5.4`、`qwen3-coder-flash-2025-07-28` 对该 Key 返回 403。
- 已把 npm 包内置的 `hyperframes`、`hyperframes-cli`、`media-use` 三个 skill 安装到 `%USERPROFILE%\.trae-cn\skills`。
- 本机未安装 `gh`、`claude`、`codex`、`opencode`、`pi`；Git 已安装，GitHub/git 身份尚未配置。

## 让 `hyperframes` 命令全局可用（可选）

把下面的目录加入用户环境变量 `Path`：

```text
E:\FDE前言\deepseek_项目开发\default-workspace
```

之后在任意 PowerShell 中可直接运行 `hyperframes --version`、`hyperframes init ...` 等。系统级 PATH 修改需要你自己在“环境变量”窗口中完成；当前沙箱禁止写入注册表。

若希望完全使用官方全局方式，可把系统 Node 升级到 22.19+、安装 FFmpeg 到 PATH，然后执行 `npx hyperframes@0.10.68`。

## 目录说明

- [hyperframes.cmd](hyperframes.cmd) — 启动器
- [hyperframes/](hyperframes/) — 安装目录（含 `node_modules`、本地 Node、FFmpeg）
- [hyperframes-demo/](hyperframes-demo/) — 示例项目
- [hyperframes-demo/renders/install-test.mp4](hyperframes-demo/renders/install-test.mp4) — 实测输出
- `hyperframes/.npm-cache/` 已清理；安装时使用的临时文件已删除

## 参考

- 官方仓库：<https://github.com/heygen-com/hyperframes>
- 快速开始：<https://hyperframes.heygen.com/quickstart>
- 文档索引：<https://hyperframes.heygen.com/llms.txt>
