---
name: interview-clip
description: 访谈切片。先听完整段问答，再选择能独立理解的问题、判断和例子。
---

# 访谈切片

先听完整段问答，再选择能独立理解的问题、判断和例子。保留限定语和说话者归属。保留表使用原录音的秒数，双语字幕共用这张表。

配置 source、keep 和 captions 后运行 python3 scripts/cut_interview.py edit.config.json。脚本开头附带配置示例。需要 FFmpeg 和 NumPy。逐条核对输出 SRT、说话者与拼接气口。
