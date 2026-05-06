import React, { useState, useCallback } from 'react';

const N = 5;

function randGrid() {
  return Array.from({ length: N }, () => Array.from({ length: N }, () => Math.floor(Math.random() * 9) + 1));
}

// Enumerate all right-or-down paths, return array of { path, sum }
function allPaths(grid) {
  const results = [];
  function dfs(r, c, path, sum) {
    const newPath = [...path, { r, c }];
    const newSum = sum + grid[r][c];
    if (r === N - 1 && c === N - 1) { results.push({ path: newPath, sum: newSum }); return; }
    if (r < N - 1) dfs(r + 1, c, newPath, newSum);
    if (c < N - 1) dfs(r, c + 1, newPath, newSum);
  }
  dfs(0, 0, [], 0);
  return results;
}

function generateMaze() {
  for (let attempt = 0; attempt < 30; attempt++) {
    const grid = randGrid();
    const paths = allPaths(grid);
    const freq = {};
    paths.forEach(p => { freq[p.sum] = (freq[p.sum] || 0) + 1; });
    // Prefer targets reachable by exactly 1-4 paths
    const candidates = Object.entries(freq)
      .filter(([, v]) => v >= 1 && v <= 4)
      .map(([k]) => parseInt(k));
    if (candidates.length > 0) {
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      const solutions = freq[target];
      return { grid, target, solutions };
    }
  }
  // Fallback: any target
  const grid = randGrid();
  const paths = allPaths(grid);
  const chosen = paths[Math.floor(Math.random() * paths.length)];
  return { grid, target: chosen.sum, solutions: 1 };
}

export default function NumberMaze({ onWin }) {
  const [maze, setMaze]     = useState(generateMaze);
  const [path, setPath]     = useState([{ r: 0, c: 0 }]);
  const [won, setWon]       = useState(false);
  const [showMath, setShowMath] = useState(false);

  const { grid, target } = maze;
  const currentSum = path.reduce((s, p) => s + grid[p.r][p.c], 0);
  const head = path[path.length - 1];

  const newGame = useCallback(() => {
    setMaze(generateMaze());
    setPath([{ r: 0, c: 0 }]);
    setWon(false);
  }, []);

  const inPath = (r, c) => path.some(p => p.r === r && p.c === c);
  const isHead = (r, c) => head.r === r && head.c === c;
  const isValid = (r, c) => (r === head.r + 1 && c === head.c) || (r === head.r && c === head.c + 1);
  const isLast = (r, c) => path.length > 1 && path[path.length - 2].r === r && path[path.length - 2].c === c;

  const handleCell = (r, c) => {
    if (won) return;
    if (isHead(r, c)) return;
    // Click previous cell = undo one step
    if (isLast(r, c)) {
      setPath(p => p.slice(0, -1));
      return;
    }
    if (!isValid(r, c)) return;
    const newPath = [...path, { r, c }];
    const newSum  = currentSum + grid[r][c];
    setPath(newPath);
    if (r === N - 1 && c === N - 1) {
      if (newSum === target) {
        setWon(true);
        onWin?.({ moves: newPath.length - 1 });
      }
    }
  };

  const atEnd = head.r === N - 1 && head.c === N - 1;
  const overShot = currentSum > target;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', width: '100%', maxWidth: 420 }}>
        {[
          { label: 'Target Sum', val: target,     c: 'var(--primary)' },
          { label: 'Current Sum', val: currentSum, c: overShot ? 'var(--danger)' : currentSum === target && atEnd ? 'var(--success)' : 'var(--warning)' },
          { label: 'Steps Taken', val: path.length - 1, c: 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.6rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: s.c }}>{s.val}</div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth: 420, width: '100%' }}>
          <span className="win-icon">🗺️</span>
          <div><h3>Path Found!</h3><p>Sum = {target} in {path.length - 1} steps. Maze has {maze.solutions} valid path{maze.solutions !== 1 ? 's' : ''}.</p></div>
        </div>
      )}

      {overShot && !won && (
        <div style={{ background: 'rgba(252,92,101,0.1)', border: '1px solid rgba(252,92,101,0.4)', borderRadius: 10, padding: '0.55rem 1rem', fontSize: '0.82rem', color: 'var(--danger)' }}>
          Sum exceeded target! Click a previous cell to backtrack, or reset.
        </div>
      )}

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${N}, 1fr)`,
        gap: 5,
        background: 'var(--surface2)',
        border: '2px solid var(--border)',
        borderRadius: 14,
        padding: 10,
      }}>
        {grid.map((row, r) =>
          row.map((val, c) => {
            const inP   = inPath(r, c);
            const isH   = isHead(r, c);
            const valid = isValid(r, c);
            const isL   = isLast(r, c);
            const start = r === 0 && c === 0;
            const end   = r === N - 1 && c === N - 1;

            let bg     = 'var(--surface2)';
            let border = '1px solid var(--border)';
            let color  = 'var(--text)';
            let cursor = 'default';
            let shadow = 'none';

            if (isH) {
              bg = 'linear-gradient(135deg, var(--primary), var(--primary-dark))';
              border = '2px solid var(--primary)';
              color = '#fff';
              shadow = '0 0 12px rgba(108,99,255,0.5)';
            } else if (inP) {
              bg = 'rgba(108,99,255,0.25)';
              border = '1px solid rgba(108,99,255,0.5)';
              cursor = isL ? 'pointer' : 'default';
            } else if (valid) {
              bg = 'rgba(67,233,123,0.1)';
              border = '1.5px dashed rgba(67,233,123,0.6)';
              cursor = 'pointer';
            } else if (end) {
              bg = 'rgba(247,183,49,0.1)';
              border = '1.5px solid rgba(247,183,49,0.5)';
            }

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => handleCell(r, c)}
                title={start ? 'Start' : end ? 'End (goal)' : valid ? 'Click to move here' : isL ? 'Click to undo' : ''}
                style={{
                  width: 64, height: 64, borderRadius: 10,
                  background: bg, border, color,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.3rem', fontWeight: 800, cursor,
                  transition: 'all 0.12s', boxShadow: shadow,
                  position: 'relative',
                }}
              >
                {val}
                {start && !isH && <span style={{ fontSize: '0.5rem', position: 'absolute', top: 3, left: 4, color: 'var(--primary)', fontWeight: 700 }}>START</span>}
                {end && <span style={{ fontSize: '0.5rem', position: 'absolute', top: 3, right: 4, color: 'var(--warning)', fontWeight: 700 }}>END</span>}
              </div>
            );
          })
        )}
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 380, lineHeight: 1.5 }}>
        Move only <strong>right ▶ or down ▼</strong> from the green-highlighted cells.<br />
        Collect numbers so your path sum equals the target. Click a visited cell to backtrack.
      </p>

      <button className="ctrl-btn ctrl-btn-outline" onClick={newGame}>New Maze</button>

      <button className="kp-math-toggle" style={{ maxWidth: 480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Number Maze (Lattice Paths &amp; Dynamic Programming)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 480 }}>
          {[
            { n: '①', title: 'How many paths exist?', body: 'In a 5×5 grid moving only right or down, you make exactly 4 rights and 4 downs in some order. The number of distinct paths is C(8,4) = 70. Every path visits exactly 9 cells.' },
            { n: '②', title: 'Dynamic programming', body: 'To find the maximum (or minimum) sum path, use DP: define f(r,c) = best sum reaching (r,c). Then f(r,c) = grid[r][c] + max(f(r−1,c), f(r,c−1)). Fills the whole grid in O(n²) time.' },
            { n: '③', title: 'Counting paths to a target', body: 'Finding how many paths sum to exactly T is harder. This relates to counting lattice paths with weights — a problem in combinatorics with connections to generating functions.' },
            { n: '④', title: 'Practical uses', body: 'Shortest/cheapest path in grids appears everywhere: robot navigation, image seam carving (Photoshop\'s content-aware fill), financial option pricing, and DNA sequence alignment.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8, padding: '0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            This puzzle has <strong style={{ color: 'var(--primary)' }}>{maze.solutions}</strong> valid path{maze.solutions !== 1 ? 's' : ''} to the target sum <strong style={{ color: 'var(--primary)' }}>{target}</strong>.
          </div>
        </div>
      )}
    </div>
  );
}
