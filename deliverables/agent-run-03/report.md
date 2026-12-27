# 生成报告 · 03-agent-demo

- 状态：done · 耗时：1120.1s
- 输入：微课 / auto / 目标 30s / 音色 longanlingxin_v3.1
- 主题：TTS 是怎么把文字变成声音的
- SKILL：skills/video-production/SKILL.md（sha256 57f613345e97…，运行时注入 prompt 与规则）
- LLM：deepseek-v4.1-flash-1214，调用 2 次（缓存命中 0 次）
- TTS：qwen-audio-3.1-tts-plus / longanlingxin_v3.1，共 5 镜（缓存命中 0 镜）
- 时间轴：28.19s，5 镜

## 时间轴

| 镜号 | 起点 | 时长 | 音频起点 | 音频时长 | 旁白 |
| --- | --- | --- | --- | --- | --- |
| s1 | 0 | 4.89 | 0.25 | 4.343 | 手机里的语音，怎么从文字变出来？三步看懂。 |
| s2 | 4.89 | 4.59 | 5.14 | 4.038 | 第一步，把文字拆成发音单位，标出停顿和重音。 |
| s3 | 9.48 | 5.12 | 9.73 | 4.571 | 停顿、重音和语气最影响自然度，错一个就会变味。 |
| s4 | 14.6 | 6.19 | 14.85 | 5.638 | 难的不是发声，而是让每个字落在对的位置，节奏才像人。 |
| s5 | 20.79 | 7.4 | 21.04 | 4.952 | 记住，语音合成就是分析、韵律、合成，看懂链路就懂了。 |

## check 与自动修复

- 第 1 轮：exit 0 / 324373ms / errors 0 / warnings 7 / 修复 0 项

## 渲染与验证

- render：exit 0 / 655.2s / 输出 renders/03-agent-demo.mp4
- ffprobe：h264 1920x1080 30fps / aac / 28.2s / 2201131 字节
- blackdetect：无黑段
- volumedetect：mean -23.2 dB / max -6.8 dB
- 抽帧：03-agent-demo-01.jpg、03-agent-demo-02.jpg、03-agent-demo-03.jpg、03-agent-demo-04.jpg、03-agent-demo-05.jpg（帧号 0/211/423/634/845）
- 验证结论：通过
- 说明：抽帧已生成供人工复核；本流水线以 check layout/contrast 报告、ffmpeg 黑帧/响度检测与 ffprobe 元数据作为程序化证据。
