# 交付报告 · 01-skill-demo

> 选题：《用灭霸做灭霸视频》——AI 是怎么把一段文字变成视频的（知识科普，用户提供脚本与灵光 AI 素材）
> 成片：`deliverables/01-skill-demo.mp4`（7,512,597 字节 · 39.57s）
> 分镜：`storyboards/01-skill-demo.storyboard.md` + `storyboards/01-skill-demo.json`
> HyperFrames 项目：`video-projects/01-skill-demo/`（新建，未改 `hyperframes-demo/`）

## 1. 输入与分镜

- 输入：用户提供的 `用灭霸做灭霸视频-分镜脚本.docx`（29 镜 / 3 分 46 秒）压缩为 7 镜 39.54s 短版；素材为 `视频素材/` 中灵光 AI 生成的 8 秒片段（`e028d6d0…mp4`，转码为 `clip-a.mp4`）与三镜拼接成片前 4.9s（`5a6c2253…mp4` → `clip-b.mp4`）。
- 7 个镜头：`s1` 钩子 3.70s → `s2` 素材原声 8.04s → `s3` 三步流程 4.80s → `s4` 8 秒铁律 4.45s → `s5` 三段提示词要点 8.45s → `s6` 成片节选原声 4.90s → `s7` 公式 + 「下课」印章收尾 5.20s，总时长 **39.54s**。
- 旁白 5 段（s2/s6 保留素材原声、无旁白），其余文字与图形全部 HTML/CSS/SVG 自绘；中文字体 `@font-face local("Microsoft YaHei")`，不联网；未用 BGM，仅 media-use 内置 Pixabay 音效（whoosh×5、pop×1、impact×1），`assets/sfx/CREDITS.md` 随项目保留。
- 迭代自评（信息节奏 / 文本可读性 / 视觉一致性 / 音画同步，改前→改后）见 `storyboards/01-skill-demo.storyboard.md` 末节。

## 2. TTS 合成（逐镜头）

命令模板（工作区根目录执行，密钥只从 `.env` 读取）：

```powershell
node qwen-tts.mjs "最近刷手机，首页怎么全是灭霸？" --out video-projects/01-skill-demo/assets/audio/s1.wav --voice longanlingxin_v3.1 --speed 1.05
```

| 镜头 | 模型 / 音色 | speed | 文本 | 实测时长（ffprobe） | 文件字节 |
| --- | --- | --- | --- | --- | --- |
| s1 | qwen-audio-3.1-tts-plus / longanlingxin_v3.1 | 1.05 | 最近刷手机，首页怎么全是灭霸？ | 3.276s | 157,302 |
| s3 | 同上 | 1.05 | 其实就三步：写提示词，生成八秒，再拼起来。 | 4.267s | 204,844 |
| s4 | 同上 | 1.05 | 铁律：八秒里，只放一个镜头、一句台词。 | 4.038s | 193,872 |
| s5 | 同上 | 1.12 | 三段提示词，三个关键词：人物台词写清楚，承接上一幕加动作，情绪写进括号里。 | 8.143s | 390,902 |
| s7 | 同上 | 1.05 | 三段八秒，拼成二十四秒。下课！ | 3.810s | 182,902 |

时间轴按实测时长排：镜头时长 = 0.25s 留白 + 音频时长 + 0.3s 尾（末镜 2.2s 收尾）；字幕按标点分组、按字数比例落在 `[audioStart, audioEnd]` 内，切换时先隐后显，无叠字。

## 3. HyperFrames 校验（check）

- 首次 `.\hyperframes.cmd check`：**1 个 Layout error** —— `s4` 中 `#s4-stamp`（红章「被切掉」）与 `.s4-bubble`（气泡「第二句台词」）文字重叠；另有 `s1` 装饰色块溢出告警、`s3` SVG 角标字号偏小（22 → 32）与 `s6` 素材裁长 5.2s 大于资源可用 4.9s。
- 修复：`s4` 气泡移到进度条下方独立一行，容器 `.s4-bubble-wrap` 标注 `data-layout-allow-overlap`；`s1` 色块标注 `data-layout-allow-overflow`；`s3` SVG 文字调大；重排时间轴后 `clip-b` 裁到 4.9s。
- 最终 `check`（退出码 0，报告副本 `deliverables/check-01.json`，`ok: true`）：

| 分节 | ok | error | warning |
| --- | --- | --- | --- |
| lint | true | 0 | 7（全部 `font_face_local_only`：本机字体，预期） |
| runtime | true | 0 | 1（`clip_media_fit`：根级 `<audio>` 探针误报，见 §6） |
| layout | true | 0 | 0 |
| motion | true | 0 | 0 |
| contrast | true | 0 | 0 |
| craft | true | 0 | 1（`line_unread`：短暂镜头停留阈值提示） |
| audio | true | 0 | 0 |

- 关键帧预览：`.\hyperframes.cmd snapshot --review --no-browser-gpu` 输出到 `video-projects/01-skill-demo/.hyperframes/review-01/`（13 张 beat PNG + `elements.json` 元素盒模型，共 45 个文件）；用于核对每个元素在 1920×1080 内的包围盒（无越界、无文本盒相交）。

## 4. 渲染

```powershell
Push-Location video-projects\01-skill-demo
..\..\hyperframes.cmd render --workers 4 --no-browser-gpu --output renders\01-skill-demo.mp4
```

- 退出码 **0**；输出：`7.2 MB · 39.6s video · rendered in 7m 16.8s`（software gpu；setup 0.2s / compile 5.4s / capture 5m 12.6s / extract 17.5s / audio 17.0s / encode 1.1s / assemble 3.1s）。
- 参数决策：本机无系统 Chrome，`hyperframes.cmd` 自动探测到本机 Chromium；硬件 GPU 实测过慢（3.7s 片段约 4m55s），改用 `--no-browser-gpu --workers 4` 提速约 5 倍；`--workers 8` 实测无提升。
- 渲染后清理了 3 个速度测试片段（`renders/test-*.mp4`），成片复制到 `deliverables/01-skill-demo.mp4`。

## 5. 成片验证

**ffprobe**（`hyperframes\tools\ffmpeg\bin\ffprobe.exe -v error -print_format json -show_format -show_streams deliverables\01-skill-demo.mp4`）：

| 项 | 结果 |
| --- | --- |
| 容器 / 时长 | mov,mp4 / **39.5667s**（时间轴 39.54s，差 0.027s：1187 帧按 30fps 取整） |
| 视频流 | **h264**，**1920×1080**，**30/1 fps**，`yuv420p`，1187 帧 |
| 音频流 | **aac**，48000 Hz，双声道 |
| 大小 | 7,512,597 字节 |

**黑帧检测**：`ffmpeg -i deliverables\01-skill-demo.mp4 -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null -` → 无任何 `black_start` 段落（0 黑帧）。

**响度检测**：`ffmpeg -i deliverables\01-skill-demo.mp4 -vn -af volumedetect -f null -` → `mean_volume: -22.8 dB`、`max_volume: -3.6 dB`，确认旁白、素材原声与音效混音存在且未削波。

**抽帧**（0% / 25% / 50% / 75% / 100%，对应帧号 0 / 296 / 593 / 889 / 1186）：

| 文件 | 对应时间 | 字节 |
| --- | --- | --- |
| `deliverables/frames/01-skill-demo-01.jpg` | 0.00s（s1 钩子） | 96,900 |
| `deliverables/frames/01-skill-demo-02.jpg` | 9.87s（s2 素材镜） | 175,691 |
| `deliverables/frames/01-skill-demo-03.jpg` | 19.77s（s4 铁律） | 156,473 |
| `deliverables/frames/01-skill-demo-04.jpg` | 29.63s（s6 成片节选） | 113,691 |
| `deliverables/frames/01-skill-demo-05.jpg` | 39.53s（s7 结束定格） | 152,078 |

抽帧命令：`ffmpeg -y -v error -i deliverables\01-skill-demo.mp4 -vf "select='eq(n\,0)+eq(n\,296)+eq(n\,593)+eq(n\,889)+eq(n\,1186)'" -fps_mode passthrough -q:v 2 deliverables\frames\01-skill-demo-%02d.jpg`（退出码 0）。五帧体积 97–176KB 且互不相同，非纯色/非黑帧。

> 说明：当前对话模型无法读取图片（Read/browser 子代理均返回 `Current model cannot read image`），因此**画面内容未目视确认**，抽帧已留存供人工复核；画面质量由 `check` 的 layout / contrast / motion / craft 静态检查、snapshot `elements.json` 盒模型与上述像素级检测（黑帧、响度、帧大小）共同佐证。

## 6. 已知告警与说明

- `runtime: clip_media_fit … failed to load`（1 条 warning）：对根级 `<audio>` 的探针误报；证据：渲染产物 `volumedetect` 为 mean −22.8 dB / max −3.6 dB，且 3.7s 测试片段（`test-s1.mp4`）实测 mean −23.7 dB / max −8.2 dB，人声确实在成片中。
- `lint: font_face_local_only`（7 条）：按要求仅使用本机 Microsoft YaHei，不使用在线字体。
- `craft: line_unread`（1 条 warning）：个别短停留文字的提示性阈值，不影响可读性判定为 error。
- 全片未用 BGM，未引用未授权素材。

## 7. 交付清单

| 交付物 | 路径 |
| --- | --- |
| 成片 | `deliverables/01-skill-demo.mp4` |
| 抽帧 | `deliverables/frames/01-skill-demo-01..05.jpg` |
| check 报告 | `deliverables/check-01.json` |
| 分镜 | `storyboards/01-skill-demo.storyboard.md`、`storyboards/01-skill-demo.json` |
| 项目源码 | `video-projects/01-skill-demo/`（index.html、compositions/s1..s7.html、assets/audio、assets/video、assets/sfx、assets/vendor） |
