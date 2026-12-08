# MOJO Video

MOJO 的产品短片、行情动画和访谈剪辑，以及制作这些作品的 Remotion 源码和视频 skills。

[观看全部成片](gallery/README.md) · [下载 MP4](https://github.com/0xBennie/mojo-video/releases/tag/films-v1) · [使用 Claude Code 和 Codex skills](skills/README.md)

| 推广计划 | 比特币白皮书 18 周年 | 分三次止盈 |
|---|---|---|
| [![推广计划](gallery/affiliate.jpg)](https://github.com/0xBennie/mojo-video/releases/download/films-v1/affiliate.mp4) | [![比特币白皮书 18 周年](gallery/bitcoin-at-18.jpg)](https://github.com/0xBennie/mojo-video/releases/download/films-v1/bitcoin-at-18.mp4) | [![分三次止盈](gallery/take-profit.jpg)](https://github.com/0xBennie/mojo-video/releases/download/films-v1/take-profit.mp4) |

## 跑出第一条动画

在安装了 Node.js 和 npm 的电脑上运行：

```sh
git clone https://github.com/0xBennie/mojo-video.git
cd mojo-video
npm ci
npm run dev
```

在 Remotion Studio 里选 **Run-Landscape**，拖动时间轴看曲线、动态纵轴和里程碑怎样同步。**Run-Portrait** 使用同一份数据适配竖版。命令行可直接导出 15 秒横版：

```sh
npm run render -- Run-Landscape out/market-cap.mp4
```

练习时先在 `data/token.json` 改显示名，再在 `src/MarketCapRun.tsx` 调整曲线开始和结束的帧数。横竖版各看一次，检查数字和日期的位置。样例使用历史市场数据。

## 学一段具体的实现

| 想学习的效果 | 从这里读 |
|---|---|
| 曲线绘制、浮动数值与纵轴 | [市值动画](src/MarketCapRun.tsx)、[坐标计算](src/geom.ts) |
| 三次止盈的关键数字怎样依次出现 | [Take Profit Thirds](src/tpthirds/Film.tsx) |
| 录屏教程的镜头和字幕如何配合 | [新闻交易](src/newstrade)、[拥挤度教程](src/tutorial) |
| 品牌片尾和桌面录屏外框 | [品牌组件](brand) |
| Claude 版 MOJO Flip 的拍摄感与合成 | [Flip](examples/flip/index.tsx) |
| 保留原声、替换中英文字幕 | [采访组件](examples/interview/index.tsx) |
| 多段 HTML 动效如何接成 25 秒短片 | [稳定币订阅完整可编辑工程](examples/stablecoin/README.md) |
| Hypit 场景与渲染部件 | [Hypit 源码](examples/hypit) |

市值示例自带数据和图片，稳定币订阅工程包含独立预览和导出所需素材。其余工程展示具体实现，录屏、人物原声、第三方音乐和字体需自行提供。可以先从作品目录观看对应成片，再读源码里引用的 `staticFile(...)` 确认替换素材的位置。

## 许可

[MIT](LICENSE) 适用于 0xBennie 的原创代码、教学与 skills，以及作品中作者拥有权利的原创部分。成片所含的第三方品牌标识、字体、录音及其他素材遵循各自的许可。
