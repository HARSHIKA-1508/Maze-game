export const POWER_TYPES = { SPEED: "speed", FREEZE: "freeze", REVEAL: "reveal" };

export function spawnPowerups(grid, count = 3) {
  const n = grid.length;
  const list = [];
  let tries = 0;
  while (list.length < count && tries < 5000) {
    const r = Math.floor(Math.random() * (n - 2)) + 1;
    const c = Math.floor(Math.random() * (n - 2)) + 1;
    if (grid[r][c] === 0 && !list.some((p) => p.r === r && p.c === c)) {
      const types = Object.values(POWER_TYPES);
      const type = types[Math.floor(Math.random() * types.length)];
      list.push({ r, c, type });
    }
    tries++;
  }
  return list;
}
