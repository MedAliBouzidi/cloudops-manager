// Colors of the CloudOps Manager design (Figma: "CloudOps Manager - UI", first design)
export const colors = {
    ground: '#F3F5F9', // page background
    surface: '#FFFFFF', // cards, inputs, text on accent
    ink: '#14213D', // main text, sidebar, RAM chart line
    muted: '#5B6781', // secondary text
    line: '#DCE1EB', // borders, dividers, meter track
    accent: '#2F5BEA', // primary button, active nav, CPU chart line
    ok: '#137A52',
    okBg: '#E2F4EC',
    warn: '#9A5B00',
    warnBg: '#FFF1D6',
    bad: '#C4283C', // errors, chart threshold line
    badBg: '#FCE5E8',
    navMuted: '#A9B4CC', // inactive sidebar links
} as const;

export type ColorName = keyof typeof colors;

const ok = { color: colors.ok, background: colors.okBg };
const warn = { color: colors.warn, background: colors.warnBg };
const bad = { color: colors.bad, background: colors.badBg };

// Badge colors, keyed by the backend enum values
export const badgeColors = {
    serverStatus: { UP: ok, DOWN: bad, MAINTENANCE: warn },
    applicationStatus: { Running: ok, Deploying: warn, Stopped: warn, Failed: bad },
    alertStatus: { pending: bad, acknowledged: warn, resolved: ok },
    alertSeverity: { LOW: warn, MEDIUM: warn, HIGH: bad, CRITICAL: bad },
} as const;

// CPU/RAM meter fill, value in percent
export const usageColor = (value: number): string =>
    value > 90 ? colors.bad : value > 75 ? colors.warn : colors.ok;