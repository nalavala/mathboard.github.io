import React, { useState, useMemo } from 'react';

function collatzSeq(n) {
  const seq = [n];
  while (n !== 1 && seq.length < 2000) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    seq.push(n);
  }
  return seq;
}

// Famous starting numbers with interesting behaviour
const FAMOUS = [
  { n:6,    label:'6',      note:'Only 8 steps' },
  { n:27,   label:'27',     note:'111 steps — surprisingly long' },
  { n:97,   label:'97',     note:'Shoots up to 9232!' },
  { n:871,  label:'871',    note:'178 steps, peaks at 190996' },
  { n:6171, label:'6171',   note:'261 steps — record for its size' },
];

const BAR_H = 130;

export default function CollatzConjecture({ onWin }) {
  const [input, setInput]       = useState('');
  const [sequence, setSequence] = useState(null);
  const [history, setHistory]   = useState([]);
  const [showMath, setShowMath] = useState(false);
  const [explored, setExplored] = useState(new Set());

  const run = (raw) => {
    const n = parseInt(raw ?? input, 10);
    if (!n || n < 1 || n > 1_000_000) return;
    const seq = collatzSeq(n);
    setSequence(seq);
    setInput(String(n));
    setHistory(prev => {
      const entry = { n, steps: seq.length - 1, max: Math.max(...seq) };
      return [entry, ...prev.filter(e => e.n !== n)].slice(0, 6);
    });
    const newExplored = new Set(explored); newExplored.add(n); setExplored(newExplored);
    if (newExplored.size >= 5) onWin && onWin({ explored: newExplored.size });
  };

  const stats = useMemo(() => {
    if (!sequence) return null;
    return {
      steps: sequence.length - 1,
      max:   Math.max(...sequence),
      evens: sequence.filter(v => v % 2 === 0).length,
      odds:  sequence.filter(v => v % 2 !== 0).length,
      start: sequence[0],
    };
  }, [sequence]);

  const maxVal = sequence ? Math.max(...sequence) : 1;

  // Bar chart: sample down to ≤200 bars if sequence is long
  const bars = useMemo(() => {
    if (!sequence) return [];
    if (sequence.length <= 200) return sequence;
    const step = sequence.length / 200;
    return Array.from({length:200}, (_, i) => sequence[Math.round(i * step)]);
  }, [sequence]);

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem', width:'100%' }}>

      {/* Input */}
      <div style={{ display:'flex', gap:'0.5rem', justifyContent:'center', flexWrap:'wrap' }}>
        <input
          type="number"
          value={input}
          min={1} max={1000000}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="Enter any number (1 – 1,000,000)"
          style={{
            padding:'9px 14px', borderRadius:10, border:'1px solid var(--border)',
            background:'var(--surface2)', color:'var(--text)', fontSize:'1rem',
            fontFamily:'inherit', width:260,
          }}
        />
        <button className="ctrl-btn ctrl-btn-primary" onClick={() => run()}>Run</button>
      </div>

      {/* Famous numbers */}
      <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', justifyContent:'center' }}>
        <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', alignSelf:'center' }}>Try:</span>
        {FAMOUS.map(({ n, label, note }) => (
          <button
            key={n}
            className={`diff-btn${explored.has(n) ? ' active' : ''}`}
            title={note}
            onClick={() => { setInput(String(n)); run(n); }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.5rem', width:'100%', maxWidth:480 }}>
          {[
            { label:'Steps to reach 1', val:stats.steps,             color:'var(--primary)' },
            { label:'Highest value',    val:stats.max.toLocaleString(), color:'var(--warning)' },
            { label:'Even steps (÷2)',  val:stats.evens,              color:'var(--success)' },
            { label:'Odd steps (×3+1)',val:stats.odds,               color:'var(--danger)' },
          ].map(({ label, val, color }) => (
            <div key={label} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, padding:'0.6rem 0.4rem', textAlign:'center' }}>
              <div style={{ fontSize:'1rem', fontWeight:800, color, lineHeight:1.2 }}>{val}</div>
              <div style={{ fontSize:'0.62rem', color:'var(--text-muted)', textTransform:'uppercase', marginTop:2, lineHeight:1.3 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Bar chart */}
      {sequence && (
        <div style={{ width:'100%', maxWidth:520 }}>
          <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:4, textAlign:'center' }}>
            Sequence visualisation — <span style={{ color:'var(--primary)' }}>blue = even (÷2)</span> · <span style={{ color:'var(--danger)' }}>red = odd (×3+1)</span>
          </div>
          <div style={{
            display:'flex', alignItems:'flex-end', gap:1,
            height:BAR_H + 8, overflowX:'auto',
            background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10,
            padding:'6px 8px',
          }}>
            {bars.map((val, i) => (
              <div
                key={i}
                title={`Value: ${val.toLocaleString()}`}
                style={{
                  flexShrink:0,
                  width: Math.max(2, Math.min(6, Math.floor(480 / bars.length))),
                  height: Math.max(2, Math.round((val / maxVal) * BAR_H)),
                  background: val % 2 === 0 ? 'var(--primary)' : 'var(--danger)',
                  borderRadius:'2px 2px 0 0',
                  opacity: 0.85,
                }}
              />
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.68rem', color:'var(--text-muted)', marginTop:2 }}>
            <span>Start: {stats.start.toLocaleString()}</span>
            <span>Peak: {stats.max.toLocaleString()}</span>
            <span>End: 1</span>
          </div>
        </div>
      )}

      {/* History table */}
      {history.length > 0 && (
        <div style={{ width:'100%', maxWidth:480, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'0.4rem 1rem', background:'rgba(108,99,255,0.1)', fontSize:'0.7rem', fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px' }}>
            <span>Start</span><span>Steps</span><span>Peak</span>
          </div>
          {history.map(({ n, steps, max }) => (
            <div
              key={n}
              onClick={() => { setInput(String(n)); run(n); }}
              style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'0.4rem 1rem', borderTop:'1px solid rgba(255,255,255,0.05)', cursor:'pointer', fontSize:'0.85rem', transition:'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}
            >
              <span style={{ fontWeight:700, color:'var(--primary)' }}>{n.toLocaleString()}</span>
              <span>{steps}</span>
              <span style={{ color:'var(--warning)' }}>{max.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {/* Math panel */}
      <button className="kp-math-toggle" style={{ maxWidth:480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>What is the Collatz Conjecture? (Unsolved since 1937!)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth:480 }}>
          <div style={{ background:'rgba(0,0,0,0.25)', borderRadius:10, padding:'1rem', textAlign:'center', marginBottom:'0.75rem' }}>
            <div style={{ fontSize:'1.1rem', fontWeight:800, color:'var(--warning)', marginBottom:'0.4rem' }}>The Rule</div>
            <div style={{ fontFamily:'monospace', fontSize:'0.95rem', lineHeight:1.8 }}>
              If n is <span style={{ color:'var(--primary)' }}>even</span> → n ÷ 2<br/>
              If n is <span style={{ color:'var(--danger)' }}>odd</span> → 3n + 1<br/>
              Repeat until you reach <strong>1</strong>
            </div>
          </div>

          {[
            { n:'①', title:'Every number tested so far reaches 1', body:'Mathematicians have verified this for all numbers up to 2⁶⁸ (about 295 quintillion). Every single one eventually hits 1.' },
            { n:'②', title:'But nobody has proved it for ALL numbers', body:'Despite its simple rule, no mathematician has proven the sequence always reaches 1. It\'s one of the most famous unsolved problems in math.' },
            { n:'③', title:'Why "3n+1" and not "3n"?', body:'If it were just 3n, sequences could grow forever. Adding +1 occasionally causes odd numbers to become even after the next step, keeping the sequence in check — most of the time.' },
            { n:'④', title:'The hailstone analogy', body:'The values rise and fall like hailstones in a cloud — repeatedly going up (×3+1) and then tumbling down (÷2) before finally landing at 1.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div style={{ background:'rgba(252,92,101,0.1)', border:'1px solid rgba(252,92,101,0.3)', borderRadius:8, padding:'0.75rem', textAlign:'center' }}>
            <div style={{ fontWeight:800, color:'var(--danger)', marginBottom:4 }}>Famous quote</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', fontStyle:'italic' }}>
              "Mathematics is not yet ready for such problems." — Paul Erdős (1983)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
