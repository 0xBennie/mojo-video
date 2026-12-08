#!/usr/bin/env python3
"""把成片按量参考片的同一套方法复量一遍，对不上就红。

起因：video_system.md 里那套语法是量出来的，但「片子有没有真的照着做」和
「文档有没有写对」是两回事。段落时长、色场交替、硬切位置这三样都是可测的，
所以不该靠眼睛判断。

纪律照抄 check_gain_frames.ts：**常量从节奏骨架的源码里读出来，
不在这里复制一份**。复制一份，等 film.ts 被调过之后这个脚本就会继续报旧结果。

    python3 scripts/check_film.py [out/launch_preview.mp4]

它卡得住的：
  · 段落总长和 DURATION 对不上
  · 某一秒的主导色和 ACCENT_BLOCKS 声明的不一致
  · accent 占比偏离 ref01 实测的 32% 太远
  · 成片实际时长和 DURATION/FPS 算出来的对不上
  · copy.ts 里有没标 src 的字符串

它卡不住的：某一帧画面上的东西是不是「好看」。那个只能人看。
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent


def _find_project() -> tuple[Path, str, str]:
    """找到这支片子的项目根 —— 放着「节奏骨架」和「文案表」的那个目录。

    两种布局都认：
      <project>/src/film/{timing.ts,copy.ts}      skill 的 starter 用这个
      <project>/src/launch/{film.ts,copy.ts}      早期实例用这个
    脚本会出现在项目的 scripts/ 或 skill 的 scripts/（项目在 ../starter），
    所以路径不写死，往上找。LAUNCH_FILM_DIR 可直接指定。
    """
    import os
    env = os.environ.get("LAUNCH_FILM_DIR")
    # **cwd 排在 starter 前面。** 原来 starter 在前，于是站在自己的项目目录里跑
    # skill 那份脚本时，它会安安静静地去量 skill 自带的那个脚手架 ——
    # 成片是你的，声明是别人的，所有结论全是垃圾，而且看起来像一堆真失败。
    cands = ([Path(env)] if env else []) + [
        Path.cwd(),                  # 站在项目里跑（最常见）
        HERE.parent,                 # <project>/scripts/ -> <project>
        HERE.parent / "starter",     # skill/scripts/     -> skill/starter，兜底
    ]
    for c in cands:
        for sub, film in (("film", "timing.ts"), ("launch", "film.ts")):
            if (c / "src" / sub / film).exists():
                return c.resolve(), sub, film
    raise SystemExit(
        "FAIL: 找不到节奏骨架（src/film/timing.ts 或 src/launch/film.ts）。\n"
        "      在项目目录里跑，或设 LAUNCH_FILM_DIR=<项目路径>。")


VIDEO, _SUB, _FILM = _find_project()
FILM_TS = VIDEO / "src" / _SUB / _FILM
COPY_TS = VIDEO / "src" / _SUB / "copy.ts"

# ref01（Cloudflare）实测：暖场合计 17.8s / 55.125s。video_system.md §3.2 C3。
REF01_ACCENT_SHARE = 0.323
SHARE_TOLERANCE = 0.05


class _NothingToCheck(Exception):
    """某一组检查在这支片子上无从下手。

    **不是通过，也不是失败** —— 是「这一组没有检查任何东西」，必须打印出来。
    静悄悄跳过的检查等于没有检查，而且比没有更糟：它会让人以为这一项过了。
    """


def read_field_colours() -> tuple[list[int], list[int]]:
    """从项目自己的品牌包里读两个色场的底色，返回 (家场 rgb, 强调场 rgb)。

    逐秒主导色那一组原来把某个品牌的柠檬绿和墨黑**写死在这个脚本里**，
    于是它只认得那一个项目 —— 换成亮底的片子，两个判据都不触发，
    每一秒都判成 mixed，片子明明是对的却全片红。
    判据必须从**这支片子自己声明的色场**推出来。

    两种写法都认，因为两个项目各写了一种：
      A  BRAND = { home: { bg: "#…" }, accent: { bg: "#…" } }      starter
      B  export const INK / LIME，外加 `accent ? LIME : INK` 指明谁是谁   早期实例
    B 里的 `bg: C.bg` 是间接引用，往下再解一层（只解一层，解不动就报错，
    不猜）。
    """
    files = {f: f.read_text(encoding="utf-8")
             for f in (VIDEO / "src").rglob("*.ts") if f.is_file()}
    blob = "\n".join(files.values())

    def hex_of(token: str) -> list[int] | None:
        """把 "#rrggbb" 或 `C.bg` 这类一层间接解成 rgb。"""
        token = token.strip()
        m = re.fullmatch(r'"(#[0-9a-fA-F]{6})"', token)
        if m:
            h = m.group(1)[1:]
            return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
        m = re.fullmatch(r"(\w+)\.(\w+)", token)
        if m:
            obj = re.search(r"\b" + m.group(1) + r"\s*(?::[^=]*)?=\s*\{(.*?)\n\}", blob, re.S)
            if obj:
                v = re.search(m.group(2) + r'\s*:\s*("(?:#[0-9a-fA-F]{6})")', obj.group(1))
                if v:
                    return hex_of(v.group(1))
        return None

    def bg_of_block(block: str) -> list[int] | None:
        v = re.search(r'bg\s*:\s*("#[0-9a-fA-F]{6}"|\w+\.\w+)', block)
        return hex_of(v.group(1)) if v else None

    # 写法 A：同一个对象里的 home / accent 两个键
    got = {}
    for field in ("home", "accent"):
        m = re.search(field + r"\s*:\s*\{(.*?)\n\s*\}", blob, re.S)
        if m:
            c = bg_of_block(m.group(1))
            if c:
                got[field] = c
    if len(got) == 2:
        return got["home"], got["accent"]

    # 写法 B：靠 `accent ? 强调场 : 家场` 这个三元表达式指明谁是谁
    t = re.search(r"accent\s*\?\s*(\w+)\s*:\s*(\w+)", blob)
    if t:
        out = []
        for name in (t.group(2), t.group(1)):        # (家场, 强调场)
            b = re.search(r"\b" + name + r"\s*(?::[^=]*)?=\s*\{(.*?)\n\}", blob, re.S)
            c = bg_of_block(b.group(1)) if b else None
            if c is None:
                break
            out.append(c)
        if len(out) == 2:
            return out[0], out[1]

    raise SystemExit(
        "FAIL: 读不出两个色场的底色。支持两种写法：\n"
        "      A  BRAND = { home: { bg: \"#rrggbb\" }, accent: { bg: \"#rrggbb\" } }\n"
        "      B  两个 Field 常量 + `accent ? 强调场 : 家场` 指明谁是谁\n"
        "      逐秒主导色那一组必须拿这支片子自己声明的色场当判据 ——\n"
        "      写死某个品牌的色值，这个脚本就只能用在那一个项目上。")


def grab(src: str, pattern: str, what: str) -> str:
    m = re.search(pattern, src, re.S)
    if not m:
        raise SystemExit(f"FAIL: 没能从 film.ts 读出 {what} —— 写法变了，这个脚本的结论不再可信")
    return m.group(1)


def read_film() -> dict:
    """从 film.ts 源码读常量。不在这里复制一份 —— 复制一份就会在常量被调过之后报旧结果。

    film.ts 有两条时间轴：创作轴（STORY_FRAMES）和成片轴（DURATION），
    SEGMENTS / ACCENT_BLOCKS 写成 out(创作轴帧号)。这里照它的定义换算，
    而不是把换算后的数字抄一份进来。
    """
    src = FILM_TS.read_text(encoding="utf-8")
    fps = int(grab(src, r"export const FPS\s*=\s*(\d+)", "FPS"))
    story = int(grab(src, r"export const STORY_FRAMES\s*=\s*(\d+)", "STORY_FRAMES"))
    dur = int(grab(src, r"export const DURATION\s*=\s*(\d+)", "DURATION"))
    scale = story / dur

    def out(story_frame: float) -> int:
        return round(story_frame / scale)

    def num(tok: str) -> int:
        """既认裸数字，也认 out(数字) 和 DURATION。"""
        tok = tok.strip()
        if tok == "DURATION":
            return dur
        m = re.fullmatch(r"out\(\s*(\d+)\s*\)", tok)
        if m:
            return out(int(m.group(1)))
        if re.fullmatch(r"\d+", tok):
            return int(tok)
        raise SystemExit(f"FAIL: film.ts 里出现了看不懂的帧号写法 {tok!r} —— "
                         f"解析器跟不上了，这个脚本的结论不再可信")

    seg_block = grab(src, r"export const SEGMENTS = \[(.*?)\] as const;", "SEGMENTS")
    # `to:` 后面收 , 也收 } —— 一条段落记录可以是这一行的最后一个字段。
    # 原来只收逗号，于是**只有后面还跟着别的字段时才解析得到**。
    # 后果是 starter/ 里那张占位段落表（to 就是最后一个字段）0 条都解析不出来：
    # skill 让你拷 starter，然后跑 check_film 必然红 —— 两头从来没对着跑过一次。
    # id 也放宽到大小写和数字，`useCases` 这种写法不该被判成「写法变了」。
    segs = [
        {"id": m.group(1), "from": num(m.group(2)), "to": num(m.group(3))}
        for m in re.finditer(
            r'id:\s*"([A-Za-z0-9_-]+)".*?from:\s*([\w()\s]+?)\s*,\s*to:\s*([\w()\s]+?)\s*[,}]',
            seg_block)
    ]
    acc_block = grab(src, r"export const ACCENT_BLOCKS[^=]*=\s*\[(.*?)\] as const;", "ACCENT_BLOCKS")
    acc = [(num(a), num(b))
           for a, b in re.findall(r"\[\s*([\w()\s]+?),\s*([\w()\s]+?)\s*\]", acc_block)]

    n_seg_lines = len(re.findall(r'id:\s*"', seg_block))
    if len(segs) != n_seg_lines or not segs:
        raise SystemExit(f"FAIL: SEGMENTS 有 {n_seg_lines} 行，只解析出 {len(segs)} 条 —— "
                         f"正则跟不上写法了，脚本在空转")
    n_acc_pairs = acc_block.count("[")
    if len(acc) != n_acc_pairs or not acc:
        raise SystemExit(f"FAIL: ACCENT_BLOCKS 有 {n_acc_pairs} 组，只解析出 {len(acc)} 组 —— "
                         f"正则跟不上写法了，脚本在空转")
    return {"fps": fps, "dur": dur, "segs": segs, "acc": acc}


def frames_1fps(path: Path, width: int = 160) -> list[np.ndarray]:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"fps=1,scale={width}:-1",
         "-f", "image2pipe", "-vcodec", "ppm", "-"],
        capture_output=True).stdout
    out, i = [], 0
    while i < len(raw):
        j, hdr = i + 2, []
        while len(hdr) < 3:
            while raw[j] in b" \t\r\n":
                j += 1
            s = j
            while raw[j] not in b" \t\r\n":
                j += 1
            hdr.append(int(raw[s:j]))
        j += 1
        w, h, _ = hdr
        n = w * h * 3
        out.append(np.frombuffer(raw[j:j + n], dtype=np.uint8).reshape(h, w, 3))
        i = j + n
    return out



# 上屏文案的硬纪律。这几条是用手审出来的，手审只管一次，所以搬进来变成机器检查。
# 具体禁什么由你的品牌规范定 —— 下面这几条（em-dash、CJK、逗号堆叠、
# not-X-but-Y 对偶）是常见的几类，按需增删。
def _find_film_tsx(d: Path) -> Path:
    """合成树的入口 .tsx。

    不能用 glob 取「第一个」—— 文件系统顺序不确定，取到 prims.tsx 之类的
    就会去读一个根本没有布局常量的文件，然后报「写法变了」。
    按名字挑，挑不出来就取最大的那个（入口通常最长）。
    """
    cands = sorted(d.glob("*.tsx"))
    if not cands:
        raise SystemExit(f"FAIL: {d} 下没有 .tsx，找不到合成树入口")
    named = [p for p in cands if "film" in p.stem.lower()]
    return max(named or cands, key=lambda p: p.stat().st_size)


FILM_TSX = _find_film_tsx(VIDEO / "src" / _SUB)

# 逗号豁免从**项目的 copy.ts** 里读，不写在这个脚本里 ——
# 豁免哪一条是项目的事（比如片子里引用了用户自己打的一整句话，那是引用，
# 不是你的口吻），脚本这一层不该知道任何项目的细节。
#
# 在 copy.ts 里这样写：
#   export const COMMA_EXEMPT = {
#     prompt: "逐字引用用户输入，是他的话不是我们的口吻",
#   } as const;
#
# 必须逐条写明理由：没有理由的豁免下次就会被当成默认。
def read_comma_exempt(csrc: str) -> dict[str, str]:
    blk = re.search(r"COMMA_EXEMPT\s*=\s*\{(.*?)\}", csrc, re.S)
    if not blk:
        return {}
    out = {}
    for k, v in re.findall(r"(\w+)\s*:\s*\"([^\"]*)\"", blk.group(1)):
        out[k] = v
    return out


def display_strings(csrc: str) -> list[tuple[str, str]]:
    """copy.ts 里会上屏的字符串，返回 (归属的 key, text)。

    两种写法都要收：
      key: L("text", "src")                  —— 顶层条目
      steps: [ L("text", "src"), ... ]       —— 数组里的条目，没有自己的 key
    第一版只认第一种，33 处 L( 里静静漏掉了 13 处（venues/watch/steps 全部），
    那些字从来没被查过 em-dash 和逗号。所以这里改成扫所有 L(，
    再按位置归到最近的那个 key 上。
    """
    out = []
    keys = [(m.start(), m.group(1)) for m in re.finditer(r"^\s{2}(\w+):", csrc, re.M)]
    for m in re.finditer(r'L\(\s*\n?\s*"((?:[^"\\]|\\.)*)"'
                         r'(?:\s*\+\s*\n?\s*"((?:[^"\\]|\\.)*)")*', csrc):
        text = m.group(1) + (m.group(2) or "")
        owner = "?"
        for pos, k in keys:
            if pos < m.start():
                owner = k
            else:
                break
        out.append((owner, text))
    pw = re.search(r"painWall:\s*\[(.*?)\] as const", csrc, re.S)
    if pw:
        for t in re.findall(r'"([^"]+)"', pw.group(1)):
            out.append(("painWall", t))
    return out


#: 文案纪律的默认值。四条里 notXButY 是通用的反 AI 腔规则，
#: 另外三条是**某个品牌的选择**（禁 em-dash、上屏不出现中文、不堆逗号）。
#: 项目不认同就在自己的 copy.ts 里关掉，而不是改这个脚本：
#:     export const COPY_RULES = { emDash: false } as const;
COPY_RULE_DEFAULTS = {"emDash": True, "cjk": True, "commaPileup": True, "notXButY": True}


def read_copy_rules(csrc: str) -> dict:
    """项目可以关掉其中几条。关掉哪条是项目的事，不是这个脚本的事。"""
    rules = dict(COPY_RULE_DEFAULTS)
    m = re.search(r"export const COPY_RULES\s*=\s*\{(.*?)\}", csrc, re.S)
    if m:
        for k, v in re.findall(r"(\w+)\s*:\s*(true|false)", m.group(1)):
            if k not in rules:
                raise SystemExit(f"FAIL: copy.ts 的 COPY_RULES 里有不认识的开关 {k!r}，"
                                 f"可选：{', '.join(rules)}")
            rules[k] = (v == "true")
    return rules


def check_copy_discipline(csrc: str) -> list[str]:
    bad = []
    exempt = read_comma_exempt(csrc)
    strings = display_strings(csrc)

    # 空转自检。只判「一条都没有」不够 —— painWall 那一路还活着的时候，
    # L() 那一路正则就算挂了，列表也非空，检查会静静地失效并报绿。
    # 所以两路分别对账：解析到的 L() 条数必须等于文件里 L( 的出现次数。
    n_calls = len(re.findall(r"\bL\(", csrc))
    n_parsed = len([1 for k, _ in strings if k != "painWall"])
    if n_calls == 0 or n_parsed == 0:
        return ["copy.ts 的 L(...) 一条都没解析到 —— 正则挂了，这一组检查在空转"]
    if n_parsed != n_calls:
        return [f"copy.ts 有 {n_calls} 处 L(...)，只解析出 {n_parsed} 条 —— "
                f"正则跟不上写法了，漏掉的那些没被检查"]
    # painWall 是**某一种结构**（叙事式的摩擦轰炸墙）才有的东西，不是每支片子都有。
    # 原来无条件要求它存在，于是没有这一段的片子一律判红。
    # 空转自检该管的是「声明了却解析不到」，不是「必须声明」。
    if "painWall:" in csrc and not any(k == "painWall" for k, _ in strings):
        return ["copy.ts 声明了 painWall，却一条都没解析到 —— 正则挂了，这一组检查在空转"]

    rules = read_copy_rules(csrc)
    for key, t in strings:
        if rules["emDash"] and ("—" in t or "–" in t):
            bad.append(f"copy.{key} 含 em-dash：{t[:48]}")
        if rules["cjk"] and re.search(r"[\u4e00-\u9fff]", t):
            bad.append(f"copy.{key} 含中文（上屏不出现中文）：{t[:48]}")
        if rules["commaPileup"] and t.count(",") >= 2 and key not in exempt:
            bad.append(f"copy.{key} 逗号堆叠 {t.count(',')} 个：{t[:48]}")
        if rules["notXButY"] and re.search(r"\bnot\b[^.]{0,40}\bbut\b", t, re.I):
            bad.append(f"copy.{key} 用了 not-X-but-Y 对偶：{t[:48]}")
    return bad


def check_no_hardcoded_copy(csrc: str) -> list[str]:
    """上屏的字必须来自 copy.ts。

    起因：COPY.featureB 写了 src、过了「每条都有 src」的检查，但它根本没上屏 ——
    真正渲染的是 LaunchFilm.tsx 里硬编码的 " steps. One sentence."。
    只验 copy.ts 自己，等于 gate 没读它真正该读的那份输入。
    """
    bad = []
    fsrc = FILM_TSX.read_text(encoding="utf-8")
    fsrc = re.sub(r"/\*.*?\*/", "", fsrc, flags=re.S)      # 注释里的字不算上屏

    # (a) JSX 里出现的字符串字面量 {"..."}，只要像人话就必须来自 copy.ts
    for m in re.finditer(r'\{"([^"]{2,})"\}', fsrc):
        t = m.group(1)
        if re.search(r"[A-Za-z]", t) and t.strip():
            bad.append(f"LaunchFilm.tsx 硬编码了上屏文案 {t!r} —— 必须放进 copy.ts 并带 src")

    # (b) copy.ts 里定义了却没人用的条目（死文案）
    keys = re.findall(r"^\s{2}(\w+):\s*(?:L\(|\[)", csrc, re.M)
    for k in keys:
        if f"COPY.{k}" not in fsrc:
            bad.append(f"copy.{k} 定义了却没上屏（死文案）—— 要么用它，要么删掉")
    if not keys:
        bad.append("copy.ts 的条目名一个都没解析到 —— 正则挂了，死文案检查在空转")
    return bad



# 安全区检查。
#
# 这一组的由来值得写下来：成片里有两处内容被画面边缘切断（图表的跟随读数、
# 滑入面板里的标题），都是人工看片发现的 —— 说明当时少了一整类检查。
#
# 我先写了一个基于像素的出血检测（找安全区里的高频边缘），迭代了五轮，
# 最后**撤掉了**：它既有稳定的假阳性（缩放抗锯齿在画面最边留的 1px 接缝、
# 滑入面板自己的边界），又没通过自己的变异测试（把图表读数的夹边界去掉，
# 它不报警）。一个既喊狼来了又抓不到目标的 gate 比没有更糟。
#
# 换成房屋范式的做法：**从源码里读出几何，按帧重算，断言它留在安全区内**
# （check_gain_frames.ts 就是这么查涨幅徽章的）。覆盖面窄一些，但它是确定性的，
# 而且确实能抓到它要抓的那个 bug。
SAFE_MARGIN_PX = 40          # 画面四周的安全区宽度


def _num(src: str, pattern: str, what: str) -> float:
    m = re.search(pattern, src)
    if not m:
        raise SystemExit(f"FAIL: 没能从 LaunchFilm.tsx 读出 {what} —— "
                         f"写法变了，安全区检查的结论不再可信")
    return float(m.group(1))


def check_safe_area(film: dict) -> list[str]:
    """会动的元素，按帧重算它的边界，断言不出安全区。

    目前覆盖图表的跟随读数 —— 它是片子里唯一横向跑满全宽的元素，
    也是实际出过血的那个。新增会动的元素时把它加进来。
    """
    bad: list[str] = []
    src = FILM_TSX.read_text(encoding="utf-8")
    if "READOUT_W" not in src:
        # 这一组检查的是「横向跑满全宽的跟随元素」，不是每支片子都有。
        # 没有就**大声说这一组没检查任何东西** —— 静悄悄跳过的检查等于没有检查。
        raise _NothingToCheck(
            "安全区：这支片子里没有横向跑动的跟随元素（源码里没有 READOUT_W），"
            "这一组**没有检查任何东西**。有这类元素时把它的夹持表达式加进 check_safe_area")
    base_w = _num(src, r"const BASE_W = (\d+)", "BASE_W")
    readout_w = _num(src, r"const READOUT_W = (\d+)", "READOUT_W")
    chart_left = _num(src, r"chartW = BASE_W \* ([\d.]+)", "chartW 比例") * base_w
    # 读数的 left 表达式必须是夹住的；把源码里的那个 Math.min 解出来验
    clamp = re.search(r"left: Math\.min\(BASE_W \* ([\d.]+) \+ chartW \* chartGrow \+ (\d+),\s*"
                      r"BASE_W - READOUT_W - (\d+)\)", src)
    if not clamp:
        return ["图表跟随读数的 left 没有夹住右边界 —— "
                "曲线长到最右时整条读数会被画面裁掉（观众看到 'in the last hou'）"]
    off_left = float(clamp.group(1)) * base_w
    gap = float(clamp.group(2))
    margin = float(clamp.group(3))
    if margin < SAFE_MARGIN_PX:
        bad.append(f"图表读数的右安全区只有 {margin:.0f}px，少于 {SAFE_MARGIN_PX}px")
    # 按帧重算：chartGrow 0 -> 1
    for i in range(101):
        grow = i / 100
        x = min(off_left + chart_left * grow + gap, base_w - readout_w - margin)
        if x + readout_w > base_w - SAFE_MARGIN_PX + 1:
            bad.append(f"chartGrow={grow:.2f} 时读数右边缘到 {x + readout_w:.0f}px，"
                       f"超出安全区（画面宽 {base_w:.0f}，安全区留 {SAFE_MARGIN_PX}px）")
            break
    return bad


_FRAME_CACHE: dict = {}


def _frames_1fps(mp4: Path, width: int = 160):
    """带缓存的取帧。注意调的是无下划线那个，别写成自己。"""
    key = (mp4, width)
    if key in _FRAME_CACHE:
        return _FRAME_CACHE[key]
    fs = frames_1fps(mp4, width)
    _FRAME_CACHE[key] = fs
    return fs


def main() -> int:
    mp4 = Path(sys.argv[1]) if len(sys.argv) > 1 else VIDEO / "out" / "launch_preview.mp4"
    if not mp4.exists():
        print(f"FAIL: 找不到成片 {mp4}。先跑：npx remotion render LaunchFilm {mp4} --scale=0.5")
        return 1

    print(f"项目: {VIDEO}")          # 量错项目时，这一行就是唯一的线索
    film = read_film()
    bad: list[str] = []

    # 1) 段落必须首尾相接、覆盖全长
    segs = film["segs"]
    if segs[0]["from"] != 0:
        bad.append(f"第一段不是从 0 开始：{segs[0]['from']}")
    if segs[-1]["to"] != film["dur"]:
        bad.append(f"最后一段结束于 {segs[-1]['to']}，DURATION 是 {film['dur']}")
    for a, b in zip(segs, segs[1:]):
        if a["to"] != b["from"]:
            bad.append(f"段落有缝：{a['id']} 到 {a['to']}，{b['id']} 从 {b['from']} 起")

    # 2) 成片时长
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", str(mp4)], capture_output=True, text=True).stdout.strip()
    got, want = float(probe), film["dur"] / film["fps"]
    if abs(got - want) > 0.10:
        bad.append(f"成片时长 {got:.2f}s，film.ts 算出来是 {want:.2f}s")

    # 3) 逐秒主导色 vs ACCENT_BLOCKS
    fs = _frames_1fps(mp4)
    declared = lambda t: any(a <= t * film["fps"] < b for a, b in film["acc"])  # noqa: E731
    home_rgb, accent_rgb = read_field_colours()
    mism = []
    for t, fr in enumerate(fs):
        g = fr.reshape(-1, 3).astype(float)
        # 每个像素归到「离哪个色场底色更近」，再看哪一场占多数。
        # 原来是把某个品牌的柠檬绿和墨黑**写死在这里**，换个亮底的片子
        # 两个判据都不触发，每一秒都判成 mixed —— 全片红，而片子是对的。
        d_home = np.abs(g - home_rgb).sum(axis=1)
        d_acc = np.abs(g - accent_rgb).sum(axis=1)
        acc_share = float((d_acc < d_home).mean())
        got_f = "accent" if acc_share > 0.55 else ("home" if acc_share < 0.45 else "mixed")
        want_f = "accent" if declared(t) else "home"
        if got_f != want_f:
            mism.append((t, got_f, want_f))

    # 色块边界那一秒豁免。两个理由，都不是为了让检查好看：
    #  1) ref01 自己在 t=10 也是 mixed —— 推穿按钮盖住色场的那一刻本来就是过渡态。
    #  2) 边界落在某一秒的中间时，1 秒采样取到的是切换前还是切换后是掷硬币。
    #     例：out(864)=692 帧 = 23.07s，而 t=23 取的是第 690/691 帧。
    # 所以边界那一秒**无论测到什么**都豁免，非边界秒一律不豁免。
    edges = {int(x / film["fps"]) for pair in film["acc"] for x in pair}
    edges |= {int(x / film["fps"]) - 1 for pair in film["acc"] for x in pair}
    hard = [m for m in mism if m[0] not in edges]
    for t, g_, w_ in hard:
        bad.append(f"第 {t}s 主导色是 {g_}，film.ts 声明的是 {w_}")

    share = sum(b - a for a, b in film["acc"]) / film["dur"]
    # 32% 是**一条参考片**的测量值，不是这支片子的声明。
    # 拿它当通过条件，等于把其中一条已知解当成了普遍规则 —— 而 SKILL.md §3
    # 的整个论点是结构要从处境推。所以这里只提示，偏离由人判断（偏两次才该换结构）。
    notes: list[str] = []
    if abs(share - REF01_ACCENT_SHARE) > SHARE_TOLERANCE:
        notes.append(f"accent 占比 {share*100:.1f}%，参考片实测 {REF01_ACCENT_SHARE*100:.1f}% "
                     f"（差 {abs(share - REF01_ACCENT_SHARE)*100:.0f}pp）。不判红：那是那条参考的值，"
                     f"不是这支片子的声明。但**同一结构被迫偏离两次就该换结构**（SKILL.md §六件事 #5）")

    # 4) copy.ts 里每条文案都要有 src
    csrc = COPY_TS.read_text(encoding="utf-8")
    calls = re.findall(r"L\(\s*(.+?)\s*\)(?=,|\s*as const|\s*\n)", csrc, re.S)
    if not calls:
        bad.append("copy.ts 里一条 L(...) 都没解析到 —— 正则挂了，脚本在空转")
    for c in calls:
        if c.count('"') < 2 or "," not in c:
            bad.append(f"copy.ts 有一条没带 src 的文案：{c[:60]}")

    bad += check_copy_discipline(csrc)
    bad += check_no_hardcoded_copy(csrc)
    ran_safe_area = True
    try:
        bad += check_safe_area(film)
    except _NothingToCheck as e:
        ran_safe_area = False
        notes.append(str(e))

    for n in notes:
        print("  注意:", n)
    # 结论行只许说**真跑过的那几组**。上面那条「没有检查任何东西」都打出来了，
    # 结论行还写「动元素留在安全区内」，就是在为一组没跑过的检查背书 ——
    # 这正是这个脚本自己在防的那类错。
    safe_line = "动元素留在安全区内" if ran_safe_area else "安全区那一组**没有检查任何东西**（见上）"
    if bad:
        print(f"FAIL ({len(bad)}):")
        for x in bad:
            print("  -", x)
        return 1
    print(f"OK: {len(segs)} 段首尾相接覆盖 {film['dur']} 帧 / {want:.2f}s；"
          f"{len(fs)} 秒主导色全部符合 film.ts（{len(mism)} 秒落在色块边界，已豁免）；"
          f"accent 占比 {share*100:.1f}%（ref01 {REF01_ACCENT_SHARE*100:.1f}%）；"
          f"{len(calls)} 条文案都带 src；{safe_line}。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
