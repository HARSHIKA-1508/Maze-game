import React from "react";

export default function Minimap({ grid, discovered, player, enemies, size }) {
  const miniSize = 4;
  const columns = `repeat(${size}, ${miniSize}px)`;
  return (
    <div style={{ width: Math.min(180, size * miniSize + 12), overflow: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: columns, gap: 1 }}>
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const disc = discovered[r] && discovered[r][c];
            let bg = "#000";
            if (disc) bg = cell === 1 ? "#444" : "#ddd";
            if (player.r === r && player.c === c) bg = "#1ec5a8";
            for (const en of enemies) {
              if (en.r === r && en.c === c) bg = "#ff6b6b";
            }
            return <div key={`${r}-${c}`} style={{ width: miniSize, height: miniSize, background: bg }} />;
          })
        )}
      </div>
    </div>
  );
}
