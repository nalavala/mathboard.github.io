import React, { useState, useMemo } from 'react';

// Magic constant for 4×4: n(n²+1)/2 = 4(16+1)/2 = 34
const MAGIC = 34;
const N = 4;

// Dürer's Melancholia (1514) — the most famous 4×4 magic square
const DURER = [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1];

// All lines that must sum to 34
const ROWS  = [[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15]];
const COLS  = [[0,4,8,12],[1,5,9,13],[2,6,10,14],[3,7,11,15]];
const DIAGS = [[0,5,10,15],[3,6,9,12]];
const ALL_LINES = [...ROWS, ...COLS, ...DIAGS];

// Difficulty: which cells from DURER are pre-filled
const DIFFICULTIES = [
  {
    key: 'easy',
    label: 'Easy',
    desc: '10 cells given',
    // All 4 corners, center 2×2, plus 2 extras — heavily constrained
    given: [0, 3, 5, 6, 9, 10, 12, 15, 1, 14],
  },
  {
    key: 'medium',
    label: 'Medium',
    desc: '5 cells given',
    // 4 corners + center of the board
    given: [0, 3, 12, 15, 5],
  },
  {
    key: 'hard',
    label: 'Hard',
    desc: '2 cells given',
    // Top-left corner and center — minimal anchors
    given: [0, 5],
  },
];

// ── helpers ──────────────────────────────────────────────────────
function buildCells(diffIdx) {
  const given = new Set(DIFFICULTIES[diffIdx].given);
  return Array.from({ length: 16 }, (_, i) =>
    given.has(i) ? String(DURER[i]) : ''
  );
}

function givenSet(diffIdx) {
  return new Set(DIFFICULTIES[diffIdx].given);
}

function lineSum(cells, indices) {
  return indices.reduce((s, i) => s + (cells[i] !== '' ? Number(cells[i]) : 0), 0);
}

function lineStatus(cells, indices) {
  if (!indices.every(i => cells[i] !== '')) return 'partial';
  return lineSum(cells, indices) === MAGIC ? 'ok' : 'wrong';
}

function numUsed(cells) {
  const c = {};
  cells.forEach(v => { if (v !== '') c[v] = (c[v] || 0) + 1; });
  return c;
}

function isSolved(cells) {
  if (cells.some(v => v === '')) return false;
  const nums = cells.map(Number);
  const expected = new Set(Array.from({ length: 16 }, (_, i) => i + 1));
  if (new Set(nums).size !== 16) return false;
  if (!nums.every(n => expected.has(n))) return false;
  return ALL_LINES.every(line => line.reduce((s, i) => s + nums[i], 0) === MAGIC);
}

const CELL_PX = 68;
const GAP = 3;

// ── Sum chip ─────────────────────────────────────────────────────
function SumChip({ cells, indices, label, vertical }) {
  const status = lineStatus(cells, indices);
  const sum = lineSum(cells, indices);
  const filled = indices.filter(i => cells[i] !== '').length;

  const palette = {
    ok:      { bg: 'rgba(67,233,123,0.18)', border: 'var(--success)', color: 'var(--success)' },
    wrong:   { bg: 'rgba(252,92,101,0.18)', border: 'var(--danger)',  color: 'var(--danger)'  },
    partial: { bg: 'var(--surface2)',        border: 'var(--border)',  color: 'var(--text-muted)' },
  }[status];

  return (
    <div title={label} style={{
      background: palette.bg,
      border: `1px solid ${palette.border}`,
      color: palette.color,
      borderRadius: 7,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: vertical ? 38 : CELL_PX,
      height: vertical ? CELL_PX : 38,
      fontSize: '0.82rem',
      fontWeight: 700,
      transition: 'all 0.2s',
      flexShrink: 0,
    }}>
      <span style={{ fontSize: '0.9rem', lineHeight: 1 }}>{filled > 0 ? sum : '—'}</span>
      <span style={{ fontSize: '0.55rem', opacity: 0.7, marginTop: 1 }}>{label}</span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────
export default function MagicSquare4({ onWin }) {
  const [diff, setDiff]         = useState(0);
  const [cells, setCells]       = useState(() => buildCells(0));
  const [givens, setGivens]     = useState(() => givenSet(0));
  const [selected, setSelected] = useState(null);
  const [showMath, setShowMath] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [won, setWon]           = useState(false);
  const [hintStep, setHintStep] = useState(0);

  const used     = useMemo(() => numUsed(cells), [cells]);
  const complete = useMemo(() => isSolved(cells), [cells]);

  const rowStatuses  = useMemo(() => ROWS.map(r  => lineStatus(cells, r)),  [cells]);
  const colStatuses  = useMemo(() => COLS.map(c  => lineStatus(cells, c)),  [cells]);
  const diagStatuses = useMemo(() => DIAGS.map(d => lineStatus(cells, d)), [cells]);

  const wrongCells = useMemo(() => {
    const s = new Set();
    ALL_LINES.forEach(line => {
      if (lineStatus(cells, line) === 'wrong') line.forEach(i => s.add(i));
    });
    return s;
  }, [cells]);

  const okCells = useMemo(() => {
    const s = new Set();
    ALL_LINES.forEach(line => {
      if (lineStatus(cells, line) === 'ok') line.forEach(i => s.add(i));
    });
    return s;
  }, [cells]);

  const allStatuses = [...rowStatuses, ...colStatuses, ...diagStatuses];
  const okCount    = allStatuses.filter(s => s === 'ok').length;
  const wrongCount = allStatuses.filter(s => s === 'wrong').length;
  const filledCount = cells.filter(v => v !== '').length;

  React.useEffect(() => {
    if (complete && !won) { setWon(true); onWin && onWin({ level: DIFFICULTIES[diff].key }); }
  }, [complete, won, onWin, diff]);

  const changeDiff = (idx) => {
    setDiff(idx);
    setCells(buildCells(idx));
    setGivens(givenSet(idx));
    setSelected(null);
    setWon(false);
  };

  const handleCell = (idx) => {
    if (givens.has(idx)) return;
    setSelected(selected === idx ? null : idx);
  };

  const handleNum = (n) => {
    if (selected === null) return;
    const key = String(n);
    if (used[key] && cells[selected] !== key) return; // already placed elsewhere
    const next = [...cells];
    next[selected] = cells[selected] === key ? '' : key; // toggle to erase
    setCells(next);
    setWon(false);
  };

  const erase = () => {
    if (selected === null || givens.has(selected)) return;
    const next = [...cells]; next[selected] = ''; setCells(next);
  };

  const reset  = () => { setCells(buildCells(diff)); setSelected(null); setWon(false); };
  const reveal = () => { setCells(DURER.map(String)); setSelected(null); };

  const HINTS = [
    `The magic constant is 34. Every row, column, and diagonal must sum to exactly 34.`,
    `Sum of 1–16 = 136. Divided by 4 rows = 34. This is the only possible magic sum.`,
    `The four center cells (positions 5,6,9,10) in Dürer's square sum to 34: 10+11+6+7.`,
    `Each 2×2 corner block also sums to 34. Look at top-left: 16+3+5+10 = 34.`,
    `The bottom row of Dürer's square reads 4,15,14,1 — note the year 1514 in the middle!`,
  ];

  return (
    <div className="ms-root">

      {/* Difficulty selector */}
      <div className="difficulty-selector">
        {DIFFICULTIES.map((d, i) => (
          <button
            key={d.key}
            className={`diff-btn${diff === i ? ' active' : ''}`}
            onClick={() => changeDiff(i)}
          >
            {d.label}
            <span style={{ fontSize: '0.65rem', display: 'block', opacity: 0.75 }}>{d.desc}</span>
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="ms-stats" style={{ maxWidth: 480 }}>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--success)' }}>{okCount}</span>
          <span className="ms-stat-label">Lines ✓</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: wrongCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{wrongCount}</span>
          <span className="ms-stat-label">Lines ✗</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--primary)' }}>{filledCount}/16</span>
          <span className="ms-stat-label">Filled</span>
        </div>
        <div className="ms-stat">
          <span className="ms-stat-val" style={{ color: 'var(--warning)' }}>34</span>
          <span className="ms-stat-label">Magic sum</span>
        </div>
      </div>

      {/* Win banner */}
      {complete && (
        <div className="win-banner" style={{ maxWidth: 480, width: '100%' }}>
          <span className="win-icon">🏆</span>
          <div>
            <h3>4×4 Magic Square Solved!</h3>
            <p>All 10 lines sum to 34. Numbers 1–16 each placed exactly once.</p>
          </div>
        </div>
      )}

      {/* ── Board ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: GAP + 2 }}>

        {/* Grid + row sums */}
        <div style={{ display: 'flex', gap: GAP + 2, alignItems: 'flex-start' }}>
          {/* 4×4 Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(4, ${CELL_PX}px)`,
            gridTemplateRows: `repeat(4, ${CELL_PX}px)`,
            gap: GAP,
            background: 'var(--border)',
            border: '2px solid rgba(108,99,255,0.4)',
            borderRadius: 10,
            padding: GAP,
          }}>
            {cells.map((val, idx) => {
              const isGiven    = givens.has(idx);
              const isSelected = selected === idx;
              const isDup      = val !== '' && used[val] > 1;
              const isWrong    = wrongCells.has(idx) && val !== '';
              const isOk       = okCells.has(idx) && !isWrong && val !== '';

              // 3×3 box borders for visual grouping (2×2 sub-squares)
              const row = Math.floor(idx / 4), col = idx % 4;
              const boxRight  = col === 1;
              const boxBottom = row === 1;

              const bg = isGiven
                ? 'rgba(108,99,255,0.18)'
                : isDup || isWrong
                  ? 'rgba(252,92,101,0.15)'
                  : isOk
                    ? 'rgba(67,233,123,0.1)'
                    : isSelected
                      ? 'rgba(108,99,255,0.22)'
                      : val !== ''
                        ? 'var(--surface2)'
                        : 'rgba(255,255,255,0.03)';

              const border = isDup || isWrong
                ? '2px solid rgba(252,92,101,0.55)'
                : isGiven
                  ? '2px solid rgba(108,99,255,0.4)'
                  : isOk
                    ? '2px solid rgba(67,233,123,0.35)'
                    : isSelected
                      ? '2px solid var(--primary)'
                      : val !== ''
                        ? '2px solid var(--border)'
                        : '2px dashed rgba(255,255,255,0.08)';

              const color = isGiven
                ? 'var(--primary)'
                : isDup || isWrong
                  ? 'var(--danger)'
                  : isOk
                    ? 'var(--success)'
                    : 'var(--text)';

              return (
                <div
                  key={idx}
                  onClick={() => handleCell(idx)}
                  style={{
                    borderRadius: 7, background: bg, border, color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: isGiven ? 'default' : 'pointer',
                    fontSize: '1.3rem', fontWeight: 800, userSelect: 'none',
                    transition: 'all 0.15s',
                    boxShadow: isSelected ? '0 0 0 3px rgba(108,99,255,0.25)' : 'none',
                    // Visual sub-square separators
                    borderRight:  boxRight  ? '3px solid rgba(108,99,255,0.3)' : undefined,
                    borderBottom: boxBottom ? '3px solid rgba(108,99,255,0.3)' : undefined,
                  }}
                >
                  {val}
                </div>
              );
            })}
          </div>

          {/* Row sum chips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, paddingTop: GAP }}>
            {ROWS.map((r, i) => (
              <SumChip key={i} cells={cells} indices={r} label={`R${i+1}`} vertical />
            ))}
          </div>
        </div>

        {/* Column sum chips */}
        <div style={{ display: 'flex', gap: GAP, paddingLeft: GAP }}>
          {COLS.map((c, i) => (
            <div key={i} style={{ width: CELL_PX, display: 'flex', justifyContent: 'center' }}>
              <SumChip cells={cells} indices={c} label={`C${i+1}`} />
            </div>
          ))}
        </div>

        {/* Diagonal sum chips */}
        <div style={{ display: 'flex', gap: 8, paddingLeft: GAP, alignItems: 'center' }}>
          <SumChip cells={cells} indices={DIAGS[0]} label="↘ Diag" />
          <SumChip cells={cells} indices={DIAGS[1]} label="↙ Diag" />
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 4 }}>
            Both diagonals must also = 34
          </span>
        </div>
      </div>

      {/* ── Number pad 1–16 horizontal (2 rows of 8) ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, width: '100%', maxWidth: 520 }}>
        {/* Row 1: 1–8 */}
        <div style={{ display: 'flex', gap: 5 }}>
          {Array.from({ length: 8 }, (_, i) => i + 1).map(n => {
            const key = String(n);
            const usedElsewhere = !!used[key] && cells[selected] !== key;
            const isHere = cells[selected] === key;
            return (
              <button
                key={n}
                disabled={usedElsewhere}
                onClick={() => handleNum(n)}
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: 8,
                  border: isHere ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: isHere ? 'rgba(108,99,255,0.25)' : usedElsewhere ? 'rgba(255,255,255,0.02)' : 'var(--surface2)',
                  color: usedElsewhere ? 'rgba(255,255,255,0.18)' : 'var(--text)',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  cursor: usedElsewhere ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s',
                  fontFamily: 'inherit',
                }}
              >
                {n}
              </button>
            );
          })}
        </div>
        {/* Row 2: 9–16 + Erase */}
        <div style={{ display: 'flex', gap: 5 }}>
          {Array.from({ length: 8 }, (_, i) => i + 9).map(n => {
            const key = String(n);
            const usedElsewhere = !!used[key] && cells[selected] !== key;
            const isHere = cells[selected] === key;
            return (
              <button
                key={n}
                disabled={usedElsewhere}
                onClick={() => handleNum(n)}
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: 8,
                  border: isHere ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: isHere ? 'rgba(108,99,255,0.25)' : usedElsewhere ? 'rgba(255,255,255,0.02)' : 'var(--surface2)',
                  color: usedElsewhere ? 'rgba(255,255,255,0.18)' : 'var(--text)',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  cursor: usedElsewhere ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s',
                  fontFamily: 'inherit',
                }}
              >
                {n}
              </button>
            );
          })}
        </div>
        {/* Erase — full width */}
        <button
          onClick={erase}
          style={{
            width: '100%',
            height: 36,
            borderRadius: 8,
            border: '1px solid rgba(252,92,101,0.3)',
            background: 'rgba(252,92,101,0.07)',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          ✕ Erase selected cell
        </button>
      </div>

      {/* Usage tracker 1–16 */}
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 480 }}>
        {Array.from({ length: 16 }, (_, i) => i + 1).map(n => {
          const key = String(n);
          const isDup = used[key] > 1;
          const isUsed = !!used[key] && !isDup;
          return (
            <div key={n} style={{
              width: 26, height: 26, borderRadius: 6,
              border: `1px solid ${isDup ? 'var(--danger)' : isUsed ? 'var(--success)' : 'var(--border)'}`,
              background: isDup ? 'rgba(252,92,101,0.15)' : isUsed ? 'rgba(67,233,123,0.12)' : 'var(--surface2)',
              color: isDup ? 'var(--danger)' : isUsed ? 'var(--success)' : 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.68rem', fontWeight: 700, transition: 'all 0.15s',
            }}>
              {n}
            </div>
          );
        })}
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 4 }}>
          1–16 each once
        </span>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className={`diff-btn${showHint ? ' active' : ''}`}
          onClick={() => { setShowHint(h => !h); setHintStep(s => (s + 1) % HINTS.length); }}
        >
          💡 Hint
        </button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Reset</button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={reveal}>Show Answer</button>
      </div>

      {showHint && (
        <div className="ms-hint-box" style={{ maxWidth: 480 }}>
          {HINTS[hintStep]}
          <span
            style={{ marginLeft: 8, color: 'var(--primary)', cursor: 'pointer', fontWeight: 700 }}
            onClick={() => setHintStep(s => (s + 1) % HINTS.length)}
          >
            Next tip →
          </span>
        </div>
      )}

      {/* ── Mathematical explanation ── */}
      <button className="kp-math-toggle" style={{ maxWidth: 480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>Why does every line sum to 34? (full proof + history)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 480 }}>

          {/* Step 1 */}
          <div className="kp-math-step">
            <div className="kp-math-num">①</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Add all the numbers you'll place: 1 to 16</div>
              <div className="kp-math-formula">
                1+2+3+…+16 = <strong style={{ color: 'var(--primary)' }}>136</strong>
                <br />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Shortcut: n(n+1)/2 = 16×17/2 = 136
                </span>
              </div>
              <div className="kp-math-note">
                You place each of the 16 numbers exactly once. So no matter how you arrange them,
                the entire grid always totals <strong>136</strong>.
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="kp-math-step">
            <div className="kp-math-num">②</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Divide equally across 4 rows</div>
              <div className="kp-math-formula">
                136 ÷ 4 rows = <strong style={{ color: 'var(--warning)', fontSize: '1.1em' }}>34 per row</strong>
              </div>
              <div className="kp-math-note">
                All 4 rows together must sum to 136. For the square to be "magic" every row needs
                the <em>same</em> sum — so each gets one quarter: <strong>34</strong>.
                Identical logic applies to the 4 columns and 2 diagonals.
              </div>
            </div>
          </div>

          {/* Step 3 — General formula */}
          <div className="kp-math-step">
            <div className="kp-math-num">③</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">The general formula for any n×n magic square</div>
              <div style={{
                background: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: '0.8rem',
                textAlign: 'center', fontSize: '1.25rem', fontWeight: 800,
                color: 'var(--warning)', letterSpacing: 1, marginBottom: '0.5rem',
              }}>
                Magic Constant = n × (n² + 1) ÷ 2
              </div>
              {/* Step-by-step substitution */}
              <div style={{ background: 'rgba(247,183,49,0.08)', border: '1px solid rgba(247,183,49,0.3)', borderRadius: 9, padding: '0.75rem', marginBottom: '0.5rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--warning)', marginBottom: '0.4rem' }}>
                  Plug in n = 4:
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div>= <strong>4</strong> × (4² + 1) ÷ 2</div>
                  <div>= 4 × (<strong>16</strong> + 1) ÷ 2</div>
                  <div>= 4 × <strong>17</strong> ÷ 2</div>
                  <div>= <strong>68</strong> ÷ 2</div>
                  <div style={{ color: 'var(--success)', fontWeight: 800, fontSize: '1.05rem', marginTop: 4 }}>= 34 ✓</div>
                </div>
              </div>
              {/* What each part means */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {[
                  { part: 'n²', color: 'var(--primary)',   text: 'Total cells on the board (4×4 = 16 cells)' },
                  { part: 'n²+1', color: 'var(--secondary)', text: 'Sets up the average trick — for us: 16+1 = 17' },
                  { part: '÷ 2', color: 'var(--accent)',   text: 'Finds the average of 1 and n²: (1+16)÷2 = 8.5' },
                  { part: 'n ×', color: 'var(--warning)',  text: 'Multiplies by row count — each row claims its share' },
                ].map(({ part, color, text }) => (
                  <div key={part} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'rgba(255,255,255,0.03)', borderRadius: 7, padding: '0.45rem 0.6rem' }}>
                    <code style={{ fontWeight: 800, color, minWidth: 48, fontSize: '0.88rem', paddingTop: 1 }}>{part}</code>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step 4 — 4×4 vs 3×3 difficulty */}
          <div className="kp-math-step">
            <div className="kp-math-num">④</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Why 4×4 is much harder than 3×3</div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <div style={{ flex: 1, background: 'rgba(108,99,255,0.1)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.5rem', textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>1</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>unique 3×3 solution</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>(ignoring rotations)</div>
                </div>
                <div style={{ flex: 1, background: 'rgba(252,92,101,0.1)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.5rem', textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, color: 'var(--danger)', fontSize: '1.1rem' }}>880</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>unique 4×4 solutions</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>(ignoring rotations)</div>
                </div>
              </div>
              <div className="kp-math-note">
                There is only 1 essentially different 3×3 magic square (the Lo Shu). But there are
                880 essentially different 4×4 magic squares — so many valid answers exist.
              </div>
            </div>
          </div>

          {/* Step 5 — Dürer's special properties */}
          <div className="kp-math-step">
            <div className="kp-math-num">⑤</div>
            <div style={{ flex: 1 }}>
              <div className="kp-math-title">Dürer's Melancholia (1514) — 8 ways to make 34</div>
              <div className="kp-math-note" style={{ marginBottom: '0.6rem' }}>
                The answer shown here is Dürer's square, painted in 1514. It has extraordinary
                hidden properties — far beyond just rows, columns, and diagonals:
              </div>
              {[
                { emoji: '🔲', title: '4 rows sum to 34',         detail: '16+3+2+13, 5+10+11+8, 9+6+7+12, 4+15+14+1' },
                { emoji: '⬇️', title: '4 columns sum to 34',       detail: '16+5+9+4, 3+10+6+15, 2+11+7+14, 13+8+12+1' },
                { emoji: '↘️', title: '2 diagonals sum to 34',      detail: '16+10+7+1 = 34 and 13+11+6+4 = 34' },
                { emoji: '🟦', title: '4 corner cells sum to 34',   detail: '16+13+4+1 = 34' },
                { emoji: '⬛', title: '4 center cells sum to 34',   detail: '10+11+6+7 = 34' },
                { emoji: '🗓️', title: 'Year 1514 hidden in it',     detail: 'Bottom row middle cells: 15 and 14 → year 1514, when Dürer made it' },
              ].map(({ emoji, title, detail }) => (
                <div key={title} style={{ display: 'flex', gap: 8, marginBottom: '0.4rem', alignItems: 'flex-start', background: 'rgba(255,255,255,0.03)', borderRadius: 7, padding: '0.45rem 0.6rem' }}>
                  <span style={{ fontSize: '1rem', flexShrink: 0 }}>{emoji}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 1 }}>{detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison table */}
          <div style={{ height: 1, background: 'var(--border)', margin: '0.25rem 0' }} />
          <div>
            <div className="kp-math-title" style={{ marginBottom: '0.6rem', textAlign: 'center' }}>Magic constants across board sizes</div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {[{n:3,m:15},{n:4,m:34},{n:5,m:65},{n:6,m:111},{n:7,m:175},{n:8,m:260}].map(({ n, m }) => (
                <div key={n} style={{
                  background: n === 4 ? 'rgba(108,99,255,0.2)' : 'rgba(108,99,255,0.08)',
                  border: `1px solid ${n === 4 ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 8, padding: '0.4rem 0.65rem', textAlign: 'center', minWidth: 52,
                }}>
                  <div style={{ fontWeight: 800, color: n === 4 ? 'var(--primary)' : 'var(--text)', fontSize: '0.82rem' }}>{n}×{n}</div>
                  <div style={{ fontWeight: 800, color: 'var(--warning)', fontSize: '1rem' }}>{m}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
