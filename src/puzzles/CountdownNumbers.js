import React, { useState, useCallback } from 'react';

const LARGE_POOL = [25, 50, 75, 100];
const SMALL_POOL = [1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10];
const OPS = ['+', '−', '×', '÷'];

const CONFIGS = [
  { label: 'No Large',   numLarge: 0, desc: '6 small (1–10)'    },
  { label: '1 Large',    numLarge: 1, desc: '1 large + 5 small' },
  { label: '2 Large',    numLarge: 2, desc: '2 large + 4 small' },
  { label: '4 Large',    numLarge: 4, desc: '4 large + 2 small' },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildGame(numLarge) {
  const large = shuffle(LARGE_POOL).slice(0, numLarge);
  const small = shuffle(SMALL_POOL).slice(0, 6 - numLarge);
  const nums = shuffle([...large, ...small]).map((v, i) => ({ id: i, val: v }));
  const target = Math.floor(Math.random() * 899) + 101;
  return { target, nums };
}

function applyOp(a, b, op) {
  if (op === '+') return a + b;
  if (op === '−') return a > b ? a - b : null;
  if (op === '×') return a * b;
  if (op === '÷') return b !== 0 && a % b === 0 ? a / b : null;
  return null;
}

function closestTo(nums, target) {
  let best = Infinity;
  nums.forEach(n => { if (Math.abs(n.val - target) < best) best = Math.abs(n.val - target); });
  return best;
}

export default function CountdownNumbers({ onWin }) {
  const [cfgIdx, setCfgIdx] = useState(1);
  const [game, setGame]     = useState(() => buildGame(1));
  const [avail, setAvail]   = useState(() => buildGame(1).nums);   // re-sync below
  const [sel, setSel]       = useState([]);
  const [op, setOp]         = useState('+');
  const [steps, setSteps]   = useState([]);
  const [snapshots, setSnaps] = useState([]);
  const [won, setWon]       = useState(false);
  const [showMath, setShowMath] = useState(false);

  const newGame = useCallback((idx = cfgIdx) => {
    const g = buildGame(CONFIGS[idx].numLarge);
    setCfgIdx(idx);
    setGame(g);
    setAvail(g.nums);
    setSel([]); setOp('+'); setSteps([]); setSnaps([]); setWon(false);
  }, [cfgIdx]);

  // keep avail in sync with game on first render
  React.useEffect(() => { setAvail(game.nums); }, []); // eslint-disable-line

  const toggleSel = (id) => {
    if (won) return;
    setSel(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev);
  };

  const combine = () => {
    if (sel.length !== 2 || won) return;
    const [idA, idB] = sel;
    const nA = avail.find(n => n.id === idA);
    const nB = avail.find(n => n.id === idB);
    if (!nA || !nB) return;

    let a = nA.val, b = nB.val, res = applyOp(a, b, op);
    if (res === null) { res = applyOp(b, a, op); [a, b] = [b, a]; }
    if (res === null || res <= 0) return;

    const newNum = { id: Date.now(), val: res };
    const nextAvail = avail.filter(n => n.id !== idA && n.id !== idB).concat(newNum);
    const stepStr = `${a} ${op} ${b} = ${res}`;

    setSnaps(s => [...s, avail]);
    setAvail(nextAvail);
    setSteps(s => [...s, stepStr]);
    setSel([]);

    if (res === game.target) {
      setWon(true);
      onWin?.({ moves: steps.length + 1, score: res });
    }
  };

  const undo = () => {
    if (snapshots.length === 0) return;
    setAvail(snapshots[snapshots.length - 1]);
    setSnaps(s => s.slice(0, -1));
    setSteps(s => s.slice(0, -1));
    setSel([]);
    setWon(false);
  };

  const diff = closestTo(avail, game.target);

  const previewLabel = () => {
    if (sel.length !== 2) return 'Pick 2 numbers';
    const [a, b] = sel.map(id => avail.find(n => n.id === id)?.val ?? '?');
    const res = applyOp(a, b, op) ?? applyOp(b, a, op);
    return res !== null && res > 0 ? `= ${res}` : 'Invalid';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>

      <div className="difficulty-selector">
        {CONFIGS.map((c, i) => (
          <button key={c.label} className={`diff-btn${cfgIdx === i ? ' active' : ''}`} onClick={() => newGame(i)}>
            {c.label}
            <span style={{ fontSize: '0.6rem', display: 'block', opacity: 0.7 }}>{c.desc}</span>
          </button>
        ))}
      </div>

      {/* Target */}
      <div style={{
        textAlign: 'center', background: 'rgba(108,99,255,0.1)',
        border: '1px solid rgba(108,99,255,0.35)', borderRadius: 16, padding: '1.1rem 2.5rem',
      }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Target</div>
        <div style={{ fontSize: '3.2rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>{game.target}</div>
        {!won && diff > 0 && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Closest so far: <strong style={{ color: diff <= 5 ? 'var(--warning)' : 'var(--text-muted)' }}>
              {avail.find(n => Math.abs(n.val - game.target) === diff)?.val ?? '—'}
            </strong> (off by {diff})
          </div>
        )}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth: 480, width: '100%' }}>
          <span className="win-icon">🎯</span>
          <div><h3>Target Reached!</h3><p>Found {game.target} in {steps.length} step{steps.length !== 1 ? 's' : ''}!</p></div>
        </div>
      )}

      {/* Available number tiles */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {avail.map(n => {
          const isSel = sel.includes(n.id);
          const isTarget = n.val === game.target;
          return (
            <button
              key={n.id}
              onClick={() => toggleSel(n.id)}
              style={{
                minWidth: 66, height: 66, borderRadius: 14, fontFamily: 'inherit',
                border: `2px solid ${isSel ? 'var(--primary)' : isTarget ? 'var(--success)' : 'var(--border)'}`,
                background: isSel ? 'rgba(108,99,255,0.2)' : isTarget ? 'rgba(67,233,123,0.15)' : 'var(--surface2)',
                color: isSel ? 'var(--primary)' : isTarget ? 'var(--success)' : 'var(--text)',
                fontSize: n.val >= 100 ? '1.1rem' : '1.5rem', fontWeight: 800, cursor: 'pointer',
                transform: isSel ? 'scale(1.08)' : 'scale(1)',
                boxShadow: isSel ? '0 4px 14px rgba(108,99,255,0.3)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {n.val}
            </button>
          );
        })}
      </div>

      {/* Operation row */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        {OPS.map(o => (
          <button key={o} onClick={() => setOp(o)} style={{
            width: 46, height: 46, borderRadius: 10, fontFamily: 'inherit',
            border: `1.5px solid ${op === o ? 'var(--primary)' : 'var(--border)'}`,
            background: op === o ? 'rgba(108,99,255,0.2)' : 'var(--surface2)',
            color: op === o ? 'var(--primary)' : 'var(--text)',
            fontSize: '1.3rem', fontWeight: 700, cursor: 'pointer',
          }}>{o}</button>
        ))}
        <button
          className={`ctrl-btn ${sel.length === 2 ? 'ctrl-btn-primary' : 'ctrl-btn-outline'}`}
          onClick={combine}
          disabled={sel.length !== 2}
          style={{ minWidth: 110, fontFamily: 'inherit' }}
        >
          {previewLabel()}
        </button>
      </div>

      {sel.length < 2 && !won && (
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
          Click 2 number tiles to select them, then pick an operation and combine.
        </p>
      )}

      {/* Step log */}
      {steps.length > 0 && (
        <div style={{ width: '100%', maxWidth: 440, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.85rem 1rem' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Steps Taken</div>
          {steps.map((s, i) => (
            <div key={i} style={{
              fontSize: '0.88rem', padding: '2px 0',
              color: i === steps.length - 1 ? 'var(--text)' : 'var(--text-muted)',
              fontFamily: 'monospace',
            }}>
              {i + 1}. {s}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {steps.length > 0 && (
          <button className="ctrl-btn ctrl-btn-outline" onClick={undo}>↩ Undo</button>
        )}
        <button className="ctrl-btn ctrl-btn-outline" onClick={() => newGame()}>New Game</button>
      </div>

      <button className="kp-math-toggle" style={{ maxWidth: 480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Countdown (Combinatorics &amp; Expression Trees)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 480 }}>
          {[
            { n: '①', title: 'How many expressions are there?', body: 'Combining 6 numbers step-by-step builds a binary expression tree. The number of distinct tree shapes for 6 leaves is the Catalan number C(5) = 42. Multiply by orderings: over 25,000 distinct structures.' },
            { n: '②', title: 'Reachability', body: 'Not every target 101–999 can be hit exactly. But most are reachable, and within 10 of the target is common. Changing the large/small mix dramatically changes which targets are achievable.' },
            { n: '③', title: 'Why whole numbers only?', body: 'Division must give an integer result. This constraint mirrors the UK TV show Countdown (since 1982) and ensures all arithmetic stays in ℤ, keeping the puzzle solvable by mental maths.' },
            { n: '④', title: 'Brute-force vs insight', body: 'A computer can enumerate all solutions in milliseconds. Humans use number sense: primes, factors, multiples of 25/50. Spotting that 75×4=300 or 100+25=125 instantly is a learned skill.' },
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
