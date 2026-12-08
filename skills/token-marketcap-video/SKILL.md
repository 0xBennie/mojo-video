---
name: token-marketcap-video
description: 数据动画。用明确的时间范围、计价单位与数据源绘制曲线。
---

# 数据动画

用明确的时间范围、计价单位与数据源绘制曲线。曲线、浮动数值和坐标轴共用同一套帧到数据点映射，最后一帧核对结束值和区间极值。

仓库根目录的 data/token.json 是可离线运行的样例。运行 npm run dev 选择 Run-Landscape 或 Run-Portrait。要获取新的公开数据，先运行 python3 skills/token-marketcap-video/scripts/pull_token.py --help。
