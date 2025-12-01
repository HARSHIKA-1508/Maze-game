import React from "react";
import Maze from "./components/Maze";

export default function App() {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1>FOG OF WAR </h1>
        <p className="sub"> •Explore   • Survive • Collect power-ups</p>
      </header>

      <main>
        <Maze />
      </main>

      <footer className="app-footer">Built By Harshika Singh — Fog of War</footer>
    </div>
  );
}
