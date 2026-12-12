/** Normalized method-decision coordinates; all inputs use percent units. */
export function normalizedSigmaPoint(tea: number, bias: number, cv: number) {
  if (![tea, bias, cv].every(Number.isFinite) || tea <= 0 || cv <= 0) return null;
  const x = (cv / tea) * 100;
  const y = (Math.abs(bias) / tea) * 100;
  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

/** Standard normal CDF. A&S 7.1.26 erf approximation, absolute error < 1.5e-7. */
export function normalCdf(z: number) {
  if (!Number.isFinite(z)) throw new Error('z phải là số hữu hạn.');
  if (z === 0) return 0.5;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return (1 + Math.sign(z) * erf) / 2;
}

/**
 * P(reject) for a standalone, two-sided 1:Ls rule in one run (R=1).
 * N independent standard-normal QC measurements, all shifted by delta SD;
 * reject if any measurement is outside [-L,L]. No multirule/look-back model.
 */
export function singleRuleRejection(limit: number, n: number, delta: number) {
  if (!Number.isFinite(limit) || limit <= 0 || !Number.isInteger(n) || n < 1 || n > 100 || !Number.isFinite(delta)) {
    throw new Error('Giới hạn phải dương, N là số nguyên 1–100 và độ dịch phải hữu hạn.');
  }
  const within = Math.max(0, Math.min(1, normalCdf(limit - delta) - normalCdf(-limit - delta)));
  return 1 - within ** n;
}
