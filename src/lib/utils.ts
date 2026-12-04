export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
