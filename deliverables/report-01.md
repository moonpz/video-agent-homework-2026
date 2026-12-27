# 交付报告 · 01-skill-demo（完整版 3:46）

> 选题：《用灭霸做灭霸视频》——从漫威霸主到「灭霸的霸爸爸是灭建国」玩梗爆火，再到用 AI 亲手做一条灭霸小剧场（知识科普）
> 成片：`deliverables/01-skill-demo.mp4`（42,021,839 B · 225.967s / 3:45.97 · 6779 帧 · 1920×1080 / 30fps / H.264 + AAC 48kHz 双声道；含科普向 BGM 与 71 处音效）
> 分镜：`storyboards/01-skill-demo.storyboard.md` + `storyboards/01-skill-demo.json`
> HyperFrames 项目：`video-projects/01-skill-demo/`（29 镜，工具脚本 `tools/*.cjs` 程序化生成；未改 `hyperframes-demo/`）
> 版本说明：本版按用户 2026-12-27 反馈**重做**，取代旧的 39.54s 短版；旧版工程、分镜、成片、报告、check 已备份到 `out/archive-01-short-40s/`（`out/` 被 `.gitignore` 忽略，不入库）。

## 1. 输入、重做原因与分镜

**用户脚本**：`用灭霸做灭霸视频-分镜脚本.docx`（29 镜，原案约 3 分 46 秒；5 个素材位：4 段 8 秒 + 1 段 24 秒成片；素材位播放时旁白静音、保留素材原声）。
**用户重命名后的素材**（`视频素材/` 目录下共 5 个文件，全部使用）：

| 用户素材（重命名后） | 实测规格 | 工程转码文件 | 对应素材位 | 全片使用镜头与时间段 | 播放方式 |
| --- | --- | --- | --- | --- | --- |
| `开头钩子.mp4` | 620×840 · 24fps · 8.043s · 313,994 B | `assets/video/hook-teacher.mp4` | 素材① 灭霸教棍版 | s05，25.54–33.58（8.04s） | 完整播放 · 保留原声 · 不叠旁白 |
| `圣诞素材1.mp4` | 620×840 · 24fps · 8.043s · 379,932 B | `assets/video/xmas1.mp4` | 素材② 第一镜 | s13，92.32–100.36（8.04s） | 完整播放 · 保留原声 · 不叠旁白 |
| `圣诞素材2.mp4` | 620×840 · 24fps · 8.043s · 676,509 B | `assets/video/xmas2.mp4` | 素材③ 第二镜 | s18，126.56–134.60（8.04s） | 完整播放 · 保留原声 · 不叠旁白 |
| `圣诞素材3.mp4` | 620×840 · 24fps · 8.043s · 395,968 B | `assets/video/xmas3.mp4` | 素材④ 第三镜 | s23，163.69–171.73（8.04s） | 完整播放 · 保留原声 · 不叠旁白 |
| `成片（剪辑后）.mp4` | 720×976 · 30fps · 24.776s · 2,078,751 B | `assets/video/final24.mp4` | 素材⑤ 成片 24 秒 | s27，187.82–212.60（24.78s） | 完整播放 · 保留原声 · 播放器 UI |

五段素材合计 4×8.043 + 24.776 = **56.94s**，全部从第 0 帧播放至最后一帧（转码为 H.264 + AAC 48kHz 双声道，时长不变）。

**旧短版（39.54s）的问题（用户反馈）**：
1. 开头钩子错：旧版直接从「怎么又是灭霸」进三步教学，没有先立起漫威里高高在上的灭霸，没有讲「灭霸的霸爸爸是灭建国」谐音梗带火，也没有呈现课堂/厨房/宿舍/父子各种小剧场刷屏的现象。
2. 科普被压扁：29 镜原案被压成 7 镜，梗科普与提示词要点几乎消失。
3. 素材残缺、位置不对：只用了 2 段素材，且 24.78s 成片被截成 4.9s 节选；另外 3 段素材完全没出现。

**本次完整版 29 镜 225.91s（3 分 46 秒）结构**：
- **钩子（s01–s05，25.54s）**：s01 漫威紫脸灭霸 + 无限手套六颗宝石随旁白逐颗点亮（「一个响指毁灭宇宙」）→ s02 黑板语文课「你爸叫灭建国」+ 巨字「灭霸的霸爸爸是灭建国」+「全网爆火」红章 → s03 课堂/厨房/宿舍/父子四卡小剧场「刷都刷不完」→ s04 手机信息流桥接「看得我手痒，我也用 AI 做了一条」→ s05 素材① 灭霸教棍版完整 8.04s 原声。
- **梗科普（s06–s07，15.62s）**：s06 宇宙霸主 vs 中国式日常的反差「越严肃越离谱」→ s07 一本正经紫脸配最家常台词的冷幽默「这就是流量密码」。
- **手艺教学（s08–s26，138.62s）**：s08 三步走（写提示词 → 灵光 AI 生成 8 秒 → 剪映拼起来）+ s09 铁律（8 秒 = 1 个镜头 + 1 句台词，塞两句第二句被切掉）；随后三回合各 5 镜：
  - 第一回合 s10 提示词（灭霸沙发玩手机 + 台词）→ s11 划重点（人物场景 / 台词即字幕 / 暖调自然光影）→ s12 点发送 → s13 素材② 第一镜完整 8.04s 原声 → s14 点评「一句台词，一个人，够了」；
  - 第二回合 s15 提示词（承接上一幕 + 小浣熊钻出扑来）→ s16 划重点（接、动、氛围）→ s17 再点一次 → s18 素材③ 第二镜完整 8.04s 原声 → s19 点评「人物一动，梗就出来了」；
  - 第三回合 s20 提示词（扶额苦笑 + 亲一口反转）→ s21 划重点（情绪写出来 + 括号补「带着笑容」）→ s22 发送 → s23 素材④ 第三镜完整 8.04s 原声 → s24 点评「有反转，才有结尾」；
  - s25 剪映 mock（三段拖入对齐、BGM 音量 30%、自动字幕改错字、导出 1080P）→ s26 导出成功「24 秒，成了」。
- **成片与收束（s27–s29，38.09s）**：s27 素材⑤ 成片完整 24.78s 原声播放（极简播放器 UI + 三段刻度进度条 + 时间码 00:24）→ s28 五词公式（谁/在哪/干什么/说什么/什么情绪 → 生成 8 秒 × 3 段 = 24 秒）→ s29 举教棍「下课」彩蛋 3.2s。

**「有时间限制吗？」**：作业第 6 条建议「3 条视频，每条 20–40 秒」，所以旧版做成了 39.54s；`skills/video-production/SKILL.md` 里 15–40s 的 `RULES` 是 `video-agent` App 内的输入约束。本次按你的明确要求做完整长版 3 分 46 秒（与 docx 原案一致），不受旧短版时长限制；02、03 两条仍为 30 秒级短片。

## 2. TTS 合成（逐镜头，23 段）

命令模板（工作区根目录执行，密钥仅从 `.env` 读取，不打印）：

```powershell
node qwen-tts.mjs "你印象里的灭霸，是漫威里那个戴着无限手套、一个响指毁灭宇宙的霸主。" --out video-projects/01-skill-demo/assets/audio/s01.wav --model qwen-audio-3.1-tts-plus --voice longanlingxin_v3.1 --speed 1.08
```

实际由 `video-projects/01-skill-demo/tools/synth.cjs` 遍历 23 个有旁白的镜头逐镜调用 `qwen-tts.mjs` 合成，`ffprobe` 实测时长写入 `tools/audio-meta.json`：

| 镜头 | 旁白文本 | 实测时长（ffprobe） | 文件 | 字节 |
| --- | --- | --- | --- | --- |
| s01 | 你印象里的灭霸，是漫威里那个戴着无限手套、一个响指毁灭宇宙的霸主。 | 6.148s | assets/audio/s01.wav | 295,156 |
| s02 | 可谁能想到，这位高高在上的霸主，竟被一句谐音梗“灭霸的霸爸爸是灭建国”彻底带火。 | 7.852s | assets/audio/s02.wav | 376,932 |
| s03 | 课堂版、厨房版、宿舍版、父子版，各种灭霸小剧场一个比一个离谱，刷都刷不完。 | 6.667s | assets/audio/s03.wav | 320,044 |
| s04 | 看得我手痒，我也用 AI 做了一条。 | 2.667s | assets/audio/s04.wav | 128,044 |
| s06 | 为什么偏偏是灭霸？因为反差：宇宙级反派，被塞进课堂讲辈分梗，越严肃越离谱。 | 7.259s | assets/audio/s06.wav | 348,488 |
| s07 | 一本正经的紫脸，配最家常的台词，这种冷幽默谁都能接两句，这就是流量密码。 | 7.259s | assets/audio/s07.wav | 348,488 |
| s08 | 看懂梗，再说手艺：把提示词发给灵光 AI，它回你一段 8 秒视频；换个词再来一段；最后丢进剪映拼起来、配乐、加字幕。 | 10.593s | assets/audio/s08.wav | 508,488 |
| s09 | 记住一条铁律：8 秒里只放一个镜头、一句台词。塞两句，后面那句一定被切掉，等于白做。 | 7.778s | assets/audio/s09.wav | 373,378 |
| s10 | 第一段，我写的是：灭霸窝在沙发上玩手机，手机亮着圣诞壁纸；他一边划一边说：老妹在学校没人陪她过圣诞，给她发个小红包吧。 | 10.667s | assets/audio/s10.wav | 512,044 |
| s11 | 三个要点：人物和场景要写清楚；台词单独写一句，再补上“说的话就是字幕”；最后，写出暖调和自然光影。 | 8.889s | assets/audio/s11.wav | 426,710 |
| s12 | 行，点发送，等一两分钟。 | 2.444s | assets/audio/s12.wav | 117,378 |
| s14 | 一句台词，一个人，够了。 | 2.519s | assets/audio/s14.wav | 120,932 |
| s15 | 第二段加动作：承接上一幕，手机炸开金色雪花，戴圣诞帽的小浣熊钻出来扑向灭霸，大喊：谢谢老姐，我爱你就像老鼠爱大米！ | 10.593s | assets/audio/s15.wav | 508,488 |
| s16 | 重点：接、动、氛围。“承接上一幕”让两镜接得上；“钻出来、扑过来”，人物才动得起来；雪花，是给画面加滤镜。 | 8.741s | assets/audio/s16.wav | 419,600 |
| s17 | 再点一次。 | 1.111s | assets/audio/s17.wav | 53,378 |
| s19 | 人物一动，梗就出来了。 | 2.000s | assets/audio/s19.wav | 96,044 |
| s20 | 第三段加反转：灭霸扶额苦笑，慢慢坐下说：扎啤老妹，你也是神了。小浣熊掏出圣诞帽扣在他头上，亲了他一口。 | 10.074s | assets/audio/s20.wav | 483,600 |
| s21 | 关键是情绪：笑和苦笑都要写出来，再在括号里补一句“此刻带着笑容”，不然只剩一张面无表情的紫脸；最后亲一口，是反转，也是结尾。 | 12.519s | assets/audio/s21.wav | 600,932 |
| s22 | 最后一段，发送。 | 1.556s | assets/audio/s22.wav | 74,710 |
| s24 | 有反转，才有结尾。 | 1.926s | assets/audio/s24.wav | 92,488 |
| s25 | 打开剪映：按顺序拖进去，首尾对齐；圣诞配乐音量压到三成；自动字幕改错字，导出 1080P。 | 8.963s | assets/audio/s25.wav | 430,266 |
| s26 | 一条 24 秒的灭霸视频，成了。 | 3.333s | assets/audio/s26.wav | 160,044 |
| s28 | 所以真不难：谁、在哪、干什么、说什么、什么情绪，一句话写清楚；生成 8 秒，凑三段，剪映一拼。 | 9.556s | assets/audio/s28.wav | 458,710 |

- 23 段旁白实测总时长 **151.114s**；5 段素材原声 **56.94s**；其余为镜头留白（前 0.25s + 尾 0.3s）与结尾定格，总时间轴 **225.91s**（3:46，与 docx 原案「约 3 分 46 秒」一致）。
- 镜头时长 = 0.25s 留白 + 实测音频时长 + 0.3s 尾（最短 2.7s）；素材镜时长 = 素材实测时长；s29 收尾 3.2s。
- 字幕按中文标点切为 1–4 组（每组 ≤18 字），组内时间按字数比例分配；字幕 bottom 84px、44px 白字 + 半透明黑底；切换先隐后显。画面重点（划线、要点卡、发送、素材切换）用字幕分句时刻驱动。
- 音效与 BGM 为 2026-12-28 按用户反馈「人声有些枯燥，加一点有趣的音效和科普向的纯音乐」新增/增强，详见 §2.1。

### 2.1 科普向 BGM 与有趣音效（音频增强）

- **BGM**：Kevin MacLeod《Carefree》（轻快原声吉他/口哨/拍手，科普与生活向视频常用曲风；CC BY 3.0，Wikimedia Commons，署名见 `assets/music/CREDITS.md`）。原始文件保存在 `assets/music/carefree.ogg`（205.140s，mean −22.6 dB / max −3.3 dB）；由 `tools/build-bgm.cjs` 离线剪成 `assets/music/carefree-bed.mp3`（192kbps / 48kHz 立体声 / 225.9667s / 5,424,813 B）：
  - 只在 6 个非素材区间铺底（0–25.54、33.58–92.32、100.36–126.567、134.607–163.723、171.763–187.867、212.647–225.967s），按原曲自然段顺序取 6 段（源曲 0–25.54 / 26–84.74 / 85.5–111.71 / 112.5–141.62 / 142.6–158.70 / 185–198.32s），段首尾各 0.4–1.4s 淡入淡出；
  - 旁白下增益 0.30（约 −10.5 dB，成片内实测 mean −32.3～−33.2 dB、max −15.3～−17.2 dB，比旁白低约 10 dB 不抢人声）；s29「下课」无旁白彩蛋增益 0.55（mean −31.1 dB、max −13.8 dB）并随曲段淡出；
  - **5 段用户素材播放区间（25.54–33.58、92.32–100.36、126.567–134.607、163.723–171.763、187.867–212.647s）BGM 全部静音**，实测该 5 个区间 `carefree-bed.mp3` 均为 −91.0 dB（数字静音底噪），确保素材原声不被叠加。
- **音效**：总数由 18 处扩到 **71 处**（保留旧 18 处 + 新增 53 处），类型 14 种：旧 `whoosh-short`×9、`pop`×4、`click`×4、`impact-bass-1`×1；新增 `click-soft`×23、`typing`×7、`chime`×6、`sparkle`×5、`ping`×4、`notification`×3、`glitch-1`×1、`error`×1、`key-press`×1、`riser`×1、`pop`×1。对照画面动作与旁白分句放置：宝石亮起（sparkle）、谐音梗爆火（glitch-1）、四连小剧场卡片（4×click-soft）、信息流/发送等待（notification/ping）、「第二句被切掉」（error）、三回合提示词打字机（typing + key-press）、通过/完成（chime）、公式五词块（5×click-soft）、10 秒 `riser` 正好顶到 s29「下课」揭晓（s28 起点 +0.01s 起，峰值落在 s29 +0.48s），音量 0.08–0.18 压在旁白与 BGM 下；
- 新增音效沿用 media-use 内置 Pixabay 免费库（`assets/sfx/CREDITS.md`）；`tools/build.cjs` 的 `addNew()` 自动把新音效分配到 Studio 的第 4–7 轨，避免同时发声的 cue 挤在同一轨（check 的 `duplicate_audio_track` 为 0）；BGM 放在第 3 轨（`<audio id="bgm-main" data-track-index="3">`），canonical `index.html` 根音频共 95 条（23 旁白 + 71 音效 + 1 BGM）。
- 画面未做任何改动，无需重新渲染；仅重跑 `check`（0 error）并重新混音/封装（见 §4.2 第 4–5 步与 §5 重测数据）。当前模型不能试听，曲风与电平依据曲目元数据/公开曲目类型与 `volumedetect` 程序化校验，建议人工试听复核。

## 3. HyperFrames 校验（check）

- 首轮 check（报告 `2ccfaedd-…json`）：`Check passed`，0 error；发现若干 warning：`s01 #s01-glabel` 缺 id 导致 GSAP 空目标警告；s29 教棍旋转溢出 top 48.81px；s29 结尾文案 `line_unread`（1.69s < 2.00s）。
- 修复（真实改动）：`layouts-a.cjs` 的 s01 补 `id="s01-glabel"`；`layouts-c.cjs` 的 s29 教棍改用 `svgOrigin: "304 250"` 并给 SVG 加 `data-layout-allow-overflow`；`build.cjs` 的 s29 时长 2.8 → 3.2s；重建 29 镜 HTML、根 `index.html` 与分镜 JSON。
- 最终 `check`（音频增强后重跑；退出码 0，`ok: true`，报告副本 `deliverables/check-01.json`，原报告 `45b4cde9-a834-431f-ac9e-1dd7acb24110.json`）：

| 分节 | ok | error | warning | info | 说明 |
| --- | --- | --- | --- | --- | --- |
| lint | true | 0 | 30 | 0 | `font_face_local_only`×29（本机字体，预期）+ `composition_file_too_large`×1（根 index 29 镜宿主，355 行） |
| runtime | true | 0 | 1 | 0 | `clip_media_fit`：根级 `<audio>` 探针误报（成片响度实测有声，见 §5） |
| layout | true | 0 | 0 | 3 | info：s11 提示词节选条形遮挡、s22 光标 SVG 压过「发送」、s27 播放器视频 alpha 不可读（均为装饰层/视频层提示） |
| motion | true | 0 | 0 | 0 | — |
| contrast | true | 0 | 0 | 0 | 35/35 采样点 WCAG AA 通过 |
| craft | true | 0 | 20 | 0 | 均为 `line_unread`：短字幕/短文案停留时长阈值提示（如「再点一次。」0.75s、「亲了他一口。」1.13s），不影响 0 error 判定 |
| audio | true | 0 | 0 | 0 | — |

- 素材完整性校验：s05/s13/s18/s23/s27 的 `<video class="clip" data-has-audio="true" data-start="0" data-duration="…">` 时长分别为 8.04/8.04/8.04/8.04/24.78s，与源素材实测时长一致；素材镜均无旁白字幕与旁白音轨。

## 4. 渲染

### 4.1 单次全片渲染为什么没走通（如实记录）

- **环境限制**：本机只有浏览器 `D:\translation\DangoTranslator\rdr\chromium\chrome.exe` 可用（无 SwiftShader/ANGLE dll）。`--workers 4` 时 HyperFrames 打印 `[Parallel] Chrome has no WebGL context; capturing on one worker`，退回单 worker；用 `HYPERFRAMES_BROWSER_PATH` 指向 Edge 试 4 workers 时卡在 `Starting browsers (0/4 ready)` 超时放弃。单 worker 截图约 0.7s/帧，6779 帧理论约 80 分钟。
- **全片渲染失败**：对 canonical `video-projects/01-skill-demo/` 跑完整渲染时，提取 5 段视频帧与音轨后，在音频阶段报 `[best-effort] Render blocked by 1 correctness warning: audio_processing_failed: Audio mix failed; output would be video-only`（`generateAudioMs=357,286`，`FFmpeg exited with code 4294967274`，AAC 容器 `Duration 00:04:37.74`，`Error writing trailer: Invalid argument`），画面截图只到 60/6778 帧。判断为 HyperFrames 0.10.68 对本片根音频（首次尝试时为 41 条：23 旁白 + 18 音效；音频增强后为 95 条：23 旁白 + 71 音效 + 1 BGM）+ 5 条视频内嵌音轨、总长 >60s 的 AAC 编码/拼接问题；旧 39.54s 单段版本无此问题。

### 4.2 采用的渲染链路（画面全部由 HyperFrames 渲染）

1. **拆 5 个无声分段工程**：`node video-projects\01-skill-demo\tools\build-parts.cjs` 读取 `storyboards/01-skill-demo.json`，把 29 镜拆成 `out/parts-01/p1..p5`（`out/` 被 `.gitignore` 忽略，不入库）。每段复用 canonical `compositions/sNN.html`，仅将 `<video>` 改为 `muted` 且 `data-has-audio="false"`、去掉根级 `<audio>`；视频标签的 `data-duration`、`object-fit` 与画面时间轴不变。
2. **5 段并发渲染**（每段独立工程目录 + 独立 `HYPERFRAMES_CACHE_DIR=C:\Users\x3667\AppData\Local\Temp\hf-cache-pN` 规避全局渲染锁）：

```powershell
cd out\parts-01\pN
$env:HYPERFRAMES_CACHE_DIR="C:\Users\x3667\AppData\Local\Temp\hf-cache-pN"
..\..\..\hyperframes.cmd render --workers 1 --no-browser-gpu --experimental-fast-capture --output renders\01-pN.mp4
```

| 分段 | 镜头 | 时间轴（规划） | 实际帧数 | 实际时长 | 输出大小 | 渲染窗口（本机时间） | 结果 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| p1 | s01–s07 | 0–49.20s | 1476 | 49.200s | 6,636,182 B | 01:20:36 → 01:38:10（17m34s） | 一次成功 |
| p2 | s08–s13 | 49.20–100.36s | 1535 | 51.167s | 6,065,510 B | 01:20:36 首轮失败；01:39:39 → 01:46:48 重跑（7m09s） | 重跑成功 |
| p3 | s14–s19 | 100.36–137.30s | 1109 | 36.967s | 6,080,328 B | 01:20:36 首轮失败；01:43:29 → 01:48:04 重跑（4m35s） | 重跑成功 |
| p4 | s20–s26 | 137.30–187.82s | 1516 | 50.533s | 6,533,585 B | 01:20:36 → 01:40:24（19m48s） | 一次成功 |
| p5 | s27–s29 | 187.82–225.91s | 1143 | 38.100s | 11,121,116 B | 01:20:36 → 01:43:10（22m34s） | 一次成功 |

- 合计 6779 帧 / 225.9667s；整批墙钟 01:20:36 → 01:48:42 约 **28m06s**（含 2 段重跑）。成功日志均含 `100% Render complete` 与 `@hf-result`。
- 首轮 p2/p3 失败原因（日志原文）：`[Render] The composition's script kept the page busy for 45000ms ...` / `page.goto failed ... timeoutMs=60000 elapsedMs=52724 url=.../index.html error=Navigating frame was detached`（5 路并发同时启动浏览器 + 拷贝抽取帧时的资源竞争，`stageTimings.videoExtractMs≈455s`）；降低并发后重跑均成功，渲染内容未改动。
- 每段日志保留在 `out/parts-01/pN/renders/`（不入库）；5 个 mp4 同为 1920×1080 / 30fps / H.264 only（无声）。

3. **拼接无声画面**（`out/concat-01.txt` 顺序列出 5 段）：

```powershell
hyperframes\tools\ffmpeg\bin\ffmpeg.exe -y -f concat -safe 0 -i out\concat-01.txt -c copy -movflags +faststart out\video-01-silent.mp4
# ffprobe：225.966667s / 6779 packets / 1920x1080 / 30fps / h264 / 36,433,825 B
```

4. **按 canonical `index.html` 时间轴混合全片音频**：先 `node video-projects\01-skill-demo\tools\build-bgm.cjs` 生成 BGM 床 `assets/music/carefree-bed.mp3`（见 §2.1），再 `node video-projects\01-skill-demo\tools\mix-final-audio.cjs`

- 解析 canonical `index.html` 的 23 条旁白 + 71 个音效 + 1 条 BGM（`data-start` / `data-duration` / `data-volume`；BGM 为 0 起始且已烘焙避让与增益，偏移 0），加 5 段素材原声（素材镜的 `<video>` 音轨，音量 1.0、时机为镜头起点、时长 8.04/8.04/8.04/8.04/24.776s），共 **100 轨**（首版为 46 轨，音频增强后 100 轨）；
- 每轨统一 `aresample=48000`、48kHz 立体声、按控件音量、裁到实测时长、`adelay` 到镜头时间点，`amix=inputs=100:normalize=0`（不压总音量），输出 `out/mix-01.wav`（PCM 16-bit / 48kHz / 立体声 / **225.966667s** / 43,385,678 B）；
- 因分段渲染帧数取整，p3/p4/p5 实际起点相对规划累计偏移 +0.0067 / +0.0333 / +0.0467s；脚本把对应分段的全部旁白/音效/BGM/素材原声同步平移同样偏移，音画严格对齐（p1、p2 偏移 0）。
- 说明：音频**未**由 HyperFrames 混音（原因见 4.1），但各声源文件、时间点、音量均来自 canonical 工程；画面 100% 由 HyperFrames 分段渲染，画面文件与首版相同（未重渲染），ffmpeg 只负责 concat、按原时间轴混音与封装。

5. **混流封装**：

```powershell
hyperframes\tools\ffmpeg\bin\ffmpeg.exe -y -i out\video-01-silent.mp4 -i out\mix-01.wav `
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart `
  out\01-skill-demo-final.mp4
```

- 产物 `out/01-skill-demo-final.mp4` = `deliverables/01-skill-demo.mp4` = `video-projects/01-skill-demo/renders/01-skill-demo.mp4`（三处 SHA-256 一致：`80B2E9756E16C132BD1360E63E631865B26F63D15F3B0E680FC337B61D590468`）。

## 5. 成片验证

| 检查项 | 命令/方法 | 实测结果 |
| --- | --- | --- |
| 封装与规格 | `ffprobe -show_entries format=duration,size,bit_rate -show_entries stream=...` | `duration=225.966667s`（3:45.97）；`size=42,021,839 B`；`bit_rate=1,487,718 bps`；视频流 `h264 1920×1080 30fps 6779 帧`；音频流 `aac 48000Hz 2ch 225.966667s` |
| SHA-256 | `Get-FileHash -Algorithm SHA256` | 成片、`renders/`、`out/` 三份一致：`80B2E975…B61D590468` |
| 画面完整性 | `blackdetect=d=0.1:pix_th=0.10` | 7 段被标记：0–0.133、6.700–6.833、15.100–15.233、22.333–22.500、33.600–33.733、184.000–184.233、212.667–212.900s（均 0.13–0.23s），无长黑段 |
| 深色转场并非纯黑 | `signalstats` 抽样 0 / 6.75 / 15.15 / 22.4 / 33.65s | `YAVG=28.17~28.54`、`YMIN=19~22`、`YMAX=50~112`、`UAVG≈136`：为全片深紫底 `#140b20`（`reference_background rgb [20,11,32]`）的转场低谷，仍有画面内容与紫色色度，非空白黑帧 |
| 全片响度 | `volumedetect` | `mean_volume: -23.6 dB` / `max_volume: -2.7 dB`（首版无 BGM/新增音效时 mean −24.0 / max −2.7；加入后 max 不变、无削波，整体仅 +0.4 dB） |
| BGM 床铺底电平 | `volumedetect` 分段测 `assets/music/carefree-bed.mp3` | 非素材 G1–G5：`mean -32.3～-33.2 dB` / `max -15.3～-17.2 dB`（旁白下）；G6（s29）：`mean -31.1 dB` / `max -13.8 dB`；素材 5 区间均 `-91.0 dB`（静音） |
| 素材①原声（s05，25.54s 起 8.04s） | `-ss 25.54 -t 8.04 -af volumedetect` | `mean -23.5 dB` / `max -5.1 dB`（迭代前同值） |
| 素材②原声（s13，92.32s 起 8.04s） | `-ss 92.32 -t 8.04` | `mean -34.4 dB` / `max -14.5 dB`（素材本身较轻；迭代前同值） |
| 素材③原声（s18，126.567s 起 8.04s） | `-ss 126.567 -t 8.04` | `mean -21.1 dB` / `max -3.6 dB`（mean 同首版；max 较首版 −3.4 有 0.2 dB AAC 重编码抖动） |
| 素材④原声（s23，163.723s 起 8.04s） | `-ss 163.723 -t 8.04` | `mean -28.0 dB` / `max -8.6 dB`（迭代前同值） |
| 素材⑤原声（s27，187.867s 起 24.777s） | `-ss 187.867 -t 24.777` | `mean -19.2 dB` / `max -2.7 dB`（迭代前同值） |

- 5 段素材区段均检测到连续原声，且素材镜内无旁白音轨叠加；素材画面/原声按 4.2 节偏移量平移 0–47ms 以对齐分段帧取整。
- 音效与 BGM 加入后重测：5 段素材区段的 mean 与首版完全一致（max 只有 0.2 dB AAC 重编码抖动），BGM 床在素材区间为 −91 dB 数字静音，证明素材原声未被 BGM/旁白叠加；全片 `max_volume -2.7 dB` 与首版一致，无削波。BGM/音效「有声音且位置正确」由 `carefree-bed.mp3` 分段实测、canonical `index.html` 95 条根音频（23+71+1）与混音日志 `tracks 100 vo 23 sfx 71 bgm 1 material 5` 佐证；模型不能试听，建议人工试听复核。
- 抽帧（模型不能读图，全部留档人工复核；单帧 `signalstats` 均有内容）：

| 文件 | 时间点 | 大小 | YAVG / YMAX |
| --- | --- | --- | --- |
| `deliverables/frames/01-skill-demo-01.jpg` | 0.50s（0% 取开场淡入后） | 152,389 B | 31.24 / 255 |
| `deliverables/frames/01-skill-demo-02.jpg` | 56.49s（25%） | 201,771 B | 27.12 / 255 |
| `deliverables/frames/01-skill-demo-03.jpg` | 112.98s（50%） | 198,148 B | 109.71 / 255 |
| `deliverables/frames/01-skill-demo-04.jpg` | 169.48s（75%） | 176,052 B | 36.04 / 252 |
| `deliverables/frames/01-skill-demo-05.jpg` | 225.30s（100% 末镜定格） | 144,822 B | 28.07 / 255 |
| `deliverables/frames/01-skill-demo-material-1.jpg` | 29.56s（素材①播放中） | 189,786 B | 48.98 / 255 |
| `deliverables/frames/01-skill-demo-material-2.jpg` | 96.34s（素材②播放中） | 171,081 B | 37.06 / 255 |
| `deliverables/frames/01-skill-demo-material-3.jpg` | 130.59s（素材③播放中） | 170,936 B | 37.01 / 254 |
| `deliverables/frames/01-skill-demo-material-4.jpg` | 167.74s（素材④播放中） | 167,253 B | 34.20 / 253 |
| `deliverables/frames/01-skill-demo-material-5.jpg` | 200.26s（素材⑤成片播放中） | 149,520 B | 30.09 / 249 |

- 旧短版 `01-skill-demo-01..05.jpg` 已全部覆盖为完整版抽帧。

## 6. 已知告警与说明

- `runtime: clip_media_fit`（1 条 warning）：check 内对根级 `<audio>` 的加载探针误报。证据：成片 `volumedetect` 与 5 段素材区段音量（见 §5）均检测到人声/原声。
- `lint: font_face_local_only`（29 条）：按要求仅使用本机 Microsoft YaHei，不使用在线字体。
- `lint: composition_file_too_large`（1 条）：29 个镜头宿主的根 `index.html`，警告性质，check 通过。
- `craft: line_unread`（20 条）：口语化短句（如「再点一次。」）按 TTS 实测时长排轴，停留略低于提示阈值，不影响 0 error；如需全部消除可整体放慢语速或提高 `speed` 到 1.0，但会拉长全片。
- layout 的 3 条 info 分别为：s11 提示词节选行上的高亮条/行框遮挡提示、s22 光标图标压过发送按钮、s27 播放器视频 alpha 不可读，均为装饰/视频层，非文本可读性错误。
- 当前模型无法读图：未做目视检查，抽帧留档供人工复核；画面质量由 check（layout/motion/contrast/craft）、ffprobe、blackdetect、volumedetect（含逐素材区段）、抽帧体积与像素统计共同佐证。
- 全片 16:9 1920×1080；5 段用户素材为竖屏，统一置于中央带边框的圆角舞台内完整显示（`object-fit: cover`），未被裁剪时长或切段。
- `blackdetect` 的 7 段 0.13–0.23s 标记：跨镜转场处深紫背景 `#140b20` 的短暂低谷（YAVG≈28，仍有画面内容，见 §5 signalstats），不是空白黑帧，也不在 5 段素材播放区间内。
- **BGM 授权**：Kevin MacLeod《Carefree》为 CC BY 3.0（不是 CC0），公开发布时必须保留 `assets/music/CREDITS.md` 中的署名行；若后续换曲或不想署名，可替换 `assets/music/carefree.ogg` 后重跑 `tools/build-bgm.cjs` 与混音/封装，不影响画面与工程结构。
- **音效与 BGM 未经人耳/目视复核**：当前模型不能听音频、不能读图；曲风选择依据曲目标题/元数据与公开曲目类型，电平由 `volumedetect` 分段验证，音效对位按旁白分句时间与画面动作时刻排布。若试听后觉得某类音效偏密或 BGM 偏响，可在 `tools/build.cjs` 调整对应 cue 的 `volume`/偏移或 `tools/build-bgm.cjs` 的 `gain`，重新 `build → check → build-bgm → mix-final-audio → ffmpeg mux`（无需重渲染画面）。

## 7. 交付清单

| 交付物 | 路径 |
| --- | --- |
| 成片（3:46 完整版） | `deliverables/01-skill-demo.mp4` |
| 抽帧（0/25/50/75/100%） | `deliverables/frames/01-skill-demo-01..05.jpg` |
| 素材位抽帧（5 段素材播放中） | `deliverables/frames/01-skill-demo-material-*.jpg` |
| check 报告 | `deliverables/check-01.json` |
| 分镜 | `storyboards/01-skill-demo.storyboard.md`、`storyboards/01-skill-demo.json` |
| 项目源码 | `video-projects/01-skill-demo/`（`index.html`、`compositions/s01..s29.html`、`tools/*.cjs`（含 `build-parts.cjs` 分段脚本、`build-bgm.cjs` BGM 剪辑脚本与 `mix-final-audio.cjs` 混音脚本）、`assets/audio`、`assets/video`、`assets/sfx`、`assets/music`、`assets/vendor`） |
| 音频授权 | `video-projects/01-skill-demo/assets/music/CREDITS.md`（Carefree，CC BY 3.0 署名）、`video-projects/01-skill-demo/assets/sfx/CREDITS.md`（Pixabay / media-use 内置库） |
| 旧短版归档（不入库） | `out/archive-01-short-40s/` |
