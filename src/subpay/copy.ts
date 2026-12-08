export const INTRO = "Introducing";
export const OPEN = { l1: "Pay with your", l2: "balance", claim: "Pro, paid from the USDT you already hold." } as const;
export const TITLES = {
    ask: ["One message", "does the upgrade"],
    plan: ["Pick Pro", "$99 a month"],
    confirm: ["Paid on chain", "Pro is on"],
} as const;
export const CHAT = {
    prompt: "Help me upgrade to the Pro subscription and use the assets on my chain.",
    thinking: "Thinking",
    lines: ["Checked your current portfolio balances", "Total value: $100.28", "USDT: 99.95  [BNB Chain]", "USDC: 0.47  [Hyperliquid]"],
    card: { title: "Upgrade plan", sub: "More AI chats. Run more Agents.", btn: "View plans" },
    ask: "Ask Mojo",
} as const;
export const PLANS = {
    h1: "trade by intent. meet your mojo",
    monthly: "Monthly", annual: "Annual  Save 20%",
    tiers: [
        { name: "Starter", price: "$29", agents: "3 Agent" },
        { name: "Pro", price: "$99", agents: "15 Agent" },
        { name: "Max", price: "$399", agents: "50 Agent" },
    ],
    btn: "Upgrade",
} as const;
export const BILL = {
    plan: "Subscribe Pro (Monthly)", amount: "$99.00",
    method: "Wallet balance", available: "Available: $99.95 USDT", card: "Card",
    renew: "Auto-renew", renewSub: "$99.00 every month, same payment method",
    btn: "Subscribe and pay $99.00",
} as const;
export const RESUME = { title: "Resume payment", notice: "Payment permission enabled. Starting the payment now.", btn: "Payment permission enabled" } as const;
export const DETAILS = {
    title: "Payment details", plan: "Pro · Monthly", amount: "$99.00",
    paying: "Paying", completed: "Completed",
    rows: [["Payment method", "Wallet balance"], ["Confirmed", "$"], ["Remaining due", "$"]] as const,
    records: "Payment records", rec: "USDT · BNB Chain", qty: "99", awaiting: "Awaiting deposit", confirmed: "Confirmed",
    activated: "Pro membership activated",
} as const;
export const MEMBER = {
    title: "My Membership", current: "Current plan", plan: "Pro", upgrade: "Upgrade",
    agents: "Running Agents", agentsV: "0/15",
    sub: "Subscription", rows: [["Change plan", "Annual  Save 20%"], ["Payment method", "Wallet balance"]] as const,
} as const;
export const TAIL = { a: "say it", b: "once", c: "and the", d: "balance does the rest" } as const;
export const NAME = { feat: "pay with your balance", now: "now on" } as const;
export const COINS = [
    { t: "USDT", bg: "#26A17B" }, { t: "USDC", bg: "#2775CA" }, { t: "BNB", bg: "#F3BA2F" }, { t: "ETH", bg: "#627EEA" }, { t: "USDT", bg: "#26A17B" }, { t: "SOL", bg: "#9945FF" },
] as const;
