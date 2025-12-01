import React from "react";

export default function Controls({ onMove }) {
  return (
    <div className="controls" aria-hidden="false">
      <div className="ctrl-row">
        <button className="btn" onClick={() => onMove(-1, 0)}>↑</button>
      </div>
      <div className="ctrl-row">
        <button className="btn" onClick={() => onMove(0, -1)}>←</button>
        <button className="btn" onClick={() => onMove(0, 1)}>→</button>
      </div>
      <div className="ctrl-row">
        <button className="btn" onClick={() => onMove(1, 0)}>↓</button>
      </div>
    </div>
  );
}
