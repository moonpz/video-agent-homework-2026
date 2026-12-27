# 验收报告 · 02-skill-acceptance（独立验收 `skills/video-production/SKILL.md`）

- 验收日期：2026-12-27（本机时间，Asia/Shanghai）
- 执行方式：全新上下文执行者，**仅依据** `skills/video-production/SKILL.md` 与本次新输入独立完成；未读取、未复用 `video-projects/01-skill-demo`、`storyboards/01-skill-demo.*` 的任何内容；未修改 `skills/video-production/SKILL.md`、`hyperframes/` 安装目录与 01 项目。
- HyperFrames CLI：`0.10.68`（`.\hyperframes.cmd`）；FFmpeg/ffprobe：`hyperframes/tools/ffmpeg/bin/`；系统 Node 22.17。

## 1. 输入

```json
{"id":"02-skill-acceptance","type":"小故事","mode":"material","topic":"最后一班地铁","material":"一个总加班的女孩，每天赶最后一班地铁。某个雨夜，空车厢里只剩她一个人。到站前，广播突然念出她的名字。她回头，座位上只有一只被人落下的纸袋，里面是一张手写便签：\"别总赶最后一班，偶尔也等等自己。\"她愣了几秒，把便签收进口袋，在下一站提前下了车，走进雨里。","targetDuration":32,"audience":"城市通勤的年轻人","voice":"xunanchuan_v3.1","style":"夜晚、克制、温暖，抽象剪影图解，无素材视频"}
```

## 2. 产物清单（相对工作区根）

| 产物 | 路径 | 说明 |
| --- | --- | --- |
| 分镜 JSON | `storyboards/02-skill-acceptance.json` | 10,122 字节，schema 按 SKILL.md 第 5 节，7 镜，33.96s |
| 分镜 Markdown | `storyboards/02-skill-acceptance.storyboard.md` | 9,026 字节，人读版分镜 |
| 合成入口 | `video-projects/02-skill-acceptance/index.html` | 根 `#root` `data-composition-id="main"` `data-duration="33.96"`，7 个场景 host + 7 段根级 `<audio>`，`window.__timelines["main"]` |
| 场景文件 | `video-projects/02-skill-acceptance/compositions/s1.html` … `s7.html` | 每镜 `<template>` + `<style>`（`#root`）+ `#root[data-composition-id=sN]` + IIFE 脚本注册 `window.__timelines["sN"]` |
| 配音 | `video-projects/02-skill-acceptance/assets/audio/s1.wav` … `s7.wav` | `xunanchuan_v3.1`，语速 1.05，pcm_s16le / 24000Hz / 单声道 |
| GSAP | `video-projects/02-skill-acceptance/assets/vendor/gsap.min.js` | 72,927 字节，来自 `https://unpkg.com/gsap@3.15.0/dist/gsap.min.js` |
| 渲染工程产物 | `video-projects/02-skill-acceptance/renders/02-skill-acceptance.mp4`、`renders/render.log` | 4,789,263 字节 |
| 交付成片 | `deliverables/02-skill-acceptance.mp4` | 与渲染产物字节一致（4,789,263 字节） |
| check JSON | `deliverables/check-02.json` | 最终一轮 check 输出的原始 JSON |
| 抽帧 | `deliverables/frames/02-skill-acceptance-01.jpg` … `-05.jpg` | 0% / 25% / 50% / 75% / 100% |
| 本报告 | `deliverables/acceptance-report.md` | 仅记录真实运行结果 |

## 3. 最终分镜摘要

- 类型：小故事；画幅 16:9（1920×1080 @ 30fps）；受众：城市通勤的年轻人；音色 `xunanchuan_v3.1`（`qwen-audio-3.1-tts-plus`，语速 1.05）。
- 主题取 SKILL.md rules 中「小故事」配色：ground `#101a26` / ink `#f3ead9` / accent `#f2b05e` / support `#5b8fa8` / muted `#a9b7c6`；全片 HTML/CSS/SVG 自绘抽象剪影（地铁车窗、空座位、广播声波三联格、纸袋、便签、车门、雨幕），无素材视频、无在线字体/图片；中文仅 `@font-face local("Microsoft YaHei")`。
- 结构：场景（s1）→ 冲突/氛围（s2）→ 转折（s3 广播、s4 纸袋）→ 落点金句（s5 便签）→ 行动（s6）→ 落版定格（s7）。
- 时长公式：`duration = round2(0.25 + audioDur + max(0.18, 0.3))`；`audioStart = 0.25`，`audioEnd = round2(0.25 + audioDur)`；均由 TTS 实测时长排轴。
- 估算总时长（SKILL 规则 4）：`Σ(汉字数/4.3) + 0.45×7 = 125/4.3 + 3.15 = 32.22s`，目标 32s，偏差 +0.7%，落在目标 ±20% 且 15–40s 内。
- 总时长实测：**33.96s**（目标 32s，+6.1%，在 15–40s 内）。

| # | id | layout | start | duration | 音频窗口（局部） | wav 实测(s) | 旁白汉字 | 旁白 / 字幕分组（局部时间） | 屏幕文字 onScreenText |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | s1 | hook | 0.00 | 3.83 | 0.25–3.53 | 3.276 | 16 | 她总在加班，每天都要赶最后一班地铁。[0.25–1.27] 她总在加班 / [1.27–3.53] 每天都要赶最后一班地铁 | 总在加班 / 赶末班车 / 最后一班地铁 |
| 2 | s2 | quote | 3.83 | 4.44 | 0.25–4.14 | 3.886 | 17 | 某个雨夜，空荡荡的车厢里，只剩她一个人。[0.25–1.17] 某个雨夜 / [1.17–2.77] 空荡荡的车厢里 / [2.77–4.14] 只剩她一个人 | 雨夜空车厢 / 只剩她一人 / 某个雨夜 · 末班地铁 |
| 3 | s3 | steps | 8.27 | 4.59 | 0.25–4.29 | 4.038 | 16 | 到站前，广播突然响起，念出了她的名字。[0.25–1.01] 到站前 / [1.01–2.52] 广播突然响起 / [2.52–4.29] 念出了她的名字 | 广播里的名字 / 到站前 / 广播响起 / 念出她的名字 |
| 4 | s4 | list | 12.86 | 4.82 | 0.25–4.52 | 4.267 | 19 | 她回头一看，座位上只有一只被人落下的纸袋。[0.25–1.37] 她回头一看 / [1.37–4.52] 座位上只有一只被人落下的纸袋 | 她回头一看 / 座位上 / 一只纸袋 / 被人落下 |
| 5 | s5 | quote | 17.68 | 6.72 | 0.25–6.42 | 6.171 | 24 | 纸袋里有一张手写便签：别总赶最后一班，偶尔也等等自己。[0.25–2.82] 纸袋里有一张手写便签 / [2.82–4.62] 别总赶最后一班 / [4.62–6.42] 偶尔也等等自己 | 别总赶最后一班 / 偶尔也等等自己 / 手写便签 |
| 6 | s6 | list | 24.40 | 5.96 | 0.25–5.66 | 5.410 | 21 | 她愣了几秒，把便签收进口袋，在下一站提前下了车。[0.25–1.54] 她愣了几秒 / [1.54–3.34] 把便签收进口袋 / [3.34–5.66] 在下一站提前下了车 | 那一刻 / 愣了几秒 / 把便签收进口袋 / 下一站提前下车 |
| 7 | s7 | end | 30.36 | 3.60 | 0.25–3.30 | 3.048 | 12 | 她走进雨里，偶尔也等等自己。[0.25–1.52] 她走进雨里 / [1.52–3.30] 偶尔也等等自己 | 她走进雨里 / 偶尔也等等自己 / 末班地铁 / 雨夜 |

- 每镜时长 3.60–6.72s（均在 2.2–10s）；旁白 12–24 个汉字（均在 8–45）；layout 均在 8 个内置版式内；onScreenText 每镜 ≤4 条、每条 ≤14 字；字幕按标点（，。：；？！）切分、每镜 2–3 组（≤4）、每组 ≤18 字，首组起于 audioStart、末组止于 audioEnd，组时长按字数占比分配，均落在 `[audioStart−0.05, audioEnd+0.35]` 内（由生成脚本逐条断言，失败即非零退出）。
- 根时间轴：`data-duration="33.96"`；7 段 `<audio>` 为 `data-start = shot.start + 0.25`（0.25 / 4.08 / 8.52 / 13.11 / 17.93 / 24.65 / 30.61），`data-duration` 为实测音频时长（3.276 / 3.886 / 4.038 / 4.267 / 6.171 / 5.410 / 3.048）；最末音效/旁白结束于 30.61+3.048 = 33.658s，未越界。
- 无音效/BGM（本验收未提供 SFX 素材）；无 `material` 镜。

## 4. 执行记录（命令、退出码、耗时/时间戳）

本机时间戳来自文件写入时间与命令日志（2026-12-27）。

| 步骤 | 命令（工作区根，PowerShell 5） | 结果 / 退出码 | 耗时或时间戳 |
| --- | --- | --- | --- |
| 1 | `curl.exe -sS -L -o video-projects\02-skill-acceptance\assets\vendor\gsap.min.js "https://unpkg.com/gsap@3.15.0/dist/gsap.min.js"` | exit 0，72,927 字节，头部注释含 `gsap 3.15.0` | 落盘 17:21:36 |
| 2 | 逐镜 TTS：`node qwen-tts.mjs "<旁白>" --out video-projects\02-skill-acceptance\assets\audio\s<N>.wav --voice xunanchuan_v3.1 --speed 1.05`（N=1..7，共 7 次，未重试） | 7 次全部 exit 0，生成 s1..s7.wav（约 146–157KB/个） | wav 落盘 17:22:28–17:22:52（7 次连续执行，未单独计时） |
| 3 | `hyperframes\tools\ffmpeg\bin\ffprobe.exe -v error -show_entries format=duration -of csv=p=0 ...\s<N>.wav` | exit 0；`pcm_s16le / 24000Hz / mono`；时长 3.276208 / 3.885708 / 4.038083 / 4.266667 / 6.171417 / 5.409542 / 3.047625 s（合计 30.095s） | 约 2s |
| 4 | `node out\build-storyboard-02.cjs`（读取 wav 实测时长 → 计算时间轴/字幕 → 按 SKILL 规则断言 → 写 JSON+MD） | exit 0：`OK totalDuration=33.96 estimate=32.22` | 落盘 17:28:08 |
| 5 | 编写 `index.html`、`compositions/s1..s7.html`（手写 HTML/CSS/SVG + GSAP 时间轴） | 完成 | 17:28–17:36 |
| 6 | `.\hyperframes.cmd check --dir video-projects\02-skill-acceptance --json > out\check-02-run1.json` | **exit 1**（1 error：lint `gsap_infinite_repeat`×7；layout warning `container_overflow`×1） | 落盘 17:38:10 |
| 7 | 同上 `--json > out\check-02-run2.json` | exit 0，0 error；lint warning `gsap_infinite_repeat`×7 降为 warning | 落盘 17:40:40 |
| 8 | 同上 `--json --no-cache > out\check-02-run3.json` | exit 0，0 error；lint warning 变为 `gsap_tween_exceeds_duration`×8 | 落盘 17:42:40 |
| 9 | 同上 `--json --no-cache > out\check-02-run4.json`，随后去 BOM 存为 `deliverables/check-02.json` | **exit 0，ok=true，0 error**；仅剩允许类 warning | 落盘 17:44:04 / 17:45:32 |
| 10 | `Push-Location video-projects\02-skill-acceptance; ..\..\hyperframes.cmd render --workers 4 --no-browser-gpu --output renders\02-skill-acceptance.mp4`（日志 `renders/render.log`） | **exit 0**；`Render complete`；`4.6 MB · 34.0s video · rendered in 15m 53.1s` | 启动 17:45:40；期间提示 `Waiting for another render to finish (pid 16436, project ...\video-agent\jobs\03...)`，实际采样约 17:52 开始；成片落盘 18:08:06（墙钟约 22m26s） |
| 11 | `Copy-Item renders\02-skill-acceptance.mp4 deliverables\02-skill-acceptance.mp4` | exit 0，4,789,263 字节 | 18:14 后 |
| 12 | `ffprobe -v error -show_entries format=...:stream=... -of json deliverables\02-skill-acceptance.mp4` | exit 0（输出见第 6 节） | — |
| 13 | 抽帧：`ffmpeg -hide_banner -loglevel error -y -ss <t> -i deliverables\02-skill-acceptance.mp4 -frames:v 1 -q:v 2 deliverables\frames\02-skill-acceptance-0<N>.jpg`（t = 0 / 8.49 / 16.98 / 25.47 / 33.93） | 5 张均生成，exit 0 | — |
| 14 | `ffmpeg -hide_banner -nostats -i deliverables\02-skill-acceptance.mp4 -vf "blackdetect=d=0.1:pix_th=0.10" -an -f null -`（存 `out/blackdetect-02.txt`） | exit 0，`black_start` 行数 = **0** | 约 0.4s |
| 15 | `ffmpeg -hide_banner -nostats -i deliverables\02-skill-acceptance.mp4 -vn -af volumedetect -f null -` | exit 0，见第 7 节 | — |
| 16 | 对 5 张抽帧执行 `ffmpeg -i <jpg> -vf "signalstats,metadata=print:file=-" -f null -` | exit 0，见第 7 节 | — |

备注：check 各轮执行时设置了 `$env:HYPERFRAMES_CHROME_SANDBOX='0'`（遵循 AGENTS.md 的 Chrome 问题规避项）；未在 check 期间做评审快照（`snapshot --review` 为“如需”项，本次以 check 版面报告 + 程序化取帧证据替代）。渲染日志显示软件 GPU 下 Chrome 无 WebGL 上下文，自动以单 worker 逐帧捕获（capture 15m11.3s、audio 2m3.7s、compile 4.4s、encode 0.3s、assemble 1.2s）。

## 5. check 最终结果（`deliverables/check-02.json`，HyperFrames 0.10.68）

- 总结：`ok = true`，**0 error**；lint 扫描 8 个文件；浏览器侧各 pass：runtime ok、layout ok、contrast ok、craft ok、audio ok（`audio.findings = []`）。
- 警告/提示构成（逐项）：
  - `lint.warning.font_face_local_only × 8` —— SKILL.md 明确允许的 warning（中文仅用本机 Microsoft YaHei，离线渲染不依赖远程字体）。
  - `runtime.warning.clip_media_fit × 1` —— 消息为 7 个根级 `<audio>`（vo-s1..vo-s7）在 check 内“failed to load”；SKILL.md 第 11/15 节明确列为「根级音频 `clip_media_fit` 误报」允许项。实际渲染日志 `audio 2m3.7s` 且成片 `volumedetect` 有声（见第 6、7 节），证明音频已正确入片。
  - `layout.info.container_overflow × 7` —— 均为 info 级：雨线组 `g.sN-rain-g`（s1/s2/s4/s5/s6/s7）与旋转的便签组 `g.s5-note` 的瞬时包围盒略超出各自 `svg` 视口（视觉上由 SVG 视口裁剪，属设计内的出入场位移），不影响版面结论。
- layout 采样：`samples = [1.887, 5.66, 9.433, 13.207, 16.98, 20.753, 24.527, 28.3, 32.073, 33.927]`（全片 9 个中点 + 末帧 33.927），`duration = 33.96`；0 error / 0 warning / 7 info（无 text_overflow、无越界、无文字重叠、无对比度不足）。
- contrast：`checked = 20, passed = 20`（5 个采样时刻 × 5 网格点），全部通过 WCAG AA。
- craft：`samples = 272`，0 finding（无 `line_unread` / `text_below_floor` / `first_frame_empty` / `dead_stretch` / `film_silent` 等告警；字幕容器使用框架约定的 `caption-layer` 类，字幕文字按框架规则豁免于 craft 行可读时长统计）。
- motion：`enabled = false, samples = 0`（本版本 check 未启用动态采样 pass，故“无黑帧/有运动”改用黑帧检测、抽帧亮度和渲染日志作程序化证据）。
- 最终 check 命令原始退出码：0。

## 6. render 结果与 ffprobe 输出

渲染命令输出（`renders/render.log` 末尾）：

```
@hf-progress {"code":"assemble","done":33.96,"total":33.96,"pct":99}
  ████████████████████████  100%  Render complete

◇  ...\video-projects\02-skill-acceptance\renders\02-skill-acceptance.mp4
   4.6 MB · 34.0s video · rendered in 15m 53.1s
   screenshot capture · software gpu · compile 4.4s · extract 0.0s · audio 2m 3.7s · probe 0.2s · setup 0.2s · capture 15m 11.3s · encode 0.3s · assemble 1.2s
@hf-result {"version":1,"operation":"render","reference_background":{"kind":"solid","rgb":[16,26,38]}}
```

`ffprobe -v error -show_entries format=format_name,duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt,sample_rate,channels,bit_rate,nb_frames,duration -of json deliverables/02-skill-acceptance.mp4` 实测输出：

```json
{
    "streams": [
        {
            "index": 0,
            "codec_name": "h264",
            "codec_type": "video",
            "width": 1920,
            "height": 1080,
            "pix_fmt": "yuv420p",
            "r_frame_rate": "30/1",
            "avg_frame_rate": "30/1",
            "duration": "33.966667",
            "bit_rate": "957567",
            "nb_frames": "1019"
        },
        {
            "index": 1,
            "codec_name": "aac",
            "codec_type": "audio",
            "sample_rate": "48000",
            "channels": 2,
            "r_frame_rate": "0/0",
            "avg_frame_rate": "0/0",
            "duration": "33.966667",
            "bit_rate": "162958",
            "nb_frames": "1594"
        }
    ],
    "format": {
        "format_name": "mov,mp4,m4a,3gp,3g2,mj2",
        "duration": "33.966667",
        "size": "4789263",
        "bit_rate": "1127991"
    }
}
```

关键值：1920×1080（16:9）· 30/1 fps · 33.967s（1019 帧）· 视频 h264 yuv420p 957.6 kbps · 音频 AAC 48kHz 立体声 163.0 kbps · 文件 4,789,263 字节。视频时长 33.967s 与根 `data-duration="33.96"` 一致（1019 帧）。

## 7. 抽帧、黑帧、响度与亮度检查（程序化证据）

抽帧（`deliverables/frames/`，全分辨率 JPEG，q=2）：

| 比例 | 时间点 | 文件 | 字节数 | signalstats YMIN / YAVG / YMAX（0–255） |
| --- | --- | --- | --- | --- |
| 0% | 0.00s | `02-skill-acceptance-01.jpg` | 44,534 | 15 / 27.65 / 163 |
| 25% | 8.49s | `02-skill-acceptance-02.jpg` | 31,919 | 11 / 25.99 / 212 |
| 50% | 16.98s | `02-skill-acceptance-03.jpg` | 101,131 | 0 / 33.14 / 255 |
| 75% | 25.47s | `02-skill-acceptance-04.jpg` | 76,404 | 0 / 29.74 / 255 |
| 100% | 33.93s | `02-skill-acceptance-05.jpg` | 88,937 | 9 / 33.33 / 245 |

- 五帧平均亮度 26–33/255（深蓝夜色主题的克制基调），最大亮度 163–255，首帧（0%）即有画面内容（YAVG 27.65、YMAX 163），与 check 的 `first_frame_empty` 未告警一致；无全黑或近黑抽帧。
- `blackdetect=d=0.1:pix_th=0.10`：`black_start` 匹配行数 **0**（全片 1019 帧解码完成，`time=00:00:33.96`），无 ≥0.1s 的黑段。
- `volumedetect`（音频流）：`n_samples: 3260800`、`mean_volume: -22.9 dB`、`max_volume: -1.8 dB`（另有滤镜链首段的 `n_samples: 0` 为 `-vn` 下的空视频帧记录）——有声、无削波（峰值 −1.8 dBFS）。
- 旁白 wav 实测（ffprobe）：`pcm_s16le, 24000Hz, mono`，时长 3.276208 / 3.885708 / 4.038083 / 4.266667 / 6.171417 / 5.409542 / 3.047625s，合计 30.095s；按 `data-start` 依次落在 0.25–3.526 / 4.08–7.966 / 8.52–12.558 / 13.11–17.377 / 17.93–24.101 / 24.65–30.060 / 30.61–33.658s。

## 8. 修复记录（均为 check 驱动，共 3 轮）

1. **run1 → run2（exit 1 → 0）**
   - 原因：7 个场景根 `#root` 只带 `data-width/data-height`，未声明有限 `data-duration`，lint 对 `repeat: -1` 报 `gsap_infinite_repeat` error ×7；另 s7 光晕圆 `circle(cx=400,cy=152,r=128)` 超出其 800×260 SVG 视口 20px，layout 报 `container_overflow` warning ×1。
   - 修复：为 s1..s7 场景根补 `data-duration`（3.83 / 4.44 / 4.59 / 4.82 / 6.72 / 5.96 / 3.6）；s7 光晕改为 `circle(cx=400,cy=140,r=114)`。run2 为 0 error，但 `gsap_infinite_repeat` 降为 warning ×7。
2. **run2 → run3**
   - 原因：为满足 SKILL「warning 仅允许 font_face_local_only 与根级音频 clip_media_fit」，把雨线/声波/引号浮动的 `repeat: -1` 改为有限次数。
   - 结果：出现新 warning `gsap_tween_exceeds_duration` ×8（有限循环总时长超出该镜时长）。
3. **run3 → run4（最终）**
   - 修复：按各镜时长重调微动循环参数，使循环总时长 ≤ 镜头时长且覆盖主体时段：s1 1.9s×2=3.8、s2 2.2s×2=4.4、s3 声波 1.5s×3=4.5、s4 2.4s×2=4.8、s5 雨线 2.2s×3=6.6 与引号 2.2s×3=6.6、s6 1.98s×3=5.94、s7 1.78s×2=3.56。
   - 结果：run4 `ok=true`，0 error，warning 仅剩允许项 `font_face_local_only × 8` 与根级音频 `clip_media_fit × 1`（+ info 级 `container_overflow × 7`）。之后未再改动工程文件，渲染即基于 run4 最终版本。
   - 未发生：TTS 重试、分镜重排、渲染重跑。

## 9. 关于“目视检查”的如实说明

- 当前模型**无法读图/看图**，因此本验收**没有做任何目视检查**，也不对画面构图、字体渲染效果、字幕观感作主观断言。
- 替代证据（均为程序化、可复核）：
  1. `check` 的版面/对比度/手工艺/运行时 pass 报告（0 error；layout 0 warning、contrast 20/20、craft 272 采样 0 finding）；
  2. 分镜与工程文件的结构化规则断言（`out/build-storyboard-02.cjs` 对时长、字数、版式、字幕窗口逐条校验）；
  3. 成片 `ffprobe` 元数据、`blackdetect`（无黑段）、`volumedetect`（有声、无削波）、五帧 `signalstats` 亮度（首帧有内容、无黑帧）；
  4. 已抽取的 5 张全分辨率 JPEG 留在 `deliverables/frames/`，供人工目视复核。

## 10. 结论

- 以 SKILL.md 为唯一规范来源，本次独立验收**通过**：
  - 分镜符合 schema 与硬性规则（7 镜、小故事结构、每镜 2.2–10s、旁白 12–24 字、屏幕文字 ≤4 条且 ≤14 字、字幕按标点分组且与 TTS 实测对齐、估算 32.22s 落在目标 32s ±20% 内、总时长 33.96s ∈ 15–40s）。
  - 工程严格遵循 HTML/CSS/GSAP 协议（无 `!DOCTYPE`、无远程字体/图片、GSAP 3.15.0 本地化、场景 IIFE 注册 `window.__timelines`、仅用 `fromTo`、不 tween `.clip`、根 `#root` data 属性与 host `data-composition-id` 对应、根音频末段 33.658s 不越界）。
  - `check` 退出码 0、0 error、warning 仅 SKILL 允许的两类；`render` 退出码 0，产出 1920×1080 / 30fps / 33.967s / h264+aac 成片（4,789,263 字节）；`blackdetect` 无黑段、`volumedetect` 有声无削波、五帧抽样首帧即有内容。
  - 遗留限制：check 的 `motion` pass 未启用、根级音频 `clip_media_fit` 为已知误报、无目视复核；以上均在第 5、9 节如实披露。
