import React, { useState, useCallback } from 'react';

// Each puzzle: solution grid (1=filled, 0=empty)
const PUZZLES = [
  {
    name: 'Plus Sign',
    grid: [
      [0,0,1,0,0],
      [0,0,1,0,0],
      [1,1,1,1,1],
      [0,0,1,0,0],
      [0,0,1,0,0],
    ],
  },
  {
    name: 'Diamond',
    grid: [
      [0,0,1,0,0],
      [0,1,1,1,0],
      [1,1,1,1,1],
      [0,1,1,1,0],
      [0,0,1,0,0],
    ],
  },
  {
    name: 'Letter N',
    grid: [
      [1,0,0,0,1],
      [1,1,0,0,1],
      [1,0,1,0,1],
      [1,0,0,1,1],
      [1,0,0,0,1],
    ],
  },
  {
    name: 'Z-Shape',
    grid: [
      [1,1,1,1,1],
      [0,0,0,1,0],
      [0,0,1,0,0],
      [0,1,0,0,0],
      [1,1,1,1,1],
    ],
  },
  {
    name: 'Arrow',
    grid: [
      [0,0,1,0,0],
      [0,1,1,1,0],
      [1,1,1,1,1],
      [0,0,1,0,0],
      [0,0,1,0,0],
    ],
  },
];

// Compute nonogram clues from a grid row/col
function clues(line) {
  const runs = [];
  let count = 0;
  for (const cell of line) {
    if (cell === 1) { count++; }
    else if (count > 0) { runs.push(count); count = 0; }
  }
  if (count > 0) runs.push(count);
  return runs.length ? runs : [0];
}

function buildClues(grid) {
  const rows = grid.map(row => clues(row));
  const cols = Array.from({ length: 5 }, (_, c) => clues(grid.map(r => r[c])));
  return { rows, cols };
}

// 0 = empty, 1 = filled, 2 = crossed
const CYCLE = [0, 1, 2];

function emptyBoard() {
  return Array.from({ length: 5 }, () => Array(5).fill(0));
}

function checkWin(board, solution) {
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++)
      if ((board[r][c] === 1 ? 1 : 0) !== solution[r][c]) return false;
  return true;
}

function ClueChip({ nums, ok }) {
  return (
    <div style={{ display: 'flex', gap: 3, alignItems: 'center', justifyContent: 'center', flexWrap: 'nowrap' }}>
      {nums.map((n, i) => (
        <span key={i} style={{
          fontSize: '0.78rem', fontWeight: 700, lineHeight: 1,
          color: ok ? 'var(--success)' : n === 0 ? 'var(--border)' : 'var(--text-muted)',
        }}>{n === 0 ? '—' : n}</span>
      ))}
    </div>
  );
}

export default function Nonogram({ onWin }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [board, setBoard]         = useState(emptyBoard);
  const [won, setWon]             = useState(false);
  const [showMath, setShowMath]   = useState(false);

  const puzzle   = PUZZLES[puzzleIdx];
  const solution = puzzle.grid;
  const { rows: rowClues, cols: colClues } = buildClues(solution);

  // Check row/col satisfaction against current board
  function rowOk(r) {
    const line = board[r];
    return JSON.stringify(clues(line.map(v => v === 1 ? 1 : 0))) === JSON.stringify(rowClues[r]);
  }
  function colOk(c) {
    const line = board.map(row => row[c]);
    return JSON.stringify(clues(line.map(v => v === 1 ? 1 : 0))) === JSON.stringify(colClues[c]);
  }

  const toggleCell = (r, c) => {
    if (won) return;
    const next = board.map(row => [...row]);
    next[r][c] = CYCLE[(board[r][c] + 1) % 3];
    setBoard(next);
    if (checkWin(next, solution)) {
      setWon(true);
      onWin?.({ moves: 0 });
    }
  };

  const loadPuzzle = useCallback((idx) => {
    setPuzzleIdx(idx);
    setBoard(emptyBoard());
    setWon(false);
  }, []);

  const reset = () => { setBoard(emptyBoard()); setWon(false); };

  const CELL = 52; // px
  const GAP  = 3;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>

      {/* Puzzle selector */}
      <div className="difficulty-selector" style={{ flexWrap: 'wrap' }}>
        {PUZZLES.map((p, i) => (
          <button key={p.name} className={`diff-btn${puzzleIdx === i ? ' active' : ''}`} onClick={() => loadPuzzle(i)}>
            {p.name}
          </button>
        ))}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth: 400, width: '100%' }}>
          <span className="win-icon">🖼️</span>
          <div><h3>Puzzle Solved!</h3><p>You decoded the {puzzle.name} pattern!</p></div>
        </div>
      )}

      {/* Board with clues */}
      <div style={{ display: 'inline-flex', flexDirection: 'column', userSelect: 'none' }}>

        {/* Column clues above grid */}
        <div style={{ display: 'flex', marginLeft: 56 }}>
          {colClues.map((clue, c) => (
            <div key={c} style={{
              width: CELL, marginRight: GAP,
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center',
              paddingBottom: 6, minHeight: 44,
            }}>
              {clue.map((n, i) => (
                <span key={i} style={{
                  fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.3,
                  color: colOk(c) ? 'var(--success)' : 'var(--text-muted)',
                }}>{n === 0 ? '—' : n}</span>
              ))}
            </div>
          ))}
        </div>

        {/* Rows */}
        {board.map((row, r) => (
          <div key={r} style={{ display: 'flex', alignItems: 'center', marginBottom: GAP }}>
            {/* Row clues */}
            <div style={{
              width: 52, display: 'flex', gap: 3, alignItems: 'center', justifyContent: 'flex-end',
              paddingRight: 8, flexShrink: 0,
            }}>
              <ClueChip nums={rowClues[r]} ok={rowOk(r)} />
            </div>

            {/* Cells */}
            {row.map((cell, c) => {
              const state = cell; // 0=empty, 1=filled, 2=crossed
              const borderR = (c + 1) % 5 === 0 ? '2px solid rgba(108,99,255,0.4)' : '1px solid var(--border)';
              const borderB = (r + 1) % 5 === 0 ? '2px solid rgba(108,99,255,0.4)' : '1px solid var(--border)';
              return (
                <div
                  key={c}
                  onClick={() => toggleCell(r, c)}
                  title="Click: fill · Click again: cross · Click again: clear"
                  style={{
                    width: CELL, height: CELL,
                    borderRadius: 6,
                    cursor: 'pointer',
                    background: state === 1 ? 'var(--primary)' : state === 2 ? 'rgba(255,255,255,0.04)' : 'var(--surface2)',
                    border: `1px solid var(--border)`,
                    borderRight: borderR, borderBottom: borderB,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem', color: 'var(--text-muted)',
                    transition: 'background 0.1s',
                    marginRight: GAP,
                    boxShadow: state === 1 ? '0 2px 8px rgba(108,99,255,0.35)' : 'none',
                  }}
                >
                  {state === 2 ? '×' : ''}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 380, lineHeight: 1.5 }}>
        <strong>Click</strong> once to fill ■ · <strong>Click twice</strong> to cross × (mark as empty) · <strong>Click thrice</strong> to clear.<br />
        Fill cells so each row &amp; column clue is satisfied.
      </p>

      <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Clear Board</button>

      <button className="kp-math-toggle" style={{ maxWidth: 480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Nonograms (Constraint Satisfaction)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 480 }}>
          {[
            { n: '①', title: 'What are the clues telling you?', body: 'Each clue like [2, 3] means: in that row/column, there is a run of 2 filled cells, then at least one gap, then a run of 3. Order matters and runs can\'t touch.' },
            { n: '②', title: 'Constraint propagation', body: 'If a clue is [5] in a row of 5, every cell must be filled. If [1] in a row of 5, you know nothing about position. Overlapping forced cells between min-left and max-right placements can be deduced.' },
            { n: '③', title: 'NP-completeness', body: 'Solving a general nonogram is NP-complete — there\'s no known polynomial-time algorithm. But human-solvable puzzles (like these) are carefully designed so logical deduction always works without guessing.' },
            { n: '④', title: 'Origins', body: 'Invented independently by Non Ishida (Japan) and James Dalgety (UK) around 1987. Also called Picross, Griddlers, or Paint by Numbers. Nintendo popularized them as "Picross" on Game Boy in 1995.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
