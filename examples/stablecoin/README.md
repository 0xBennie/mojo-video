# Stablecoin Subscriptions

MOJO 的稳定币订阅发布片。25 秒，1920 × 1080，30 fps。八个 HTML 场景分别控制片头、提问、查看套餐、订阅、支付结果、会员状态、文字和片尾。

[原帖](https://x.com/MojoAI_HQ/status/2119641169324093742) · [原始交付画质 MP4](https://github.com/0xBennie/mojo-video/releases/download/films-v1/stablecoin.mp4) · [下载可编辑工程](https://github.com/0xBennie/mojo-video/releases/download/films-v1/stablecoin-source.zip)

## 预览与导出

在本目录运行以下命令。首次安装需要联网，场景从 jsDelivr 加载 GSAP。

```sh
npm install
npm run preview
```

在浏览器预览中拖动时间轴。要修改订阅按钮出现的时间，打开 `compositions/pay.html` 调整动画；要修改整段起止，打开 `index.html` 调整 `data-start` 和 `data-duration`。从本目录运行 `npm run render`，输出为 `renders/stablecoin.mp4`。

## 素材

`assets/` 包含本片所需的录屏片段、品牌标识、字体、音乐及音效。公开工程截取了实际使用的配乐和会员页录屏，将播放入口调整为零，并遮住支付录屏中的订单号。首次发布的成片可从上方 MP4 链接下载。

Big Shoulders Display 随附 [SIL Open Font License](assets/fonts/OFL.txt)。链标识分别属于其品牌，GSAP 和 HyperFrames 遵循各自的许可。
