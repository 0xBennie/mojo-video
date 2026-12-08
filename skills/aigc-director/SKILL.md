---
name: aigc-director
description: AI 镜头导演。为每个镜头写清谁在什么空间、做一次什么动作、画面如何证明动作完成。
---

# AI 镜头导演

为每个镜头写清谁在什么空间、做一次什么动作、画面如何证明动作完成。固定跨镜的脸、服装、光源和视线，先确认首尾姿态，再制作运动。

用 assets/production.example.json 建立自己的清单。python3 scripts/check_readiness.py production.json --stage frames 检查字段，video 和 edit 分别对应后续阶段。连续性和表演需要观看回片判断。
