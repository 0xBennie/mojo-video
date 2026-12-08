# 用 Claude Code 或 Codex 学视频制作

每个目录是一项独立的 skill，入口为 SKILL.md。下表中有脚本的技能可以直接从命令行使用。Python 工具请在本机 Python 3 环境运行，涉及媒体处理的步骤需要 FFmpeg 和 ffprobe。

| Skill | 可以拿来做什么 |
|---|---|
| [mojo-video](mojo-video/SKILL.md) | 把一项真实产品操作剪成品牌短片 |
| [video-production](video-production/SKILL.md) | 用清单组织素材、时间线和导出 |
| [video-editing](video-editing/SKILL.md) | 剪去等待、跟随操作点取景、建立 Remotion 时间线 |
| [launch-film-video](launch-film-video/SKILL.md) | 测量参考片节奏，用发布片 starter 开始制作 |
| [cinematic-shot](cinematic-shot/SKILL.md) | 为界面操作选择机位、焦点和停留时间 |
| [aigc-director](aigc-director/SKILL.md) | 定义跨镜连续性并检查分镜准备情况 |
| [interview-clip](interview-clip/SKILL.md) | 根据保留表生成音频与字幕 |
| [space](space/SKILL.md) | 多人原声转写、说话人切换、多语言字幕 |
| [video-color-grading](video-color-grading/SKILL.md) | 用 FFmpeg 调整 SDR 镜头或应用 LUT |
| [token-marketcap-video](token-marketcap-video/SKILL.md) | 把市场数据变成动态曲线 |

在仓库根目录运行以下命令，将技能装到当前项目。选 Claude Code 用第一组，选 Codex 用第二组。链接使用仓库内相对路径；已存在的同名技能会保留。

```sh
mkdir -p .claude/skills
for s in skills/*/SKILL.md; do name=$(basename "$(dirname "$s")"); test -e ".claude/skills/$name" || ln -s "../../skills/$name" ".claude/skills/$name"; done
```

```sh
mkdir -p .agents/skills
for s in skills/*/SKILL.md; do name=$(basename "$(dirname "$s")"); test -e ".agents/skills/$name" || ln -s "../../skills/$name" ".agents/skills/$name"; done
```

打开项目后可以这样试：“用 interview-clip 把这段访谈中完整的一问一答剪成一条，保留原声，再出中英文两版字幕。”只想先看方法时，直接阅读相应的 SKILL.md 即可。

原流程也可搭配 [Hypit](https://github.com/hypit-ai/hypit)、[Higgsfield](https://github.com/higgsfield-ai/cli)、[HeyGen](https://github.com/heygen-com/skills) 和 [Cinematic Script Writer](https://github.com/praveenspeaks/cinematic-script-writer)。这些外部工具由各自作者维护。
