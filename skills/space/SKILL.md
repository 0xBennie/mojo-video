---
name: space
description: 将本地 Space 或访谈原声整理为有时间码的全文，按真实发言人制作多语言切片。
---

# Space 与多人访谈

先用 scripts/transcribe_space.py --help 查看本地转写参数。听原声确认发言人，再按同一套原始时间码选择问答、制作字幕与切换头像。保留否定词、限制条件和主持人的追问。

运行 python3 scripts/space_pipeline.py --help 查看 init、validate、build、render 和 verify 的使用方法。assets/project.example.json 展示配置结构。中英文版本应引用同一段音轨，各自调整字幕换行。逐段听剪点，核对画面上的姓名与实际说话者。
