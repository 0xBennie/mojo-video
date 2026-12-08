export const FPS = 30;
export const LEN = { home: 300, outro: 105 } as const;
const OVERLAP = 12;
export const SC = {
    home: { from: 0, dur: LEN.home },
    outro: { from: LEN.home - OVERLAP, dur: LEN.outro },
} as const;
export const DURATION = SC.outro.from + LEN.outro;
export const BEAT = {
    eyes: 0,
    greet: 8,
    box: 22,
    card: 30,
    rows: [34, 38, 42, 46] as const,
    typeFrom: 60,
    typeTo: 160,
    cursorIn: 150,
    cursorAt: 176,
    click: 184,
    send: 192,
    think: 214,
    push: 276,
} as const;
