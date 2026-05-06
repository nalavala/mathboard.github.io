import React, { useState, useCallback } from 'react';

const N = 5;
const TOTAL = N * N;

// Toggle a cell and its orthogonal neighbors
function applyToggle(grid, idx) {
  const next = [...grid];
  const r = Math.floor(idx / N), c = idx % N;
  [[0,0],[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => {
    const nr = r+dr, nc = c+dc;
    if (nr >= 0 && nr < N && nc >= 0 && nc < N) next[nr*N+nc] = 1 - next[nr*N+nc];
  });
  return next;
}

// Generate a solvable puzzle by starting solved and applying k random presses
function generatePuzzle(k) {
  let grid = Array(TOTAL).fill(0);
  const used = new Set();
  let attempts = 0;
  while (used.size < k && attempts < 200) {
    const idx = Math.floor(Math.random() * TOTAL);
    grid = applyToggle(grid, idx);
    used.add(idx);
    attempts++;
  }
  // If accidentally solved, add one more press
  if (grid.every(v => v === 0)) grid = applyToggle(grid, 12); // center
  return grid;
}

const DIFFICULTIES = [
  { label:'Easy',   k:5,  desc:'~5 presses from solved'  },
  { label:'Medium', k:10, desc:'~10 presses from solved' },
  { label:'Hard',   k:18, desc:'~18 presses from solved' },
];

export default function LightsOut({ onWin }) {
  const [diff, setDiff]         = useState(0);
  const [grid, setGrid]         = useState(() => generatePuzzle(5));
  const [presses, setPresses]   = useState(0);
  const [won, setWon]           = useState(false);
  const [showMath, setShowMath] = useState(false);
  const [pressHistory, setPH]   = useState([]); // for showing last N highlights

  const newGame = useCallback((d = diff) => {
    setDiff(d);
    setGrid(generatePuzzle(DIFFICULTIES[d].k));
    setPresses(0); setWon(false); setPH([]);
  }, [diff]);

  const handlePress = (idx) => {
    if (won) return;
    const next = applyToggle(grid, idx);
    const newPresses = presses + 1;
    setGrid(next);
    setPresses(newPresses);
    setPH(prev => [idx, ...prev].slice(0, 1));

    if (next.every(v => v === 0)) {
      setWon(true);
      onWin && onWin({ presses: newPresses, diff: DIFFICULTIES[diff].label });
    }
  };

  const onCount = grid.filter(v => v === 1).length;
  const offCount = TOTAL - onCount;

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem', width:'100%' }}>

      {/* Difficulty */}
      <div className="difficulty-selector">
        {DIFFICULTIES.map((d, i) => (
          <button key={d.label} className={`diff-btn${diff === i ? ' active' : ''}`} onClick={() => newGame(i)}>
            {d.label}
            <span style={{ fontSize:'0.62rem', display:'block', opacity:0.7 }}>{d.desc}</span>
          </button>
        ))}
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem', width:'100%', maxWidth:400 }}>
        {[
          { label:'Presses',   val:presses, color:'var(--primary)' },
          { label:'Lights ON', val:onCount,  color:'var(--warning)' },
          { label:'Lights OFF',val:offCount, color:'var(--text-muted)' },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, padding:'0.6rem', textAlign:'center' }}>
            <div style={{ fontSize:'1.2rem', fontWeight:800, color }}>{val}</div>
            <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth:400, width:'100%' }}>
          <span className="win-icon">💡</span>
          <div>
            <h3>All Lights Out!</h3>
            <p>Solved in {presses} presses on {DIFFICULTIES[diff].label} mode.</p>
          </div>
        </div>
      )}

      {/* 5×5 Grid */}
      <div style={{
        display:'grid',
        gridTemplateColumns:`repeat(${N},1fr)`,
        gap:6,
        background:'var(--surface2)',
        border:'2px solid var(--border)',
        borderRadius:14,
        padding:10,
        width: 'fit-content',
      }}>
        {grid.map((lit, idx) => {
          const isJustPressed = pressHistory[0] === idx;
          const r = Math.floor(idx / N), c = idx % N;
          // Show which cells would be toggled on hover (neighbours)
          return (
            <div
              key={idx}
              onClick={() => handlePress(idx)}
              title={`Row ${r+1}, Col ${c+1} — ${lit ? 'ON' : 'OFF'}`}
              style={{
                width:68, height:68,
                borderRadius:12,
                cursor:'pointer',
                transition:'all 0.15s',
                background: lit
                  ? 'linear-gradient(135deg, #f7b731, #ffd700)'
                  : 'rgba(255,255,255,0.04)',
                border: lit
                  ? '2px solid #f7b731'
                  : `2px solid ${isJustPressed ? 'rgba(108,99,255,0.6)' : 'rgba(255,255,255,0.08)'}`,
                boxShadow: lit
                  ? '0 0 18px rgba(247,183,49,0.55), 0 0 6px rgba(247,183,49,0.3)'
                  : 'none',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize: lit ? '1.6rem' : '1rem',
              }}
            >
              {lit ? '💡' : ''}
            </div>
          );
        })}
      </div>

      <p style={{ fontSize:'0.83rem', color:'var(--text-muted)', textAlign:'center', maxWidth:380 }}>
        Click any cell to toggle it <strong>and all its neighbours</strong> (up, down, left, right).
        Goal: turn all lights off.
      </p>

      {/* Controls */}
      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center' }}>
        <button className="ctrl-btn ctrl-btn-primary" onClick={() => newGame()}>New Puzzle</button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={() => newGame(diff)}>Reset</button>
      </div>

      {/* Math panel */}
      <button className="kp-math-toggle" style={{ maxWidth:480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Lights Out (Linear Algebra over GF(2))</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth:480 }}>
          {[
            { n:'①', title:'Every press is a binary toggle', body:'Each light has two states: ON (1) and OFF (0). Pressing a button flips bits. Pressing the same button twice returns everything to its original state — so order doesn\'t matter, only parity (odd or even presses).' },
            { n:'②', title:'It\'s a system of linear equations', body:'Label each button as a variable b₁…b₂₅. Each light\'s final state = sum of all buttons that affect it, mod 2. This is a 25×25 system of equations over GF(2) — the field with only 0 and 1.' },
            { n:'③', title:'Not every puzzle is solvable!', body:'Some initial configurations have no solution. The 5×5 board has a "null space" — certain button combinations cancel out. This puzzle always generates solvable states by starting from the solved position.' },
            { n:'④', title:'The minimum number of presses', body:'Because pressing the same button twice is wasted, the optimal solution for any 5×5 puzzle uses at most 25 presses. Finding the minimum is a Gaussian elimination problem.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div style={{ background:'rgba(247,183,49,0.1)', border:'1px solid rgba(247,183,49,0.3)', borderRadius:8, padding:'0.75rem', textAlign:'center' }}>
            <div style={{ fontWeight:800, color:'var(--warning)', marginBottom:4 }}>Key insight</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>
              You never need to press the same button more than once in an optimal solution.
              There are 2²⁵ ≈ 33 million button states, but only some are reachable.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
