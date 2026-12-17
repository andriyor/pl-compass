// Alarm rules on a consumer's per-period metrics, as a metrics service evaluates them.
// A period with no messages publishes no datapoint (null), and every alarm here treats missing data as OK.
export type Period = { msgs: number; errors: number } | null;
export type State = "alarm" | "ok" | "nodata";

export type Traffic = "busy" | "uneven" | "quiet";
export type Failure = "none" | "burst" | "all" | "stop";

const TRAFFIC: Record<Traffic, number[]> = {
  busy: [120, 110, 130, 115, 125, 105, 120, 110, 130, 115, 125, 120],
  uneven: [120, 110, 40, 100, 90, 30, 25, 105, 95, 35, 115, 100],
  quiet: [0, 3, 0, 0, 8, 0, 2, 0, 0, 6, 0, 1],
};
const START = 2; // the failure starts in period 3
const BURST = 4; // the one bad period of a burst
const RETRIES = 8; // a stuck message is retried, so a failing consumer runs at least this often per period

export function periods(traffic: Traffic, failure: Failure): Period[] {
  return TRAFFIC[traffic].map((n, i) => {
    if (failure === "stop" && i >= START) return null;
    if (failure === "all" && i >= START)
      return { msgs: Math.max(n, RETRIES), errors: Math.max(n, RETRIES) };
    if (n === 0) return null;
    return { msgs: n, errors: failure === "burst" && i === BURST ? Math.min(n, 12) : 0 };
  });
}

export type Rule = {
  id: string;
  label: string;
  detail: string;
  breach: (p: { msgs: number; errors: number }) => boolean;
  periods: number;
  only?: Failure; // the one failure this alarm is meant to catch
};

export const RULES: Rule[] = [
  {
    id: "rate",
    label: "Error rate",
    detail: "> 2% for 2 periods, skipped under 50 messages",
    periods: 2,
    // Under the minimum the rate expression evaluates to 0, so a busy-then-quiet incident reads as healthy.
    breach: (p) => p.msgs >= 50 && p.errors >= 5 && p.errors / p.msgs > 0.02,
  },
  {
    id: "count1",
    label: "Error count",
    detail: "> 5 in 1 period",
    periods: 1,
    breach: (p) => p.errors > 5,
  },
  {
    id: "count2",
    label: "Error count",
    detail: "> 5 in 2 periods in a row",
    periods: 2,
    breach: (p) => p.errors > 5,
  },
  {
    id: "zero",
    label: "No messages",
    detail: "fewer than 1 message in a period",
    periods: 1,
    breach: (p) => p.msgs < 1,
    only: "stop",
  },
];

// M of M: alarm once the last `periods` all breach; a single healthy or missing period resolves it.
export function evaluate(rule: Rule, data: Period[]): State[] {
  return data.map((p, i) => {
    if (p == null) return "nodata";
    const window = data.slice(Math.max(0, i - rule.periods + 1), i + 1);
    return window.length === rule.periods && window.every((q) => q != null && rule.breach(q))
      ? "alarm"
      : "ok";
  });
}

export const fires = (states: State[]) =>
  states.filter((s, i) => s === "alarm" && states[i - 1] !== "alarm").length;

// good is null when the scenario is not one this alarm watches for.
export function verdict(
  rule: Rule,
  states: State[],
  failure: Failure,
): { text: string; good: boolean | null } {
  const n = fires(states);
  const broken = failure === "all" || failure === "stop";
  if (broken && rule.only && rule.only !== failure && n === 0)
    return { text: "not what it checks", good: null };
  if (broken && n === 0) return { text: "missed it", good: false };
  if (broken && n > 1)
    return { text: `fired ${n} times, resolved ${n - 1} times while still failing`, good: false };
  if (broken) return { text: "fired once and stayed on", good: true };
  if (n > 0) return { text: n === 1 ? "false alarm" : `${n} false alarms`, good: false };
  return { text: "stayed quiet", good: true };
}
