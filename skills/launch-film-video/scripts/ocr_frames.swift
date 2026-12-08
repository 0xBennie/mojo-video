// 录屏 / 截图逐帧 OCR（macOS Vision，不用装任何东西）。
// 用途：发布前扫录屏里有没有不该出现的数字（余额、账户号、邮箱）——肉眼会漏，OCR 不会。
//
//   swiftc -O ocr_frames.swift -o ocr_frames
//   ffmpeg -i rec.mov -vf fps=2 frames/%05d.png        # 每 0.5s 一帧
//   ./ocr_frames frames/*.png > rec.tsv
//   grep -E '\$[0-9][0-9,.]*|@[a-z0-9.-]+\.[a-z]{2,}' rec.tsv   # 再按你的产品加规则
//
// 输出每行：文件 \t 置信度 \t x,y,w,h（归一化，原点左上）\t 文字
// 帧号 × 0.5s 就是录屏里的时间点，含敏感数字的时间段别切进成片。
import Foundation
import Vision
import AppKit
for path in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  let req = VNRecognizeTextRequest(); req.recognitionLevel = .accurate; req.usesLanguageCorrection = false
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
  for o in (req.results ?? []) { if let c = o.topCandidates(1).first { let b = o.boundingBox
    print("\(path)\t\(String(format: "%.2f", c.confidence))\t\(String(format: "%.3f,%.3f,%.3f,%.3f", b.minX, 1-b.maxY, b.width, b.height))\t\(c.string)") } }
}
