// Main Maze component: draws canvas and manages game state
import React, { useEffect, useRef, useState } from "react";
import { generateMaze } from "../game/mazeGen";
import { bfs } from "../game/bfs";
import { Player } from "../game/Player";
import { Enemy } from "../game/Enemy";
import { spawnPowerups, POWER_TYPES } from "../game/powerups";
import Minimap from "./Minimap";
import Controls from "./Controls";

import moveSnd from "../assets/sounds/move.mp3";
import alertSnd from "../assets/sounds/alert.mp3";
import powerSnd from "../assets/sounds/power.mp3";
import winSnd from "../assets/sounds/win.mp3";
import loseSnd from "../assets/sounds/lose.mp3";

export default function Maze() {
  const SIZE = 31; // odd recommended
  const CELL = 18;
  const VIS_RADIUS = 4;

  // refs & state
  const canvasRef = useRef(null);
  const audio = useRef({});
  const [grid, setGrid] = useState([]);
  const [player, setPlayer] = useState(null); // Player instance
  const [enemies, setEnemies] = useState([]); // array of Enemy
  const [powerups, setPowerups] = useState([]);
  const [discovered, setDiscovered] = useState([]); // boolean grid
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState("");

  // load audio once
  useEffect(() => {
    audio.current.move = new Audio(moveSnd);
    audio.current.alert = new Audio(alertSnd);
    audio.current.power = new Audio(powerSnd);
    audio.current.win = new Audio(winSnd);
    audio.current.lose = new Audio(loseSnd);
  }, []);

  // init game
  useEffect(() => {
    const g = generateMaze(SIZE);
    setGrid(g);
    const p = new Player(1, 1);
    setPlayer(p);

    // discovered grid false
    setDiscovered(g.map((r) => r.map(() => false)));

    // multiple enemies
    const positions = [
      [SIZE - 2, SIZE - 2],
      [1, SIZE - 2],
      [SIZE - 2, 1]
    ];
    setEnemies(positions.map(([r, c]) => new Enemy(r, c)));

    // powerups
    setPowerups(spawnPowerups(g, 4));

    setScore(0);
    setTimeLeft(120);
    setGameOver(false);
    setMessage("");
  }, []);

  // timer
  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          setGameOver(true);
          audio.current.lose.play();
          setMessage("Time up!");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [gameOver]);

  // drawing & discovered updates
  useEffect(() => {
    if (!grid.length || !player) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = SIZE * CELL;
    canvas.height = SIZE * CELL;

    function drawOnce() {
      // clone discovered grid
      const disc = discovered.map((r) => r.slice());

      // draw cells
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const dist = Math.abs(r - player.r) + Math.abs(c - player.c);
          const visible = dist <= VIS_RADIUS;
          if (visible) disc[r][c] = true;

          if (!visible) {
            ctx.fillStyle = "#000"; // fog
          } else {
            ctx.fillStyle = grid[r][c] === 1 ? "#223" : "#e9e9e9";
          }
          ctx.fillRect(c * CELL, r * CELL, CELL, CELL);

          if (!disc[r][c]) {
            ctx.fillStyle = "rgba(0,0,0,0.9)";
            ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
          }
        }
      }

      // powerups (only draw if visible)
      for (const p of powerups) {
        const d = Math.abs(p.r - player.r) + Math.abs(p.c - player.c);
        if (d <= VIS_RADIUS) {
          if (p.type === POWER_TYPES.SPEED) ctx.fillStyle = "#8be";
          else if (p.type === POWER_TYPES.FREEZE) ctx.fillStyle = "#b87";
          else ctx.fillStyle = "#ffb84d";
          ctx.fillRect(p.c * CELL + 4, p.r * CELL + 4, CELL - 8, CELL - 8);
        }
      }

      // enemies (visible only)
      enemies.forEach((en) => {
        const d = Math.abs(en.r - player.r) + Math.abs(en.c - player.c);
        if (d <= VIS_RADIUS) {
          ctx.fillStyle = en.frozen ? "rgba(255,0,0,0.4)" : "#ff4d4d";
          ctx.fillRect(en.c * CELL + 2, en.r * CELL + 2, CELL - 4, CELL - 4);
        }
      });

      // player
      ctx.fillStyle = "#1ec5a8";
      ctx.fillRect(player.c * CELL + 3, player.r * CELL + 3, CELL - 6, CELL - 6);

      // update discovered
      setDiscovered(disc);
    }

    let raf = null;
    function loop() {
      drawOnce();
      raf = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [grid, player, enemies, powerups]); // redraw when these change

  // enemy AI loop
  useEffect(() => {
    if (!grid.length || !player) return;
    if (gameOver) return;
    const id = setInterval(() => {
      setEnemies((prev) => {
        const next = prev.map((en) => {
          if (en.frozen) return en;
          // limit BFS attempts to reduce CPU: only when Manhattan dist < 12
          const man = Math.abs(en.r - player.r) + Math.abs(en.c - player.c);
          if (man <= 12) {
            const path = bfs(grid, [en.r, en.c], [player.r, player.c]);
            if (path && path.length > 1) {
              const [nr, nc] = path[1];
              en.r = nr;
              en.c = nc;
              if (Math.abs(en.r - player.r) + Math.abs(en.c - player.c) <= 4) {
                audio.current.alert.currentTime = 0;
                audio.current.alert.play();
              }
            }
          }
          // collision:
          if (en.r === player.r && en.c === player.c) {
            audio.current.lose.play();
            setGameOver(true);
            setMessage("Caught by enemy");
          }
          return en;
        });
        return [...next];
      });
    }, 450);
    return () => clearInterval(id);
  }, [player, grid, gameOver]);

  // player movement handler
  const movePlayer = (dr, dc) => {
    if (gameOver) return;
    const nr = player.r + dr;
    const nc = player.c + dc;
    if (nr < 0 || nc < 0 || nr >= SIZE || nc >= SIZE) return;
    if (grid[nr][nc] === 1) return;
    // move
    player.moveTo(nr, nc);
    audio.current.move.currentTime = 0;
    audio.current.move.play();
    // handle powerups
    const found = powerups.find((p) => p.r === nr && p.c === nc);
    if (found) {
      applyPowerup(found);
      setPowerups((prev) => prev.filter((p) => p !== found));
      audio.current.power.currentTime = 0;
      audio.current.power.play();
    }
    setScore((s) => s + 1);
    // win if reaches bottom-right
    if (nr === SIZE - 2 && nc === SIZE - 2) {
      audio.current.win.play();
      setGameOver(true);
      setMessage("You reached the exit!");
    }
    // update state to trigger re-renders used by hooks
    setPlayer(new Player(player.r, player.c, player.speed)); // small hack to trigger effect dependencies
  };

  // apply powerup
  const applyPowerup = (p) => {
    if (p.type === POWER_TYPES.SPEED) {
      player.speedBoost(6000);
      setMessage("Speed boost!");
    } else if (p.type === POWER_TYPES.FREEZE) {
      setEnemies((prev) => prev.map((en) => ({ ...en, frozen: true })));
      setTimeout(() => setEnemies((prev) => prev.map((en) => ({ ...en, frozen: false }))), 6000);
      setMessage("Enemies frozen!");
    } else if (p.type === POWER_TYPES.REVEAL) {
      // reveal 6 radius
      const disc = discovered.map((r) => r.slice());
      for (let dr = -6; dr <= 6; dr++) {
        for (let dc = -6; dc <= 6; dc++) {
          const rr = player.r + dr;
          const cc = player.c + dc;
          if (rr >= 0 && cc >= 0 && rr < SIZE && cc < SIZE) disc[rr][cc] = true;
        }
      }
      setDiscovered(disc);
      setMessage("Area revealed!");
    }
  };

  // keyboard controls
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowUp" || e.key === "w") movePlayer(-1, 0);
      if (e.key === "ArrowDown" || e.key === "s") movePlayer(1, 0);
      if (e.key === "ArrowLeft" || e.key === "a") movePlayer(0, -1);
      if (e.key === "ArrowRight" || e.key === "d") movePlayer(0, 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [player, grid, gameOver, powerups]); // dependencies

  // touch swipe for mobile
  useEffect(() => {
    let start = null;
    const onStart = (e) => {
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY };
    };
    const onEnd = (e) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
        if (dx > 0) movePlayer(0, 1);
        else movePlayer(0, -1);
      } else if (Math.abs(dy) > 20) {
        if (dy > 0) movePlayer(1, 0);
        else movePlayer(-1, 0);
      }
      start = null;
    };
    window.addEventListener("touchstart", onStart);
    window.addEventListener("touchend", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [player, grid]);

  if (!grid.length || !player) return <div>Loading...</div>;

  return (
    <div className="game-area">
      <div className="board-panel">
        <div className="canvas-wrap">
          <canvas id="gameCanvas" ref={canvasRef} style={{ width: SIZE * CELL, height: SIZE * CELL }} />
          <Controls onMove={(dr, dc) => movePlayer(dr, dc)} />
        </div>
      </div>

      <div className="info-panel">
        <h3>Stats</h3>
        <div className="stat"><span>Score</span><strong>{score}</strong></div>
        <div className="stat"><span>Time Left</span><strong>{timeLeft}s</strong></div>
        <div className="stat"><span>Enemies</span><strong>{enemies.length}</strong></div>
        <div style={{ height: 8 }} />
        <button className="btn power-btn" onClick={() => setPowerups(spawnPowerups(grid, 3))}>Respawn Power-ups</button>

        <h4 style={{ marginTop: 10 }}>Minimap</h4>
        <div className="minimap">
          <Minimap grid={grid} discovered={discovered} player={player} enemies={enemies} size={SIZE} />
        </div>

        <div style={{ marginTop: 10, color: "#9fb" }}>Message: {message}</div>
        {gameOver && <div style={{ marginTop: 10, color: "#f88" }}><strong>Game Over: {message}</strong></div>}
      </div>
    </div>
  );
}
