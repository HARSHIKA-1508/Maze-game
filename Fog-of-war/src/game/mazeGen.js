// recursive backtracker, returns grid[row][col] where 1=wall,0=path
export function generateMaze(n) {
  if (n % 2 === 0) n++;
  const grid = Array.from({ length: n }, () => Array(n).fill(1));
  const dirs = [
    [0, -2],
    [2, 0],
    [0, 2],
    [-2, 0]
  ];
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function inBounds(r, c) {
    return r > 0 && c > 0 && r < n - 1 && c < n - 1;
  }
  function carve(r, c) {
    grid[r][c] = 0;
    const ds = shuffle(dirs.slice());
    for (const [dr, dc] of ds) {
      const nr = r + dr,
        nc = c + dc;
      if (inBounds(nr, nc) && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  }
  carve(1, 1);
  return grid;
}
