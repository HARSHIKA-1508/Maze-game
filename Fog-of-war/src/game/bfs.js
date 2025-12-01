export function bfs(grid, start, target) {
  const n = grid.length;
  const queue = [[start]];
  const seen = new Set([start.join(",")]);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];
  while (queue.length) {
    const path = queue.shift();
    const [r, c] = path[path.length - 1];
    if (r === target[0] && c === target[1]) return path;
    for (const [dr, dc] of dirs) {
      const nr = r + dr,
        nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < n && nc < n && grid[nr][nc] === 0 && !seen.has(`${nr},${nc}`)) {
        seen.add(`${nr},${nc}`);
        queue.push([...path, [nr, nc]]);
      }
    }
  }
  return null;
}
