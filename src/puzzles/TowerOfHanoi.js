import React, { useState, useCallback } from 'react';

const DISK_COLORS = [
  'linear-gradient(135deg,#fc5c65,#e8304a)',
  'linear-gradient(135deg,#f7b731,#e6a020)',
  'linear-gradient(135deg,#43e97b,#2ecc71)',
  'linear-gradient(135deg,#4facfe,#00b4d8)',
  'linear-gradient(135deg,#6c63ff,#574fd6)',
  'linear-gradient(135deg,#ff6584,#e0547a)',
  'linear-gradient(135deg,#a8edea,#7ecec9)',
];

function buildInitial(n) {
  return [Array.from({ length: n }, (_, i) => n - i), [], []];
}

function minMoves(n) { return Math.pow(2, n) - 1; }

function efficiency(moves, optimal) {
  if (moves === 0) return null;
  const pct = Math.round((optimal / moves) * 100);
  return Math.min(pct, 100);
}

export default function TowerOfHanoi({ onWin }) {
  const [numDisks, setNumDisks] = useState(3);
  const [poles, setPoles] = useState(buildInitial(3));
  const [selected, setSelected] = useState(null);
  const [moves, setMoves] = useState(0);
  const [moveHistory, setMoveHistory] = useState([]);
  const [won, setWon] = useState(false);

  const optimal = minMoves(numDisks);

  const reset = useCallback((n = numDisks) => {
    setNumDisks(n);
    setPoles(buildInitial(n));
    setSelected(null);
    setMoves(0);
    setMoveHistory([]);
    setWon(false);
  }, [numDisks]);

  const handlePoleClick = (poleIdx) => {
    if (won) return;

    if (selected === null) {
      if (poles[poleIdx].length > 0) setSelected(poleIdx);
    } else {
      if (selected === poleIdx) { setSelected(null); return; }

      const from = poles[selected];
      const to = poles[poleIdx];
      const topFrom = from[from.length - 1];
      const topTo = to.length > 0 ? to[to.length - 1] : Infinity;

      if (topFrom < topTo) {
        const next = poles.map(p => [...p]);
        next[poleIdx].push(next[selected].pop());
        const newMoves = moves + 1;
        const label = `${['A','B','C'][selected]}→${['A','B','C'][poleIdx]}`;
        setPoles(next);
        setMoves(newMoves);
        setMoveHistory(prev => [...prev, label]);
        setSelected(null);

        if (next[2].length === numDisks) {
          setWon(true);
          onWin && onWin({ moves: newMoves, min: optimal });
        }
      } else {
        setSelected(poleIdx);
      }
    }
  };

  const isValidTarget = (poleIdx) => {
    if (selected === null || selected === poleIdx) return false;
    const from = poles[selected];
    const to = poles[poleIdx];
    if (from.length === 0) return false;
    return to.length === 0 || from[from.length - 1] < to[to.length - 1];
  };

  const diskWidth = (disk, total) => {
    const min = 40, max = 160;
    return min + ((disk - 1) / (total - 1 || 1)) * (max - min);
  };

  const eff = efficiency(moves, optimal);
  const extraMoves = moves > optimal ? moves - optimal : 0;
  const progressPct = won ? 100 : Math.min((poles[2].length / numDisks) * 100, 99);

  return (
    <div className="hanoi-container">
      {/* Disk selector */}
      <div className="difficulty-selector" style={{ marginBottom: '1rem' }}>
        {[2, 3, 4, 5, 6].map(n => (
          <button
            key={n}
            className={`diff-btn${numDisks === n ? ' active' : ''}`}
            onClick={() => reset(n)}
          >
            {n} Disks
          </button>
        ))}
      </div>

      {/* Live stats bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '0.5rem',
        width: '100%',
        maxWidth: 520,
        marginBottom: '1rem',
      }}>
        {[
          { label: 'Moves Made', value: moves, color: 'var(--primary)' },
          { label: 'Optimal', value: optimal, color: 'var(--success)' },
          { label: 'Extra Moves', value: extraMoves, color: extraMoves > 0 ? 'var(--danger)' : 'var(--text-muted)' },
          { label: 'Efficiency', value: eff !== null ? `${eff}%` : '—', color: eff === 100 ? 'var(--success)' : eff !== null && eff >= 70 ? 'var(--warning)' : 'var(--text-muted)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '0.6rem 0.5rem',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar toward goal */}
      <div style={{ width: '100%', maxWidth: 520, marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
          <span>Progress to Pole C</span>
          <span>{poles[2].length}/{numDisks} disks</span>
        </div>
        <div style={{ height: 8, background: 'var(--surface2)', borderRadius: 4, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{
            height: '100%',
            width: `${progressPct}%`,
            background: won
              ? 'linear-gradient(90deg, var(--success), #38f9d7)'
              : 'linear-gradient(90deg, var(--primary), var(--secondary))',
            borderRadius: 4,
            transition: 'width 0.3s',
          }} />
        </div>
      </div>

      {/* Poles */}
      <div className="hanoi-poles">
        {poles.map((diskStack, poleIdx) => (
          <div
            key={poleIdx}
            className={`pole-wrapper${selected === poleIdx ? ' selected' : ''}${isValidTarget(poleIdx) ? ' valid-target' : ''}`}
            onClick={() => handlePoleClick(poleIdx)}
          >
            <span className="pole-label">{['A', 'B', 'C'][poleIdx]}</span>
            <div className="pole-shaft" />
            <div className="pole-disks">
              {diskStack.map((disk, di) => {
                const isTop = di === diskStack.length - 1;
                return (
                  <div
                    key={disk}
                    className={`disk${isTop ? ' top-disk' : ''}`}
                    style={{
                      width: diskWidth(disk, numDisks),
                      background: DISK_COLORS[(disk - 1) % DISK_COLORS.length],
                    }}
                    title={`Disk ${disk}`}
                  >
                    {disk}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="hanoi-base" />

      {/* Status / hint */}
      {won ? (
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>
            🎉 Solved in {moves} moves!
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Optimal: {optimal} moves ·{' '}
            {moves === optimal
              ? '✨ Perfect solution!'
              : `${extraMoves} extra move${extraMoves !== 1 ? 's' : ''}`}
            {' · '}Efficiency: {eff}%
          </div>
        </div>
      ) : (
        <p className="hanoi-hint">
          {selected !== null
            ? `Disk selected from Pole ${['A','B','C'][selected]} — click a destination`
            : 'Click a pole to pick up the top disk, then click another pole to place it'}
        </p>
      )}

      {/* Move history log */}
      {moveHistory.length > 0 && (
        <div style={{
          width: '100%',
          maxWidth: 520,
          marginTop: '0.75rem',
          background: 'var(--surface2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '0.75rem 1rem',
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
            Move History
          </div>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            maxHeight: 80,
            overflowY: 'auto',
          }}>
            {moveHistory.map((m, i) => (
              <span key={i} style={{
                fontSize: '0.75rem',
                padding: '2px 8px',
                borderRadius: 6,
                background: i === moveHistory.length - 1 ? 'rgba(108,99,255,0.25)' : 'rgba(255,255,255,0.06)',
                color: i === moveHistory.length - 1 ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: 600,
              }}>
                {i + 1}. {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Reset button */}
      <button
        className="ctrl-btn ctrl-btn-outline"
        style={{ marginTop: '0.75rem' }}
        onClick={() => reset(numDisks)}
      >
        Reset
      </button>
    </div>
  );
}
