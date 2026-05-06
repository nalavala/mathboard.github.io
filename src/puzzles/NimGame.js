import React, { useState, useCallback } from 'react';

// Optimal move using Nim-sum (XOR)
function nimXOR(piles) { return piles.reduce((x, p) => x ^ p, 0); }

function bestMove(piles) {
  const xor = nimXOR(piles);
  if (xor === 0) {
    // Already losing — take 1 from any non-empty pile
    const i = piles.findIndex(p => p > 0);
    return { pile: i, take: 1 };
  }
  for (let i = 0; i < piles.length; i++) {
    const target = piles[i] ^ xor;
    if (target < piles[i]) return { pile: i, take: piles[i] - target };
  }
}

const CONFIGS = [
  { label:'Easy',   desc:'3 piles · AI blunders',   piles:[3,4,5],     aiAcc:0.4 },
  { label:'Medium', desc:'3 piles · AI tries hard',  piles:[5,7,9],     aiAcc:0.75 },
  { label:'Hard',   desc:'4 piles · AI plays perfect',piles:[3,5,7,9], aiAcc:1.0 },
];

const PILE_COLORS = ['var(--primary)','var(--secondary)','var(--warning)','var(--success)'];

export default function NimGame({ onWin }) {
  const [diff, setDiff]         = useState(0);
  const [piles, setPiles]       = useState([...CONFIGS[0].piles]);
  const [selPile, setSelPile]   = useState(null);
  const [takeCnt, setTakeCnt]   = useState(1);
  const [turn, setTurn]         = useState('player');
  const [winner, setWinner]     = useState(null);
  const [log, setLog]           = useState([]);
  const [showXOR, setShowXOR]   = useState(false);
  const [showMath, setShowMath] = useState(false);

  const addLog = (entry) => setLog(prev => [entry, ...prev].slice(0, 8));

  const reset = useCallback((d = diff) => {
    setDiff(d);
    setPiles([...CONFIGS[d].piles]);
    setSelPile(null); setTakeCnt(1);
    setTurn('player'); setWinner(null); setLog([]);
  }, [diff]);

  const applyMove = (currentPiles, pileIdx, take) => {
    const next = [...currentPiles];
    next[pileIdx] -= take;
    return next;
  };

  const checkWin = (next, lastBy) => next.every(p => p === 0) ? lastBy : null;

  const playerMove = () => {
    if (turn !== 'player' || selPile === null || piles[selPile] < takeCnt) return;

    const next = applyMove(piles, selPile, takeCnt);
    addLog(`You took ${takeCnt} from Pile ${selPile + 1}`);
    setPiles(next);
    setSelPile(null); setTakeCnt(1);

    const w = checkWin(next, 'player');
    if (w) { setTurn('over'); setWinner('player'); onWin && onWin(); return; }

    setTurn('ai');
    setTimeout(() => {
      const cfg = CONFIGS[diff];
      const move = Math.random() < cfg.aiAcc ? bestMove(next) : (() => {
        const ne = next.map((p,i) => ({p,i})).filter(x => x.p > 0);
        const r  = ne[Math.floor(Math.random() * ne.length)];
        return { pile: r.i, take: Math.ceil(Math.random() * r.p) };
      })();

      const afterAI = applyMove(next, move.pile, move.take);
      addLog(`AI took ${move.take} from Pile ${move.pile + 1}`);
      setPiles(afterAI);

      const w2 = checkWin(afterAI, 'ai');
      if (w2) { setTurn('over'); setWinner('ai'); }
      else     { setTurn('player'); }
    }, 900);
  };

  const xorVal = nimXOR(piles);
  const winningPos = xorVal === 0; // current player is in LOSING position when XOR=0

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem', width:'100%' }}>

      {/* Difficulty */}
      <div className="difficulty-selector">
        {CONFIGS.map((c, i) => (
          <button key={c.label} className={`diff-btn${diff === i ? ' active' : ''}`} onClick={() => reset(i)}>
            {c.label}
            <span style={{ fontSize:'0.62rem', display:'block', opacity:0.7 }}>{c.desc}</span>
          </button>
        ))}
      </div>

      {/* Turn indicator */}
      <div style={{ display:'flex', gap:'1rem', alignItems:'center', flexWrap:'wrap', justifyContent:'center' }}>
        {winner ? (
          <div style={{ padding:'0.6rem 1.2rem', borderRadius:10, background: winner==='player' ? 'rgba(67,233,123,0.15)' : 'rgba(252,92,101,0.15)', border:`1px solid ${winner==='player' ? 'var(--success)' : 'var(--danger)'}`, fontWeight:700, color: winner==='player' ? 'var(--success)' : 'var(--danger)' }}>
            {winner === 'player' ? '🏆 You Win!' : '🤖 AI Wins!'}
          </div>
        ) : (
          <div style={{ padding:'0.6rem 1.2rem', borderRadius:10, background: turn==='player' ? 'rgba(108,99,255,0.15)' : 'rgba(247,183,49,0.1)', border:`1px solid ${turn==='player' ? 'var(--primary)' : 'var(--warning)'}`, fontWeight:700, color: turn==='player' ? 'var(--primary)' : 'var(--warning)' }}>
            {turn === 'player' ? '🎮 Your Turn' : '🤖 AI Thinking…'}
          </div>
        )}
        {showXOR && (
          <div style={{ padding:'0.4rem 0.9rem', borderRadius:8, background:'rgba(0,0,0,0.2)', border:'1px solid var(--border)', fontSize:'0.82rem' }}>
            Nim-XOR: <strong style={{ color: xorVal===0 ? 'var(--danger)' : 'var(--success)' }}>{xorVal}</strong>
            &nbsp;·&nbsp;
            {xorVal === 0 ? '🔴 You\'re losing (XOR=0)' : '🟢 Winning position'}
          </div>
        )}
      </div>

      {/* Piles */}
      <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap', justifyContent:'center', alignItems:'flex-end' }}>
        {piles.map((count, pIdx) => (
          <div
            key={pIdx}
            onClick={() => { if (turn==='player' && !winner) { setSelPile(pIdx); setTakeCnt(1); } }}
            style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:'0.5rem',
              cursor: turn==='player' && !winner ? 'pointer' : 'default',
              padding:'0.75rem',
              borderRadius:12,
              border: selPile===pIdx ? `2px solid ${PILE_COLORS[pIdx]}` : '2px solid transparent',
              background: selPile===pIdx ? `rgba(108,99,255,0.08)` : 'transparent',
              transition:'all 0.15s',
            }}
          >
            <span style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.8px' }}>
              Pile {pIdx + 1}
            </span>
            {/* Dots */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:4, minHeight:80, alignContent:'start' }}>
              {Array.from({length: count}).map((_, i) => (
                <div key={i} style={{ width:22, height:22, borderRadius:'50%', background:PILE_COLORS[pIdx], boxShadow:`0 2px 6px ${PILE_COLORS[pIdx]}55` }} />
              ))}
            </div>
            <span style={{ fontSize:'1.2rem', fontWeight:800, color:PILE_COLORS[pIdx] }}>{count}</span>
            {showXOR && (
              <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>bin: {count.toString(2).padStart(4,'0')}</span>
            )}
          </div>
        ))}
      </div>

      {/* Move controls */}
      {turn === 'player' && !winner && selPile !== null && (
        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center', flexWrap:'wrap', justifyContent:'center', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:12, padding:'0.85rem 1.25rem' }}>
          <span style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>
            Pile {selPile + 1} selected · Take:
          </span>
          <div style={{ display:'flex', gap:4 }}>
            {Array.from({length: piles[selPile]}, (_,i) => i+1).map(n => (
              <button
                key={n}
                onClick={() => setTakeCnt(n)}
                style={{
                  width:36, height:36, borderRadius:8,
                  border: takeCnt===n ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: takeCnt===n ? 'rgba(108,99,255,0.25)' : 'var(--surface2)',
                  color:'var(--text)', fontWeight:700, fontSize:'0.9rem', cursor:'pointer', fontFamily:'inherit',
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <button className="ctrl-btn ctrl-btn-primary" onClick={playerMove}>
            Confirm
          </button>
        </div>
      )}

      {turn === 'player' && !winner && selPile === null && (
        <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', textAlign:'center' }}>
          Click a pile to select it, then choose how many to take
        </p>
      )}

      {/* Controls */}
      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center' }}>
        <button className={`diff-btn${showXOR ? ' active' : ''}`} onClick={() => setShowXOR(x => !x)}>
          🔢 Show XOR
        </button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={() => reset()}>New Game</button>
      </div>

      {/* Move log */}
      {log.length > 0 && (
        <div style={{ width:'100%', maxWidth:440, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, padding:'0.75rem 1rem' }}>
          <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:6 }}>Move Log</div>
          {log.map((entry, i) => (
            <div key={i} style={{ fontSize:'0.82rem', color: i===0 ? 'var(--text)' : 'var(--text-muted)', padding:'2px 0' }}>
              {entry}
            </div>
          ))}
        </div>
      )}

      {/* Math explanation */}
      <button className="kp-math-toggle" style={{ maxWidth:480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The secret winning strategy (XOR / Nim theory)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth:480 }}>
          {[
            { n:'①', title:'What is Nim-sum (XOR)?', body:'Write each pile size in binary. XOR each column: 0+0=0, 1+0=1, 1+1=0 (no carry). The result is the Nim-sum.' },
            { n:'②', title:'The golden rule', body:'If the Nim-sum of all piles is 0, the CURRENT player is in a losing position (assuming perfect play). If it\'s non-zero, the current player can WIN.' },
            { n:'③', title:'How to make the winning move', body:'Find any pile where removing some objects makes the Nim-sum equal 0. You can always do this when Nim-sum ≠ 0.' },
            { n:'④', title:'Why does this work?', body:'Every move from Nim-sum=0 necessarily creates Nim-sum≠0 for your opponent. From Nim-sum≠0 there always exists a move to Nim-sum=0. This alternation continues until piles are empty.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:8, padding:'0.75rem', fontFamily:'monospace', fontSize:'0.82rem' }}>
            <div style={{ marginBottom:4, fontWeight:700, color:'var(--primary)' }}>Example: piles [3, 5, 6]</div>
            <div>3 = 011</div>
            <div>5 = 101</div>
            <div>6 = 110</div>
            <div style={{ borderTop:'1px solid var(--border)', marginTop:4, paddingTop:4, color:'var(--warning)', fontWeight:700 }}>
              XOR = 000 = 0 → losing position for the player to move
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
