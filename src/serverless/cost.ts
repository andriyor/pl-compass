// AWS Lambda list prices, us-east-1, from https://aws.amazon.com/lambda/pricing/ (checked December 2026).
export const LAMBDA = {
  perRequest: 0.2 / 1e6,
  perGbSecond: { x86: 0.0000166667, arm: 0.0000133334 },
  freeRequests: 1e6,
  freeGbSeconds: 400_000,
};
export type Usage = { requests: number; ms: number; mb: number; arch: "x86" | "arm" };

// Monthly bill for one function after the free tier; duration is billed per millisecond, rounded up.
export function lambdaMonthly(u: Usage) {
  const gbSeconds = u.requests * (Math.ceil(u.ms) / 1000) * (u.mb / 1024);
  const requests = Math.max(0, u.requests - LAMBDA.freeRequests) * LAMBDA.perRequest;
  const compute = Math.max(0, gbSeconds - LAMBDA.freeGbSeconds) * LAMBDA.perGbSecond[u.arch];
  return { gbSeconds, requests, compute, total: requests + compute };
}

// Requests a month at which Lambda costs as much as an always-on server; the bill only grows with requests.
export function breakEven(u: Omit<Usage, "requests">, serverMonthly: number) {
  let lo = 0;
  let hi = 1e13;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (lambdaMonthly({ ...u, requests: mid }).total < serverMonthly) lo = mid;
    else hi = mid;
  }
  return hi;
}
