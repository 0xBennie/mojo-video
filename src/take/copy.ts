export const TAKE = "NVDA rips after earnings.";
export const OTHER_TAKES = ["Apple is a value stock now.", "TSLA to $600 by summer.", "The Fed cuts in December.", "Chips are the new oil."] as const;
export const TAKE_LOGO = { src: "take/logos/nvidia-eye.svg", tag: "$NVDA" } as const;
export const OTHER_LOGOS = [{ src: "take/logos/apple.svg", tag: "$AAPL" }, { src: "take/logos/tesla-t.svg", tag: "$TSLA" }, null, null] as const;
export const EVERYONE = "Everyone has a take.";
export const REPLY = "ok but who's watching it after the bell?";
export const GREETING = "Hi, what would you like to invest in today?";
export const PROMPT = "Watch NVDA into earnings. Ping me if it moves 5% in a day, and tell me why.";
export const STEPS = ["Found the next earnings date", "Checked NVDA on Hyperliquid", "Pulled 1-hour candles", "Built NVDA Earnings Watch"] as const;
export const ANSWER = "NVDA Earnings Watch is ready. It places no trades.";
export const CARD = { label: "Monitor Agent", title: "NVDA Earnings Watch", sub: "Time plan · Scheduled check · Alert only" } as const;
export const RULES = ["Checks every 10 minutes", "Alerts on a 5% move in a day", "Tells you why it moved"] as const;
export const CALLBACK = ["Your take.", "Now an agent."] as const;
export const SLEEP = ["Go to sleep.", "MOJO keeps watch."] as const;
export const ORBIT_LINE = "US stocks." as const;
export const ORBIT_PILL = "One chat." as const;
export const ORBIT_LOGOS = [
    { f: "nvidia-eye", kind: "icon" }, { f: "apple", kind: "icon" }, { f: "tesla-t", kind: "icon" }, { f: "google", kind: "icon" },
    { f: "microsoft", kind: "icon" }, { f: "amazon", kind: "icon" }, { f: "meta", kind: "icon" }, { f: "netflix", kind: "icon" },
    { f: "amd", kind: "word" }, { f: "oracle", kind: "word" }, { f: "palantir", kind: "word" }, { f: "broadcom", kind: "word" },
    { f: "coreweave", kind: "word" }, { f: "micron", kind: "word" }, { f: "skhynix", kind: "word" }, { f: "uber", kind: "word" },
    { f: "robinhood", kind: "word" },
] as const;
