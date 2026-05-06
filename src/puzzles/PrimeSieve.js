import React, { useState, useMemo } from 'react';

// All 25 primes up to 100
const PRIMES_TO_100 = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
const PRIME_SET = new Set(PRIMES_TO_100);

export default function PrimeSieve({ onWin }) {
  const [marked, setMarked]     = useState(new Set()); // primes user clicked
  const [crossed, setCrossed]   = useState(new Set([1])); // composites eliminated
  const [flash, setFlash]       = useState(new Set()); // briefly highlight new multiples
  const [message, setMessage]   = useState('');
  const [msgOk, setMsgOk]       = useState(true);
  const [won, setWon]           = useState(false);
  const [showMath, setShowMath] = useState(false);

  const nextToFind = useMemo(() => {
    for (let n = 2; n <= 100; n++) {
      if (!marked.has(n) && !crossed.has(n)) return n;
    }
    return null;
  }, [marked, crossed]);

  const msg = (text, ok = true) => { setMessage(text); setMsgOk(ok); };

  const handleClick = (n) => {
    if (won || marked.has(n)) return;
    if (crossed.has(n)) { msg(`${n} was already eliminated — it's not prime.`, false); return; }

    const newMarked  = new Set(marked);
    const newCrossed = new Set(crossed);
    const newFlash   = new Set();

    newMarked.add(n);
    let eliminated = 0;
    for (let m = n * 2; m <= 100; m += n) {
      if (!newCrossed.has(m)) { newFlash.add(m); eliminated++; }
      newCrossed.add(m);
    }

    setMarked(newMarked);
    setCrossed(newCrossed);
    setFlash(newFlash);
    setTimeout(() => setFlash(new Set()), 600);
    msg(`✓ ${n} is prime! Crossed out ${eliminated} multiple${eliminated !== 1 ? 's' : ''}.`, true);

    const remaining = Array.from({length:99}, (_,i) => i+2).filter(x => !newMarked.has(x) && !newCrossed.has(x));
    if (remaining.length === 0) {
      setWon(true);
      msg(`🎉 All 25 primes found! The sieve is complete.`, true);
      onWin && onWin({ primes: newMarked.size });
    }
  };

  const hint = () => { if (nextToFind) handleClick(nextToFind); };

  const reset = () => {
    setMarked(new Set()); setCrossed(new Set([1]));
    setFlash(new Set()); setMessage(''); setWon(false);
  };

  const cellType = (n) => {
    if (n === 1)          return 'one';
    if (marked.has(n))    return 'prime';
    if (crossed.has(n))   return 'crossed';
    if (flash.has(n))     return 'flash';
    return 'unknown';
  };

  const STYLES = {
    prime:   { bg:'rgba(108,99,255,0.3)',  border:'2px solid var(--primary)',  color:'var(--primary)',    strike:false, cursor:'default',  glow:true  },
    crossed: { bg:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.18)', strike:true, cursor:'default', glow:false },
    flash:   { bg:'rgba(252,92,101,0.25)', border:'2px solid var(--danger)',   color:'var(--danger)',     strike:false, cursor:'default',  glow:false },
    unknown: { bg:'var(--surface2)',        border:'1px solid var(--border)',   color:'var(--text)',       strike:false, cursor:'pointer',  glow:false },
    one:     { bg:'rgba(255,255,255,0.05)',border:'1px solid var(--border)',   color:'var(--text-muted)', strike:false, cursor:'default',  glow:false },
  };

  const filledCount = marked.size + crossed.size - 1; // -1 for "1"
  const progress = Math.round((filledCount / 99) * 100);

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem', width:'100%' }}>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem', width:'100%', maxWidth:480 }}>
        {[
          { label:'Primes found',    val:`${marked.size} / 25`, color:'var(--primary)' },
          { label:'Composites out',  val:`${crossed.size - 1} / 75`, color:'var(--danger)' },
          { label:'Next to find',    val: nextToFind ?? '—', color:'var(--warning)' },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, padding:'0.6rem', textAlign:'center' }}>
            <div style={{ fontSize:'1.15rem', fontWeight:800, color }}>{val}</div>
            <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div style={{ width:'100%', maxWidth:480 }}>
        <div style={{ height:6, background:'var(--surface2)', borderRadius:3, overflow:'hidden', border:'1px solid var(--border)' }}>
          <div style={{ height:'100%', width:`${progress}%`, background:'linear-gradient(90deg,var(--primary),var(--secondary))', borderRadius:3, transition:'width 0.3s' }} />
        </div>
        <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', textAlign:'right', marginTop:3 }}>{progress}% sieved</div>
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth:480, width:'100%' }}>
          <span className="win-icon">🎉</span>
          <div><h3>Sieve Complete!</h3><p>All 25 primes up to 100 discovered.</p></div>
        </div>
      )}

      {/* Message */}
      {message && (
        <div style={{ fontSize:'0.87rem', color: msgOk ? 'var(--success)' : 'var(--danger)', fontWeight:600, textAlign:'center' }}>
          {message}
        </div>
      )}

      {/* Grid 10×10 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(10,1fr)', gap:4, maxWidth:500 }}>
        {Array.from({length:100}, (_,i) => i+1).map(n => {
          const t = cellType(n);
          const s = STYLES[t];
          return (
            <div
              key={n}
              onClick={() => handleClick(n)}
              title={`${n}${PRIME_SET.has(n) ? ' (prime)' : ''}`}
              style={{
                width:44, height:44,
                borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.8rem', fontWeight:700,
                background:s.bg, border:s.border, color:s.color,
                cursor:s.cursor, transition:'all 0.15s',
                textDecoration: s.strike ? 'line-through' : 'none',
                boxShadow: s.glow ? '0 0 10px rgba(108,99,255,0.35)' : 'none',
              }}
            >
              {n}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:'1rem', fontSize:'0.75rem', color:'var(--text-muted)', flexWrap:'wrap', justifyContent:'center' }}>
        {[
          { color:'var(--primary)', label:'Prime' },
          { color:'rgba(255,255,255,0.2)', label:'Composite (crossed)' },
          { color:'var(--text)', label:'Unknown — click to test' },
          { color:'var(--danger)', label:'Just eliminated' },
        ].map(({ color, label }) => (
          <span key={label} style={{ display:'flex', alignItems:'center', gap:4 }}>
            <span style={{ width:10, height:10, borderRadius:3, background:color, display:'inline-block' }} />
            {label}
          </span>
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center' }}>
        <button className="ctrl-btn ctrl-btn-primary" onClick={hint} disabled={!nextToFind}>
          Next Prime →
        </button>
        <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Reset</button>
      </div>

      {/* Math panel */}
      <button className="kp-math-toggle" style={{ maxWidth:480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>How does the Sieve of Eratosthenes work?</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth:480 }}>
          {[
            { n:'①', title:'Start with all numbers 2–100', body:'Every number begins as a candidate prime. We skip 1 because 1 is neither prime nor composite by definition.' },
            { n:'②', title:'The smallest uncrossed number is always prime', body:'If a number hasn\'t been crossed out, no smaller number divides it — so it must be prime. Start with 2.' },
            { n:'③', title:'Cross out all multiples of that prime', body:'2 is prime → cross out 4, 6, 8 … 100. They\'re all composite (divisible by 2). Repeat for 3 → cross 9,15,21… then 5, 7, etc.' },
            { n:'④', title:'Stop when your prime² exceeds 100', body:'Once you reach primes > √100 = 10, all composites are already crossed. Remaining numbers are prime. That\'s why 11,13,… are automatically safe.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div style={{ background:'rgba(108,99,255,0.1)', border:'1px solid var(--border)', borderRadius:8, padding:'0.75rem', textAlign:'center' }}>
            <div style={{ fontWeight:800, color:'var(--primary)', marginBottom:4 }}>There are exactly 25 primes ≤ 100</div>
            <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>
              2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 61 67 71 73 79 83 89 97
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
