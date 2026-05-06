import React, { useState, useMemo, useEffect, useCallback } from 'react';

// Max non-attacking knights on N×N board
function maxKnights(n) {
  if (n <= 2) return n * n;          // No knight moves fit on 1×1 or 2×2
  return Math.ceil((n * n) / 2);     // All squares of one color
}

// Optimal: all squares of the majority color (light = r+c even)
function buildSolution(n) {
  const s = new Set();
  if (n <= 2) {
    for (let i = 0; i < n * n; i++) s.add(i);
    return s;
  }
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if ((r + c) % 2 === 0) s.add(r * n + c);
  return s;
}

function knightAttacks(r, c, n) {
  return [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]
    .map(([dr, dc]) => [r + dr, c + dc])
    .filter(([nr, nc]) => nr >= 0 && nr < n && nc >= 0 && nc < n);
}

function cellIdx(r, c, n) { return r * n + c; }

// Compute cell size so board always fits nicely
function cellSize(n) {
  if (n <= 5) return 62;
  if (n <= 6) return 56;
  if (n <= 7) return 50;
  return 46;
}

export default function KnightPlacement({ onWin }) {
  const [n, setN]         = useState(6);
  const [placed, setPlaced] = useState(new Set());
  const [showHint, setShowHint] = useState(false);
  const [showMath, setShowMath] = useState(false);
  const [won, setWon]     = useState(false);

  const optimal = maxKnights(n);
  const cs = cellSize(n);

  // ── Derived state ──────────────────────────────────────────────
  // Which placed knights are in a mutual attack?
  const conflicted = useMemo(() => {
    const cf = new Set();
    const arr = [...placed];
    for (let i = 0; i < arr.length; i++) {
      const r1 = Math.floor(arr[i] / n), c1 = arr[i] % n;
      for (let j = i + 1; j < arr.length; j++) {
        const r2 = Math.floor(arr[j] / n), c2 = arr[j] % n;
        if (knightAttacks(r1, c1, n).some(([r, c]) => r === r2 && c === c2)) {
          cf.add(arr[i]);
          cf.add(arr[j]);
        }
      }
    }
    return cf;
  }, [placed, n]);

  // Squares attacked by ANY placed knight (for hover preview)
  const underAttack = useMemo(() => {
    const att = new Set();
    for (const ki of placed) {
      const r = Math.floor(ki / n), c = ki % n;
      knightAttacks(r, c, n).forEach(([ar, ac]) => att.add(cellIdx(ar, ac, n)));
    }
    return att;
  }, [placed, n]);

  const hintSquares = useMemo(() => buildSolution(n), [n]);

  const isWin = placed.size === optimal && conflicted.size === 0;

  useEffect(() => {
    if (isWin && !won) {
      setWon(true);
      onWin && onWin({ n, knights: optimal });
    }
  }, [isWin, won, n, optimal, onWin]);

  // ── Handlers ───────────────────────────────────────────────────
  const handleCell = useCallback((r, c) => {
    const ki = cellIdx(r, c, n);
    setPlaced(prev => {
      const next = new Set(prev);
      next.has(ki) ? next.delete(ki) : next.add(ki);
      return next;
    });
    setWon(false);
  }, [n]);

  const changeBoard = (newN) => {
    setN(newN);
    setPlaced(new Set());
    setShowHint(false);
    setWon(false);
  };

  const autoSolve = () => {
    setPlaced(buildSolution(n));
    setWon(false); // let useEffect fire
  };

  const clearBoard = () => { setPlaced(new Set()); setWon(false); };

  // ── Render ─────────────────────────────────────────────────────
  const conflicts = conflicted.size / 2; // pair count

  return (
    <div className="kp-root">

      {/* Board size selector */}
      <div className="difficulty-selector">
        {[4, 5, 6, 7, 8].map(size => (
          <button
            key={size}
            className={`diff-btn${n === size ? ' active' : ''}`}
            onClick={() => changeBoard(size)}
          >
            {size}×{size}
          </button>
        ))}
      </div>

      {/* Live stats */}
      <div className="kp-stats-bar">
        <div className="kp-stat">
          <span className="kp-stat-val" style={{ color: conflicts > 0 ? 'var(--danger)' : 'var(--primary)' }}>
            {placed.size}
          </span>
          <span className="kp-stat-sub">placed</span>
          <span className="kp-stat-label">Knights</span>
        </div>

        <div className="kp-stat">
          <span className="kp-stat-val" style={{ color: 'var(--success)' }}>{optimal}</span>
          <span className="kp-stat-sub">max possible</span>
          <span className="kp-stat-label">Target</span>
        </div>

        <div className="kp-stat">
          <span className="kp-stat-val"
            style={{ color: conflicts > 0 ? 'var(--danger)' : placed.size > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
            {conflicts > 0 ? conflicts : placed.size > 0 ? '✓' : '—'}
          </span>
          <span className="kp-stat-sub">{conflicts > 0 ? 'pairs clash' : 'no attacks'}</span>
          <span className="kp-stat-label">Conflicts</span>
        </div>

        <div className="kp-stat">
          <span className="kp-stat-val" style={{ color: 'var(--warning)' }}>
            {placed.size === 0 ? '—' : `${Math.min(Math.round((placed.size / optimal) * 100), 100)}%`}
          </span>
          <span className="kp-stat-sub">toward optimal</span>
          <span className="kp-stat-label">Progress</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="kp-progress-wrap">
        <div className="kp-progress-track">
          <div
            className="kp-progress-fill"
            style={{
              width: `${(placed.size / optimal) * 100}%`,
              background: conflicts > 0
                ? 'linear-gradient(90deg, var(--danger), #fc5c65)'
                : 'linear-gradient(90deg, var(--success), #38f9d7)',
            }}
          />
        </div>
        <span className="kp-progress-label">
          {placed.size} / {optimal} knights · {n * n - placed.size} empty squares
        </span>
      </div>

      {/* Win banner */}
      {isWin && (
        <div className="win-banner" style={{ maxWidth: 520, width: '100%' }}>
          <span className="win-icon">🏆</span>
          <div>
            <h3>Optimal Placement!</h3>
            <p>
              {optimal} knights on a {n}×{n} board with zero attacks.
              {' '}⌈{n}² ÷ 2⌉ = {optimal}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className={`diff-btn${showHint ? ' active' : ''}`}
          onClick={() => setShowHint(h => !h)}
        >
          {showHint ? 'Hide Hint' : '💡 Hint'}
        </button>
        <button className="ctrl-btn ctrl-btn-primary" onClick={autoSolve}>
          Auto Solve
        </button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={clearBoard}>
          Clear Board
        </button>
      </div>

      {/* Hint callout */}
      {showHint && (
        <div style={{
          background: 'rgba(108,99,255,0.1)',
          border: '1px solid rgba(108,99,255,0.35)',
          borderRadius: 12,
          padding: '0.9rem 1.1rem',
          maxWidth: 520,
          width: '100%',
          fontSize: '0.87rem',
          color: 'var(--text-muted)',
          lineHeight: 1.65,
          textAlign: 'center',
        }}>
          💡 A knight <em>always</em> jumps from a <strong style={{ color: '#f0d9b5' }}>light</strong> square
          to a <strong style={{ color: '#b58863' }}>dark</strong> square (or vice versa).
          So knights on the <strong style={{ color: 'var(--primary)' }}>same color</strong> can
          <em> never</em> attack each other. Place all knights on one color — those squares are highlighted!
        </div>
      )}

      {/* Chessboard */}
      <div className="kp-board-wrap">
        {/* Column labels */}
        <div className="kp-col-labels" style={{ paddingLeft: 22 }}>
          {Array.from({ length: n }, (_, i) => (
            <span key={i} className="kp-axis-label" style={{ width: cs }}>{String.fromCharCode(65 + i)}</span>
          ))}
        </div>

        <div className="kp-board-row-wrap">
          {/* Row labels */}
          <div className="kp-row-labels">
            {Array.from({ length: n }, (_, i) => (
              <span key={i} className="kp-axis-label" style={{ height: cs }}>{n - i}</span>
            ))}
          </div>

          {/* Board grid */}
          <div
            className="kp-board"
            style={{
              gridTemplateColumns: `repeat(${n}, ${cs}px)`,
              gridTemplateRows:    `repeat(${n}, ${cs}px)`,
            }}
          >
            {Array.from({ length: n }, (_, r) =>
              Array.from({ length: n }, (_, c) => {
                const ki = cellIdx(r, c, n);
                const hasKnight   = placed.has(ki);
                const isConflict  = conflicted.has(ki);
                const isHintSquare = showHint && hintSquares.has(ki) && !hasKnight;
                const isLight     = (r + c) % 2 === 0;

                let cls = `kp-cell ${isLight ? 'kp-light' : 'kp-dark'}`;
                if (isConflict)   cls += ' kp-conflict';
                else if (hasKnight) cls += ' kp-has-knight';
                else if (isHintSquare) cls += ' kp-hint-sq';

                return (
                  <div
                    key={ki}
                    className={cls}
                    onClick={() => handleCell(r, c)}
                    title={`${String.fromCharCode(65 + c)}${n - r}`}
                  >
                    {hasKnight && (
                      <span
                        className="kp-knight"
                        style={{ fontSize: cs * 0.55, color: isConflict ? '#cc0000' : isLight ? '#1a1a1a' : '#f5efe6' }}
                      >
                        ♞
                      </span>
                    )}
                    {isHintSquare && (
                      <span style={{ fontSize: cs * 0.25, color: 'rgba(108,99,255,0.6)', fontWeight: 800 }}>●</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Inline formula strip */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        background: 'var(--surface2)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: '0.7rem 1.1rem',
        maxWidth: 520,
        width: '100%',
        flexWrap: 'wrap',
        justifyContent: 'center',
        fontSize: '0.88rem',
        color: 'var(--text-muted)',
      }}>
        <span>Formula: <code style={{ color: 'var(--primary)' }}>⌈N² ÷ 2⌉</code></span>
        <span>Board: <strong style={{ color: 'var(--text)' }}>{n}×{n} = {n*n} squares</strong></span>
        <span>Optimal: <strong style={{ color: 'var(--success)' }}>⌈{n*n} ÷ 2⌉ = {optimal}</strong></span>
      </div>

      {/* Math explanation toggle */}
      <button
        className="kp-math-toggle"
        style={{ maxWidth: 520 }}
        onClick={() => setShowMath(m => !m)}
      >
        <span>{showMath ? '▾' : '▸'}</span>
        <span>Why is {optimal} the maximum? (proof)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 520 }}>
          <div className="kp-math-step">
            <div className="kp-math-num">①</div>
            <div>
              <div className="kp-math-title">Knights always change square color</div>
              <div className="kp-math-formula">
                Every L-move changes (r+c) by an odd number → always flips light ↔ dark
              </div>
              <div className="kp-math-note">
                So a knight on a light square can only attack dark squares, and vice versa.
              </div>
            </div>
          </div>

          <div className="kp-math-step">
            <div className="kp-math-num">②</div>
            <div>
              <div className="kp-math-title">Placing all knights on one color is safe</div>
              <div className="kp-math-formula">
                Same-color knights → no attack possible → zero conflicts ✓
              </div>
              <div className="kp-math-note">
                This gives ⌈N²/2⌉ knights on a {n}×{n} board = <strong style={{ color: 'var(--success)' }}>{optimal}</strong>.
              </div>
            </div>
          </div>

          <div className="kp-math-step">
            <div className="kp-math-num">③</div>
            <div>
              <div className="kp-math-title">Can we do better? No.</div>
              <div className="kp-math-formula">
                Adding any knight from the other color risks an attack → {optimal} is provably optimal
              </div>
              <div className="kp-math-note">
                There are only ⌊N²/2⌋ = {Math.floor(n * n / 2)} squares of the minority color.
                Even if we mixed colors, we can't exceed ⌈N²/2⌉ = {optimal} without a conflict.
              </div>
            </div>
          </div>

          <div style={{
            background: 'rgba(67,233,123,0.1)',
            border: '1px solid rgba(67,233,123,0.3)',
            borderRadius: 8,
            padding: '0.75rem',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--success)' }}>
              Max knights on {n}×{n} = ⌈{n}² ÷ 2⌉ = <span style={{ fontSize: '1.4rem' }}>{optimal}</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              General formula for N ≥ 3 &nbsp;·&nbsp; For N=1: 1 &nbsp;·&nbsp; For N=2: 4 (no valid moves)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
