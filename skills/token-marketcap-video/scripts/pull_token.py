#!/usr/bin/env python3
"""拉 DexScreener + GeckoTerminal，产出 Remotion 用的 chart-ready JSON。
可重复运行 —— 每天跑一次就能出当天的新片。
用法: python3 scripts/pull_token.py <token_ca> [--out data/token.json]
"""
import json, sys, subprocess, datetime, argparse, time

DEX = "https://api.dexscreener.com/latest/dex/tokens/{}"
# token 必须传合约地址：GeckoTerminal 对某些池把 base/quote 认反，传 "base" 会
# 拿回 quote 币自己的美元价（牛来/QQQB 池就返回了 QQQB 的 $711）。传地址才对。
GT  = ("https://api.geckoterminal.com/api/v2/networks/{}/pools/{}/ohlcv/hour"
       "?aggregate=1&limit=1000&currency=usd&token={}")
STABLES = {"USDT", "USDC", "BUSD", "DAI", "FDUSD", "USD1", "TUSD", "USDE"}
MIN_LIQ = 10_000   # 流动性太低的池报价全是噪音
MAX_POOLS = 6      # 老币能有几十个池，全拉一遍必被限流；覆盖度上也没有增益

def get(url):
    # 走 curl：python.org 版 Python 的 SSL 证书链常年不全，curl 用系统钥匙串，稳
    r = subprocess.run(["curl", "-sSL", "--max-time", "30",
                        "-H", "Accept: application/json",
                        "-H", "User-Agent: token-marketcap-video/1.0", url],
                       capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"curl exit {r.returncode}: {r.stderr.strip()[:160]}")
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        # 限流的返回体不是 JSON。裸抛 KeyError('data') 等于没有诊断信息。
        raise RuntimeError(f"non-JSON response: {r.stdout.strip()[:160]!r}")


def ohlcv_of(chain, addr, ca, tries=3):
    """GeckoTerminal 免费档限流很紧，撞上 429 退避重试而不是直接丢掉这个池。"""
    for n in range(tries):
        resp = get(GT.format(chain, addr, ca))
        if "data" in resp:
            return resp["data"]["attributes"]["ohlcv_list"]
        blob = json.dumps(resp, ensure_ascii=False)
        if "429" in blob and n < tries - 1:
            time.sleep(2.5 * (n + 1))
            continue
        raise RuntimeError(f"API error: {blob[:160]}")
    raise RuntimeError("rate limited after retries")

def nice_ceil(v):
    """向上取整到好看的刻度上限。"""
    if v <= 0: return 1.0
    import math
    mag = 10 ** math.floor(math.log10(v))
    for m in (1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10):
        if v <= m * mag: return m * mag
    return 10 * mag

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ca")
    ap.add_argument("--out", default="data/token.json")
    ap.add_argument("--name", help="覆盖显示名（链上是中文、但账号是英文的时候用）")
    ap.add_argument("--symbol", help="覆盖显示 ticker")
    a = ap.parse_args()

    pairs = (get(DEX.format(a.ca)).get("pairs") or [])
    if not pairs:
        sys.exit("no pairs found for " + a.ca)
    # 按合约地址取价，所有够格的池都能用（币最早的池往往不是稳定币池）。
    # 换算对不对由下面每池的闸门验，不靠 quote 币种来赌。
    liq = lambda x: (x.get("liquidity") or {}).get("usd") or 0
    stable = [x for x in pairs if liq(x) >= MIN_LIQ]
    if not stable:
        sys.exit("no pair above liquidity floor")
    p = max([x for x in stable
             if (x.get("quoteToken") or {}).get("symbol", "").upper() in STABLES] or stable,
            key=liq)                              # supply 用稳定币主池的报价来定
    chain, pool = p["chainId"], p["pairAddress"]
    base = p["baseToken"]
    price_now = float(p["priceUsd"])
    mcap_now = float(p.get("marketCap") or p.get("fdv") or 0)
    supply = mcap_now / price_now if price_now else 0

    # 只用主池会砍掉币的前半生：主池常常是后来才建的那个大池。把所有够格的
    # 稳定币池合并，同一小时取成交量大的那个。
    # 选池要同时顾两头：流动性大的报价可信，创建早的才盖得住币的前半生。
    # 两边各取几个，去重后封顶 MAX_POOLS。
    by_liq = sorted(stable, key=liq, reverse=True)
    by_age = sorted(stable, key=lambda x: x.get("pairCreatedAt") or 1 << 62)
    picked, seen = [], set()
    for q in by_age[:2] + by_liq:
        if q["pairAddress"] in seen:
            continue
        seen.add(q["pairAddress"])
        picked.append(q)
        if len(picked) >= MAX_POOLS:
            break

    merged, used, errs = {}, [], []
    for n, q in enumerate(picked):
        addr = q["pairAddress"]
        if n:
            time.sleep(0.9)           # GeckoTerminal 免费档会限流
        try:
            bars = ohlcv_of(chain, addr, a.ca)
        except Exception as e:
            errs.append(f"{addr[:10]}: {e}")
            print(f"  skip {addr[:10]} — {e}", file=sys.stderr); continue
        bars = sorted(bars)
        if not bars: continue
        # 每个池各自过闸门：末根收盘必须对得上这个池自己的现价
        qp = price_now   # 都换算成了这个币的美元价，一律对主池现价
        drift_q = abs(bars[-1][4] / qp - 1) if qp else 1
        if drift_q > 0.15:
            print(f"  skip {addr[:10]}: unit mismatch {bars[-1][4]:.6g} vs {qp:.6g}", file=sys.stderr)
            continue
        used.append({"pool": addr, "quote": q["quoteToken"]["symbol"],
                     "liq": round(liq(q)), "bars": len(bars)})
        for t, o, h, l, c, v in bars:
            t = int(t)
            if t not in merged or v > merged[t][1]:
                merged[t] = (c, v)
    if not merged:
        sys.exit("no usable USD-denominated candles.\n  " + "\n  ".join(errs))
    ohlcv = [(t, merged[t][0], merged[t][0], merged[t][0], merged[t][0], merged[t][1])
             for t in sorted(merged)]
    pts = [{"t": int(t), "mc": round(c * supply, 2)} for t, o, h, l, c, v in ohlcv]
    # 口径必须和画出来的曲线一致：曲线是收盘价，ATH/ATL 就用收盘价，
    # 否则标记点会浮在曲线外侧。顺带这个口径更保守。
    ath_p = max(pts, key=lambda q: q["mc"])
    atl_p = min(pts, key=lambda q: q["mc"])
    ath_t, ath = ath_p["t"], ath_p["mc"]
    atl_t, atl = atl_p["t"], atl_p["mc"]

    # 闸门：K 线最后一根收盘价必须对得上 DexScreener 现价，否则计价单位就是错的。
    last_close = ohlcv[-1][4]
    drift = abs(last_close / price_now - 1) if price_now else 1
    if drift > 0.15:
        sys.exit(f"price unit mismatch: ohlcv close {last_close:.6g} vs "
                 f"dexscreener {price_now:.6g} (drift {drift:.1%}). "
                 f"pool {pool} quote={p['quoteToken']['symbol']} — refusing to write.")

    # 市值里程碑：按收盘价首次突破，且强制最小间隔避免药丸重叠
    # 覆盖 K → 百亿：小盘 meme 和蓝筹用同一套台阶，靠 min_gap 自动稀释
    steps = [1e3, 5e3, 10e3, 50e3, 100e3, 250e3, 500e3,
             1e6, 5e6, 10e6, 25e6, 50e6, 100e6, 250e6, 500e6,
             1e9, 2.5e9, 5e9, 10e9, 50e9, 100e9]
    span = pts[-1]["t"] - pts[0]["t"]
    min_gap = span * 0.08
    # 起点也算一个占位：LAUNCH 标记就钉在那儿，离它太近的台阶会跟它叠在一起
    milestones, last_t = [], pts[0]["t"]
    for s in steps:
        hit = next((q for q in pts if q["mc"] >= s), None)
        if hit and hit["t"] - last_t >= min_gap:
            milestones.append({"t": hit["t"], "mc": s,
                               "label": (f"${s/1e3:.0f}K" if s < 1e6
                                         else f"${s/1e6:.0f}M" if s < 1e9
                                         else f"${s/1e9:.1f}B")})
            last_t = hit["t"]

    out = {
        "meta": {
            # 显示名可覆盖，链上原值原样留着 —— 图上写英文不等于可以篡改事实
            "name": a.name or base["name"],
            "symbol": a.symbol or base["symbol"],
            "onchainName": base["name"], "onchainSymbol": base["symbol"],
            "ca": a.ca,
            "chain": chain, "dex": p.get("dexId"), "pool": pool,
            "supply": round(supply),
            "priceNow": price_now, "mcapNow": mcap_now,
            "liquidityUsd": (p.get("liquidity") or {}).get("usd"),
            "vol24h": (p.get("volume") or {}).get("h24"),
            "logo": (p.get("info") or {}).get("imageUrl"),
            "pools": used,
            "pulledAt": datetime.datetime.now(datetime.UTC).isoformat(timespec="seconds"),
            "source": "DexScreener + GeckoTerminal",
        },
        "range": {
            "t0": pts[0]["t"], "t1": pts[-1]["t"],
            "mcStart": pts[0]["mc"],
            "atl": {"t": atl_t, "mc": round(atl, 2)},
            "ath": {"t": ath_t, "mc": round(ath, 2)},
            "mcEnd": pts[-1]["mc"],
            "yMaxNice": nice_ceil(ath * 1.06),
            "gainAtlToAth": round(ath / atl - 1, 4),
            "gainAtlToNow": round(pts[-1]["mc"] / atl - 1, 4),
            "drawdownFromAth": round(pts[-1]["mc"] / ath - 1, 4),
        },
        "points": pts,
        "milestones": milestones,
        "events": [],   # 项目事件针，待填：{"t": <unix>, "label": "...", "icon": "..."}
    }
    with open(a.out, "w") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    d = lambda ts: datetime.datetime.fromtimestamp(ts, datetime.UTC).strftime("%m-%d %H:%M")
    m = out["meta"]; r = out["range"]
    tag = f"{m['name']} (${m['symbol']})"
    if m["name"] != m["onchainName"]:
        tag += f"  [链上: {m['onchainName']}/{m['onchainSymbol']}]"
    print(f"{tag}  {m['chain']}/{m['dex']}  supply {m['supply']:,}")
    for u in used:
        print(f"  pool {u['pool'][:10]}… /{u['quote']:5s} liq ${u['liq']:>10,}  {u['bars']} bars")
    print(f"{len(pts)} 点  {d(r['t0'])} → {d(r['t1'])}")
    fm = lambda v: f"${v/1e6:.2f}M" if v >= 1e6 else f"${v/1e3:.1f}K"
    print(f"起点 {fm(r['mcStart'])} @{d(r['t0'])}   ATL {fm(r['atl']['mc'])} @{d(r['atl']['t'])}   "
          f"ATH {fm(r['ath']['mc'])} @{d(r['ath']['t'])}   NOW {fm(r['mcEnd'])}")
    print(f"ATL→ATH +{r['gainAtlToAth']*100:,.0f}%   ATH→NOW {r['drawdownFromAth']*100:.0f}%   "
          f"yMax ${r['yMaxNice']/1e6:.0f}M")
    print(f"里程碑: " + "  ".join(f"{x['label']}@{d(x['t'])}" for x in out["milestones"]))
    print(f"→ {a.out}")

main()
