import React, { useState, useCallback } from 'react';

const MESSAGES = [
  'MATHEMATICS IS THE LANGUAGE OF NATURE',
  'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG',
  'ALL THAT GLITTERS IS NOT GOLD',
  'NUMBERS RULE THE UNIVERSE',
  'A MATHEMATICIAN NEVER DIES JUST MOVES TO A HIGHER PLANE',
];

function shiftChar(c, k) {
  if (c < 'A' || c > 'Z') return c;
  return String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26) % 26) + 65);
}

function applyShift(text, k) {
  return text.split('').map(c => shiftChar(c, k)).join('');
}

function letterFreq(text) {
  const freq = {};
  for (const c of text) {
    if (c >= 'A' && c <= 'Z') freq[c] = (freq[c] || 0) + 1;
  }
  return Object.entries(freq).sort(([, a], [, b]) => b - a);
}

function buildGame() {
  const msg   = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
  const shift = Math.floor(Math.random() * 25) + 1; // 1-25
  return { original: msg, shift, cipher: applyShift(msg, shift) };
}

export default function CaesarCipher({ onWin }) {
  const [game, setGame]           = useState(buildGame);
  const [guess, setGuess]         = useState(0);
  const [won, setWon]             = useState(false);
  const [attempts, setAttempts]   = useState(0);
  const [showFreq, setShowFreq]   = useState(false);
  const [showMath, setShowMath]   = useState(false);

  const newGame = useCallback(() => {
    setGame(buildGame());
    setGuess(0); setWon(false); setAttempts(0);
  }, []);

  const decoded    = applyShift(game.cipher, (26 - guess) % 26);
  const isCorrect  = guess === game.shift;

  const submit = () => {
    const next = attempts + 1;
    setAttempts(next);
    if (isCorrect) { setWon(true); onWin?.({ moves: next }); }
  };

  const freqList  = letterFreq(game.cipher);
  const maxCount  = freqList[0]?.[1] ?? 1;
  const topLetter = freqList[0]?.[0] ?? 'E';
  const freqHintShift = ((topLetter.charCodeAt(0) - 69) + 26) % 26; // assume top = E

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', width: '100%', maxWidth: 480 }}>
        {[
          { label: 'Your Shift',  val: guess === 0 ? '—' : guess,  c: 'var(--primary)' },
          { label: 'Attempts',    val: attempts,                     c: 'var(--text-muted)' },
          { label: 'Status',      val: won ? '✓ Solved' : isCorrect ? '✓ Correct!' : '? Guessing',
            c: (won || isCorrect) ? 'var(--success)' : 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.6rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.c }}>{s.val}</div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth: 500, width: '100%' }}>
          <span className="win-icon">🔐</span>
          <div>
            <h3>Cipher Cracked!</h3>
            <p>Shift was <strong>{game.shift}</strong>. Decoded in {attempts} attempt{attempts !== 1 ? 's' : ''}!</p>
          </div>
        </div>
      )}

      {/* Encrypted text */}
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          Encrypted Message
        </div>
        <div style={{
          background: 'rgba(252,92,101,0.06)', border: '1px solid rgba(252,92,101,0.25)',
          borderRadius: 12, padding: '1rem 1.25rem',
          fontSize: '1.1rem', fontWeight: 700, fontFamily: 'monospace',
          letterSpacing: '0.1rem', lineHeight: 1.8, color: '#ff8a95',
          wordBreak: 'break-word',
        }}>
          {game.cipher}
        </div>
      </div>

      {/* Decoded preview */}
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          Live Decode — shift {guess}{guess > 0 ? ` (each cipher letter shifted back by ${guess})` : ''}
        </div>
        <div style={{
          background: isCorrect ? 'rgba(67,233,123,0.08)' : 'rgba(108,99,255,0.06)',
          border: `1px solid ${isCorrect ? 'rgba(67,233,123,0.4)' : 'rgba(108,99,255,0.2)'}`,
          borderRadius: 12, padding: '1rem 1.25rem',
          fontSize: '1.05rem', fontWeight: 600, fontFamily: 'monospace',
          letterSpacing: '0.08rem', lineHeight: 1.8,
          color: isCorrect ? 'var(--success)' : 'var(--text)',
          wordBreak: 'break-word', transition: 'all 0.2s', minHeight: 60,
        }}>
          {guess === 0
            ? <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Drag the slider below to start decoding…</span>
            : decoded}
        </div>
      </div>

      {/* Shift slider */}
      <div style={{ width: '100%', maxWidth: 500 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Shift: <strong style={{ color: 'var(--primary)', fontSize: '1rem' }}>{guess}</strong>
            {guess > 0 && (
              <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                (A → {String.fromCharCode(((0 - guess + 26) % 26) + 65)})
              </span>
            )}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => setGuess(s => Math.max(0, s - 1))} style={{
              width: 30, height: 30, borderRadius: 7, border: '1px solid var(--border)',
              background: 'var(--surface2)', color: 'var(--text)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}>−</button>
            <button onClick={() => setGuess(s => Math.min(25, s + 1))} style={{
              width: 30, height: 30, borderRadius: 7, border: '1px solid var(--border)',
              background: 'var(--surface2)', color: 'var(--text)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}>+</button>
          </div>
        </div>
        <input
          type="range" min={0} max={25} value={guess}
          onChange={e => setGuess(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--primary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
          <span>0</span><span>7</span><span>13</span><span>19</span><span>25</span>
        </div>
      </div>

      <button
        className={`ctrl-btn ${isCorrect ? 'ctrl-btn-primary' : 'ctrl-btn-outline'}`}
        onClick={submit}
        disabled={won || guess === 0}
        style={{ minWidth: 200 }}
      >
        {isCorrect ? '✓ Submit — This is right!' : `Submit shift = ${guess}`}
      </button>

      {/* Frequency analysis panel */}
      <button className="kp-math-toggle" style={{ maxWidth: 500 }} onClick={() => setShowFreq(f => !f)}>
        <span>{showFreq ? '▾' : '▸'}</span>
        <span>📊 Frequency Analysis Hint</span>
      </button>

      {showFreq && (
        <div style={{ width: '100%', maxWidth: 500, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 10 }}>
            Most frequent letters in the cipher text. In English: <strong style={{ color: 'var(--primary)' }}>E T A O N</strong> appear most often.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {freqList.slice(0, 8).map(([letter, count], i) => {
              const pct = (count / maxCount) * 100;
              const isTopEng = i < 5;
              return (
                <div key={letter} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.9rem', width: 20, color: 'var(--primary)', textAlign: 'center' }}>{letter}</span>
                  <div style={{ flex: 1, height: 18, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: isTopEng ? 'var(--primary)' : 'rgba(108,99,255,0.4)', borderRadius: 4, transition: 'width 0.3s' }} />
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', width: 24 }}>{count}×</span>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, padding: '0.75rem', background: 'rgba(247,183,49,0.08)', border: '1px solid rgba(247,183,49,0.3)', borderRadius: 8, fontSize: '0.8rem' }}>
            <strong style={{ color: 'var(--warning)' }}>Hint:</strong> If the most common cipher letter{' '}
            <strong style={{ color: 'var(--primary)' }}>{topLetter}</strong> represents English E,
            the decryption shift would be{' '}
            <strong style={{ color: 'var(--success)', fontSize: '1rem' }}>{freqHintShift}</strong>.
            <button onClick={() => setGuess(freqHintShift)} style={{ marginLeft: 8, padding: '2px 10px', borderRadius: 6, border: '1px solid var(--warning)', background: 'rgba(247,183,49,0.1)', color: 'var(--warning)', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700 }}>
              Try it
            </button>
          </div>
        </div>
      )}

      <button className="ctrl-btn ctrl-btn-outline" onClick={newGame}>New Message</button>

      <button className="kp-math-toggle" style={{ maxWidth: 500 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Caesar Cipher (Modular Arithmetic)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 500 }}>
          {[
            { n: '①', title: 'Caesar cipher = mod 26', body: 'Assign each letter A–Z the value 0–25. Encrypting with shift k: E(x) = (x + k) mod 26. Decrypting: D(y) = (y − k + 26) mod 26. Julius Caesar used shift 3.' },
            { n: '②', title: 'Why it\'s easy to break', body: 'Only 25 possible shifts. A brute-force attack — try all 25 — takes seconds by hand. Frequency analysis can narrow it to 1-2 guesses by checking which shift makes E the most common.' },
            { n: '③', title: 'Frequency analysis', body: 'In English, E appears ~13% of the time. The most frequent letter in ciphertext is likely the encryption of E. So shift = (cipherLetter − E) mod 26. Works even better for longer messages.' },
            { n: '④', title: 'Modern ciphers', body: 'Modern encryption (AES, RSA) uses the same modular arithmetic idea but in vastly larger algebraic structures. AES operates in GF(2⁸) with 2¹²⁸ possible keys — making brute force computationally infeasible.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="kp-math-step">
              <div className="kp-math-num">{n}</div>
              <div><div className="kp-math-title">{title}</div><div className="kp-math-note">{body}</div></div>
            </div>
          ))}
          <div className="kp-math-formula" style={{ textAlign: 'center', letterSpacing: '0.05rem' }}>
            E(x) = (x + k) mod 26 &nbsp;·&nbsp; D(y) = (y − k + 26) mod 26
          </div>
        </div>
      )}
    </div>
  );
}
