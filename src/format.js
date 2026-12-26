export const money = n => '$' + Math.round(num(n)).toLocaleString('en-US')

export const num = (value, fallback = 0) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
