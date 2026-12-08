---
name: video-color-grading
description: 本地视频调色。先在同一帧比较肤色、白色物体和阴影，再分别改曝光、对比度与饱和度。
---

# 本地视频调色

先在同一帧比较肤色、白色物体和阴影，再分别改曝光、对比度与饱和度。跨镜头比对相同材质，确认调色没有吞掉暗部信息。

运行 python3 scripts/grade.py input.mp4 graded.mp4 --exposure 0.15 --contrast 1.03。这是 SDR 示例。使用自己的 LUT 时用 --lut，并核实输入色彩空间。
