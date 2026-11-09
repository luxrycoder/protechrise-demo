const K = 1;
export const C30 = 0.866;
export const P = (x: number, y: number, z = 0): [number, number] => [(x - y) * C30 * K, (x + y) * 0.5 * K - z * K];
export const pts = (l: Array<[number, number]>, cx: number, cy: number) => l.map(([x, y]) => `${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`).join(" ");
