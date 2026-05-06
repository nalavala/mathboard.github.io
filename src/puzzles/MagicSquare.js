import React, { useState, useMemo } from 'react';

const MAGIC_SUM = 15;
const SOLUTION = [2, 7, 6, 9, 5, 1, 4, 3, 8];

const ALL_SOLUTIONS = (() => {
  const base = [2,7,6,9,5,1,4,3,8];
  const rotate90 = ([a,b,c,d,e,f,g,h,i]) => [g,d,a,h,e,b,i,f,c];
  const reflectH  = ([a,b,c,d,e,f,g,h,i]) => [c,b,a,f,e,d,i,h,g];
  const variants = new Set();
  let r = base;
  for (let i = 0; i < 4; i++) {
    variants.add(r.join(','));
    variants.add(reflectH(r).join(','));
    r = rotate90(r);
  }
  return [...variants].map(s => s.split(',').map(Number));
})();

// rows, cols, diags
const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

function lineSum(cells, indices) {
  return indices.reduce((s, i) => s + (cells[i] !== '' ? Number(cells[i]) : 0), 0);
}

function lineState(cells, indices) {
  const allFilled = indices.every(i => cells[i] !== '');
  const sum = lineSum(cells, indices);
  if (!allFilled) return 'partial';
  return sum === MAGIC_SUM ? 'ok' : 'wrong';
}

function isSolved(cells) {
  if (cells.some(v => v === '')) return false;
  const nums = cells.map(Number);
  return ALL_SOLUTIONS.some(sol => sol.every((v, i) => v === nums[i]));
}

const HINTS = [
  '5 always goes in the center of a 3×3 magic square.',
  'Even numbers (2, 4, 6, 8) always go in the four corners.',
  'Odd numbers (1, 3, 7, 9) always go in the four edge (non-corner) cells.',
  'Each pair of opposite corners adds up to 10.',
  'Every row, column, and diagonal must sum to 15.',
];

const CELL_SIZE = 96; // px
const GAP = 4;        // px

export default function MagicSquare({ onWin }) {
  const [cells, setCells]   = useState(Array(9).fill(''));
  const [selected, setSelected] = useState(null);
  const [hintIdx, setHintIdx]   = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showMath, setShowMath] = useState(false);
  const [won, setWon]       = useState(false);

  // derived
  const used = useMemo(() => {
    const c = {};
    cells.forEach(v => { if (v !== '') c[v] = (c[v] || 0) + 1; });
    return c;
  }, [cells]);

  const rowStates  = useMemo(() => [0,1,2].map(r => lineState(cells, [r*3, r*3+1, r*3+2])), [cells]);
  const colStates  = useMemo(() => [0,1,2].map(c => lineState(cells, [c, c+3, c+6])), [cells]);
  const diagStates = useMemo(() => [
    lineState(cells, [0,4,8]),
    lineState(cells, [2,4,6]),
  ], [cells]);

  const complete = useMemo(() => isSolved(cells), [cells]);

  React.useEffect(() => {
    if (complete && !won) { setWon(true); onWin && onWin(); }
  }, [complete, won, onWin]);

  // which cells belong to a wrong completed line
  const wrongCells = useMemo(() => {
    const s = new Set();
    LINES.forEach((line, li) => {
      if (lineState(cells, line) === 'wrong') line.forEach(i => s.add(i));
    });
    return s;
  }, [cells]);

  const okCells = useMemo(() => {
    const s = new Set();
    LINES.forEach((line, li) => {
      if (lineState(cells, line) === 'ok') line.forEach(i => s.add(i));
    });
    return s;
  }, [cells]);

  const handleCellClick = (idx) => setSelected(selected === idx ? null : idx);

  const handleNumPad = (n) => {
    if (selected === null) return;
    const key = String(n);
    // if this number already lives in a DIFFERENT cell, block it
    if (used[key] && cells[selected] !== key) return;
    const next = [...cells];
    // toggle: clicking same number clears the cell
    next[selected] = cells[selected] === key ? '' : key;
    setCells(next);
    setWon(false);
  };

  const erase = () => {
    if (selected === null) return;
    const next = [...cells]; next[selected] = ''; setCells(next);
  };

  const reset = () => { setCells(Array(9).fill('')); setSelected(null); setWon(false); };
  const reveal = () => { setCells(SOLUTION.map(String)); setSelected(null); };

  // sum chip color
  const chipColor = (state) => ({
    ok:      { bg: 'rgba(67,233,123,0.18)', border: 'var(--success)', color: 'var(--success)' },
    wrong:   { bg: 'rgba(252,92,101,0.18)', border: 'var(--danger)',  color: 'var(--danger)'  },
    partial: { bg: 'var(--surface2)',        border: 'var(--border)',  color: 'var(--text-muted)' },
  }[state]);

  const SumChip = ({ indices, state, label }) => {
    const sum = lineSum(cells, indices);
    const filled = indices.filter(i => cells[i] !== '').length;
    const { bg, border, color } = chipColor(state);
    return (
      <div title={label} style={{
        background: bg, border: `1px solid ${border}`, color,
        borderRadius: 8, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        width: 44, height: 44, fontSize: '0.82rem', fontWeight: 700,
        transition: 'all 0.2s', flexShrink: 0,
      }}>
        <span style={{ fontSize: '1rem', lineHeight: 1 }}>{filled > 0 ? sum : '—'}</span>
        <span style={{ fontSize: '0.58rem', opacity: 0.7, marginTop: 1 }}>{label}</span>
      </div>
    );
  };

  const okCount    = [...rowStates, ...colStates, ...diagStates].filter(s => s === 'ok').length;
  const wrongCount = [...rowStates, ...colStates, ...diagStates].filter(s => s === 'wrong').length;
  const filled     = cells.filter(v => v !== '').length;

  return (
    <div className="ms-root">

      {/* Stats */}
      <div className="ms-stats">
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--success)' }}>{okCount}</span>
          <span className="ms-stat-label">Lines correct</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: wrongCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{wrongCount}</span>
          <span className="ms-stat-label">Lines wrong</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--primary)' }}>{filled}/9</span>
          <span className="ms-stat-label">Filled</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--warning)' }}>15</span>
          <span className="ms-stat-label">Magic sum</span>
        </div>
      </div>

      {/* Win banner */}
      {complete && (
        <div className="win-banner" style={{ maxWidth: 440, width: '100%' }}>
          <span className="win-icon">🎉</span>
          <div>
            <h3>Magic Square Complete!</h3>
            <p>All 8 lines sum to 15 — a valid Lo Shu square!</p>
          </div>
        </div>
      )}

      {/* ── Board area ── */}
      {/*
          Layout:
                  [col0] [col1] [col2]   ← col sum chips (top, optional)
          [row0]  [ ]    [ ]    [ ]    [rowSum0]
          [row1]  [ ]    [ ]    [ ]    [rowSum1]
          [row2]  [ ]    [ ]    [ ]    [rowSum2]
                  [col0] [col1] [col2]   ← col sum chips (bottom)
          Diagonals shown as labeled chips below
      */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: GAP }}>

        {/* Grid row + row sums */}
        <div style={{ display: 'flex', gap: GAP, alignItems: 'flex-start' }}>
          {/* 3×3 grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(3, ${CELL_SIZE}px)`,
            gridTemplateRows: `repeat(3, ${CELL_SIZE}px)`,
            gap: GAP,
            background: 'var(--border)',
            borderRadius: 10,
            padding: GAP,
            border: '2px solid var(--border)',
          }}>
            {cells.map((val, idx) => {
              const isSelected = selected === idx;
              const isDup = val !== '' && used[val] > 1;
              const isWrong = wrongCells.has(idx) && val !== '';
              const isOk    = okCells.has(idx) && !isWrong && val !== '';

              const bg = isDup || isWrong
                ? 'rgba(252,92,101,0.18)'
                : isOk
                  ? 'rgba(67,233,123,0.12)'
                  : isSelected
                    ? 'rgba(108,99,255,0.25)'
                    : val !== ''
                      ? 'var(--surface2)'
                      : 'rgba(255,255,255,0.03)';

              const border = isDup || isWrong
                ? '2px solid rgba(252,92,101,0.6)'
                : isOk
                  ? '2px solid rgba(67,233,123,0.4)'
                  : isSelected
                    ? '2px solid var(--primary)'
                    : val !== ''
                      ? '2px solid var(--border)'
                      : '2px dashed rgba(255,255,255,0.1)';

              const color = isWrong || isDup ? 'var(--danger)' : isOk ? 'var(--success)' : 'var(--text)';

              return (
                <div
                  key={idx}
                  onClick={() => handleCellClick(idx)}
                  style={{
                    borderRadius: 8, background: bg, border, color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.15s',
                    fontSize: '2rem', fontWeight: 800, userSelect: 'none',
                    boxShadow: isSelected ? '0 0 0 3px rgba(108,99,255,0.25)' : 'none',
                  }}
                >
                  {val}
                </div>
              );
            })}
          </div>

          {/* Row sum chips (right side) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, paddingTop: GAP }}>
            {[0,1,2].map(r => (
              <SumChip
                key={r}
                indices={[r*3, r*3+1, r*3+2]}
                state={rowStates[r]}
                label={`R${r+1}`}
              />
            ))}
          </div>
        </div>

        {/* Column sum chips (below grid) */}
        <div style={{ display: 'flex', gap: GAP, paddingLeft: GAP }}>
          {[0,1,2].map(c => (
            <div key={c} style={{ width: CELL_SIZE, display: 'flex', justifyContent: 'center' }}>
              <SumChip
                indices={[c, c+3, c+6]}
                state={colStates[c]}
                label={`C${c+1}`}
              />
            </div>
          ))}
        </div>

        {/* Diagonal sum chips */}
        <div style={{ display: 'flex', gap: 8, paddingLeft: GAP }}>
          <SumChip indices={[0,4,8]} state={diagStates[0]} label="↘ Diag" />
          <SumChip indices={[2,4,6]} state={diagStates[1]} label="↙ Diag" />
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 4 }}>
            Both diagonals must also = 15
          </span>
        </div>
      </div>

      {/* Number pad */}
      <div className="ms-numpad">
        {[1,2,3,4,5,6,7,8,9].map(n => {
          const key = String(n);
          const alreadyUsedElsewhere = !!used[key] && cells[selected] !== key;
          const isUsedHere = cells[selected] === key;
          return (
            <button
              key={n}
              className="ms-num-btn"
              disabled={alreadyUsedElsewhere}
              style={{
                opacity: alreadyUsedElsewhere ? 0.35 : 1,
                background: isUsedHere ? 'rgba(108,99,255,0.25)' : undefined,
                borderColor: isUsedHere ? 'var(--primary)' : undefined,
                cursor: alreadyUsedElsewhere ? 'not-allowed' : 'pointer',
              }}
              onClick={() => handleNumPad(n)}
            >
              {n}
            </button>
          );
        })}
        <button className="ms-num-btn ms-num-erase" onClick={erase}>✕</button>
      </div>

      {/* Usage tracker */}
      <div className="ms-usage">
        {[1,2,3,4,5,6,7,8,9].map(n => (
          <div
            key={n}
            className={`ms-usage-chip${used[n] > 1 ? ' ms-usage-dup' : used[n] ? ' ms-usage-ok' : ''}`}
          >
            {n}
          </div>
        ))}
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 4 }}>
          each digit 1–9 once
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className={`diff-btn${showHint ? ' active' : ''}`}
          onClick={() => { setShowHint(h => !h); setHintIdx(i => (i + 1) % HINTS.length); }}
        >
          💡 Hint
        </button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Reset</button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={reveal}>Show Answer</button>
      </div>

      {showHint && (
        <div className="ms-hint-box">
          {HINTS[hintIdx]}
          <span
            style={{ marginLeft: 8, color: 'var(--primary)', cursor: 'pointer', fontWeight: 700 }}
            onClick={() => setHintIdx(i => (i + 1) % HINTS.length)}
          >
            Next tip →
          </span>
        </div>
      )}

      {/* Math proof */}
      <button className="kp-math-toggle" onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>Why does every row/col/diag always sum to 15?</span>
      </button>

      {showMath && (
        <div className="kp-math-panel">
          <div className="kp-math-step">
            <div className="kp-math-num">①</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Add up all the numbers you'll place</div>
              <div className="kp-math-formula">1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = <strong style={{ color: 'var(--primary)' }}>45</strong></div>
              <div className="kp-math-note">
                You place each number from 1 to 9 exactly once across all 9 cells.
                So the grand total of the entire grid is always 45 — no matter how you arrange them.
              </div>
            </div>
          </div>

          <div className="kp-math-step">
            <div className="kp-math-num">②</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Split that total equally across 3 rows</div>
              <div className="kp-math-formula">45 ÷ 3 rows = <strong style={{ color: 'var(--warning)' }}>15 per row</strong></div>
              <div className="kp-math-note">
                The 3 rows together must add to 45. For the square to be "magic" every row must have the
                same sum — so each gets exactly one-third: <strong>15</strong>. The same logic applies to columns and diagonals.
              </div>
            </div>
          </div>

          <div className="kp-math-step">
            <div className="kp-math-num">③</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Why must 5 go in the center?</div>
              <div className="kp-math-formula">Center belongs to 4 lines: its row + its column + both diagonals</div>
              <div className="kp-math-note">
                No other cell is in that many lines. The only number that balances all four is the
                middle value of 1–9, which is <strong>5</strong>. Every valid magic square shares this.
              </div>
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--border)', margin: '0.25rem 0' }} />

          <div>
            <div className="kp-math-title" style={{ marginBottom: '0.75rem', textAlign: 'center' }}>
              The General Formula — works for any size magic square
            </div>
            <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: '1rem', textAlign: 'center', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: 2, color: 'var(--warning)', marginBottom: '0.5rem' }}>
                Magic Constant = n × (n² + 1) ÷ 2
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                where <strong style={{ color: 'var(--text)' }}>n</strong> = the number of rows (or columns)
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
              {[
                { part: 'n²', color: 'var(--primary)', label: 'Total cells', explain: 'An n×n board has n² cells. For 3×3 → 3² = 9 cells.' },
                { part: 'n²+1', color: 'var(--secondary)', label: 'One more than total', explain: 'Adding 1 sets up the average trick. For our grid: 9 + 1 = 10.' },
                { part: '÷ 2', color: 'var(--accent)', label: 'Average of 1 and n²', explain: "(1 + 9) ÷ 2 = 5 — the middle value of your number range." },
                { part: 'n ×', color: 'var(--warning)', label: 'Multiply by row count', explain: 'Each of the n rows needs an equal share of the total. Multiply the average by n.' },
              ].map(({ part, color, label, explain }) => (
                <div key={part} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '0.55rem 0.75rem' }}>
                  <code style={{ fontSize: '1rem', fontWeight: 800, color, minWidth: 56, flexShrink: 0, paddingTop: 2 }}>{part}</code>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>{explain}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: 'rgba(247,183,49,0.08)', border: '1px solid rgba(247,183,49,0.3)', borderRadius: 10, padding: '0.85rem 1rem', marginBottom: '0.75rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--warning)' }}>Plug in n = 3 (our 3×3 board):</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontFamily: 'monospace', fontSize: '0.92rem' }}>
                <div>= <strong>3</strong> × (3² + 1) ÷ 2</div>
                <div>= 3 × (<strong>9</strong> + 1) ÷ 2</div>
                <div>= 3 × <strong>10</strong> ÷ 2</div>
                <div>= <strong>30</strong> ÷ 2</div>
                <div style={{ color: 'var(--success)', fontWeight: 800, fontSize: '1.1rem', marginTop: 4 }}>= 15 ✓</div>
              </div>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Same formula for bigger boards:</div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[{n:4,r:34},{n:5,r:65},{n:6,r:111},{n:7,r:175}].map(({ n, r }) => (
                <div key={n} style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.4rem 0.75rem', fontSize: '0.8rem', textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{n}×{n}</div>
                  <div style={{ color: 'var(--warning)', fontWeight: 800 }}>{r}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
