const REC = "ScreenRecording_10-21-2026 23-46-37_1.mov";
export const TITLES = {
    hook: { parts: ["How Crowded", "Is BTC?"], src: `${REC} @10.5s Playbook 描述 “Score how crowded BTC is”` },
    open: { parts: ["Open", "Playbooks"], src: `${REC} @3.8s 输入框左侧按钮打开 Playbooks` },
    pick: { parts: ["Pick", "Crowding Score"], src: `${REC} @10.0s Research 里的 Crowding score` },
    send: { parts: ["Check The Coin.", "Send."], src: `${REC} @10.5s Make it yours · Coin BTC；@12.8s 发送` },
    think: { parts: ["MOJO Pulls", "90 Days Of Data"], src: `${REC} @25–33s “Retrieved 90 rows of data”` },
    result: { parts: ["48 / 100.", "Mid-Range."], src: `${REC} @42.5s “BTC crowding score: 48 / 100. That is mid-range.”` },
} as const;
