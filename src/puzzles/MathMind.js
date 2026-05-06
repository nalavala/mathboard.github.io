import React, { useState, useCallback, useRef } from 'react';

const DIFFS = [
  { label: 'Easy',   pool: '1234567',    maxG: 10, desc: '10 guesses · digits 1–7' },
  { label: 'Medium', pool: '0123456789', maxG: 8,  desc: '8 guesses · digits 0–9'  },
  { label: 'Hard',   pool: '0123456789', maxG: 5,  desc: '5 guesses · digits 0–9'  },
];

function makeSecret(pool) {
  const arr = pool.split('').sort(() => Math.random() - 0.5);
  if (arr[0] === '0') {
    const i = arr.findIndex(d => d !== '0');
    if (i !== -1) [arr[0], arr[i]] = [arr[i], arr[0]];
  }
  return arr.slice(0, 4).join('');
}

function scoreGuess(secret, guess) {
  let bulls = 0, cows = 0;
  for (let i = 0; i < 4; i++) {
    if (secret[i] === guess[i]) bulls++;
    else if (secret.includes(guess[i])) cows++;
  }
  return { bulls, cows };
}

export default function MathMind({ onWin }) {
  const [diff, setDiff] = useState(1);
  const [secret, setSecret] = useState(() => makeSecret(DIFFS[1].pool));
  const [input, setInput] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [won, setWon] = useState(false);
  const [showMath, setShowMath] = useState(false);
  const inputRef = useRef();

  const cfg = DIFFS[diff];
  const isLost = !won && guesses.length >= cfg.maxG;

  const newGame = useCallback((d = diff) => {
    setDiff(d);
    setSecret(makeSecret(DIFFS[d].pool));
    setInput(''); setGuesses([]); setWon(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [diff]);

  const submitGuess = () => {
    if (won || isLost || input.length !== 4 || new Set(input).size !== 4) return;
    const result = scoreGuess(secret, input);
    const next = [...guesses, { guess: input, ...result }];
    setGuesses(next);
    setInput('');
    inputRef.current?.focus();
    if (result.bulls === 4) {
      setWon(true);
      onWin?.({ moves: next.length });
    }
  };

  const dupDigit = input.length >= 2 && new Set(input).size < input.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>

      <div className="difficulty-selector">
        {DIFFS.map((d, i) => (
          <button key={d.label} className={`diff-btn${diff === i ? ' active' : ''}`} onClick={() => newGame(i)}>
            {d.label}
            <span style={{ fontSize: '0.6rem', display: 'block', opacity: 0.7 }}>{d.desc}</span>
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', width: '100%', maxWidth: 440 }}>
        {[
          { label: 'Guesses Used', val: guesses.length, c: 'var(--primary)' },
          { label: 'Remaining',    val: Math.max(0, cfg.maxG - guesses.length), c: (cfg.maxG - guesses.length) <= 2 ? 'var(--danger)' : 'var(--success)' },
          { label: 'Digit Pool',   val: diff === 0 ? '1–7' : '0–9', c: 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.6rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.c }}>{s.val}</div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {won && (
        <div className="win-banner" style={{ maxWidth: 440, width: '100%' }}>
          <span className="win-icon">🧠</span>
          <div>
            <h3>Code Cracked!</h3>
            <p>Secret was <strong>{secret}</strong> · Solved in {guesses.length} guess{guesses.length !== 1 ? 'es' : ''}!</p>
          </div>
        </div>
      )}

      {isLost && (
        <div style={{ background: 'rgba(252,92,101,0.12)', border: '1px solid var(--danger)', borderRadius: 12, padding: '1rem 1.5rem', maxWidth: 440, width: '100%', textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: 4 }}>Out of Guesses!</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            The secret was <strong style={{ color: 'var(--text)' }}>{secret}</strong>
          </div>
        </div>
      )}

      {!won && !isLost && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={e => e.key === 'Enter' && submitGuess()}
              placeholder="_ _ _ _"
              maxLength={4}
              autoFocus
              style={{
                width: 155, padding: '0.65rem 1rem', borderRadius: 10,
                border: `1.5px solid ${dupDigit ? 'var(--danger)' : input.length === 4 ? 'var(--primary)' : 'var(--border)'}`,
                background: 'var(--surface2)', color: 'var(--text)',
                fontSize: '1.6rem', fontWeight: 800, letterSpacing: '0.65rem',
                textAlign: 'center', outline: 'none', fontFamily: 'inherit',
                transition: 'border-color 0.15s',
              }}
            />
            <button
              className="ctrl-btn ctrl-btn-primary"
              onClick={submitGuess}
              disabled={input.length !== 4 || dupDigit}
            >
              Guess
            </button>
          </div>
          {dupDigit && (
            <div style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>⚠ All 4 digits must be unique</div>
          )}
        </div>
      )}

      {guesses.length > 0 && (
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
            Guess History — oldest at top
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {guesses.map((g, i) => {
              const isLatest = i === guesses.length - 1;
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.55rem 0.85rem', borderRadius: 10,
                  background: isLatest ? 'rgba(108,99,255,0.08)' : 'var(--surface2)',
                  border: `1px solid ${isLatest ? 'rgba(108,99,255,0.4)' : 'var(--border)'}`,
                }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', width: 20 }}>#{i + 1}</span>

                  <div style={{ display: 'flex', gap: 5 }}>
                    {g.guess.split('').map((d, di) => (
                      <div key={di} style={{
                        width: 34, height: 34, borderRadius: 8,
                        background: 'var(--surface2)', border: '1px solid var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1rem', fontWeight: 800, color: 'var(--text)',
                      }}>
                        {d}
                      </div>
                    ))}
                  </div>

                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {Array.from({ length: 4 }).map((_, k) => (
                        <div key={k} style={{
                          width: 11, height: 11, borderRadius: '50%',
                          background: k < g.bulls ? 'var(--success)'
                            : k < g.bulls + g.cows ? 'var(--warning)'
                            : 'rgba(255,255,255,0.1)',
                          border: k >= g.bulls + g.cows ? '1px solid var(--border)' : 'none',
                        }} />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      🐂{g.bulls} 🐄{g.cows}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {guesses.length === 0 && !won && (
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 400, lineHeight: 1.6 }}>
          Guess a 4-digit code where all digits are <em>unique</em>.<br />
          🐂 Bull = right digit, right spot &nbsp;·&nbsp; 🐄 Cow = right digit, wrong spot
        </p>
      )}

      <button className="ctrl-btn ctrl-btn-outline" onClick={() => newGame()}>New Game</button>

      <button className="kp-math-toggle" style={{ maxWidth: 480 }} onClick={() => setShowMath(m => !m)}>
        <span>{showMath ? '▾' : '▸'}</span>
        <span>The math behind Bulls &amp; Cows (Information Theory)</span>
      </button>

      {showMath && (
        <div className="kp-math-panel" style={{ maxWidth: 480 }}>
          {[
            { n: '①', title: 'Search space', body: 'With 4 unique digits from 0–9 (first ≠ 0): 9×9×8×7 = 4,536 possible codes. Each guess partitions this space into groups of "could still be the answer."' },
            { n: '②', title: 'Information theory', body: 'The maximum information one guess delivers is log₂(4536) ≈ 12 bits. Optimal first guesses like "0129" maximise average information gained per turn.' },
            { n: '③', title: 'Minimax strategy', body: 'The minimax algorithm always picks the guess that minimises the worst-case remaining candidates. It guarantees cracking any 4-digit code in ≤ 7 guesses.' },
            { n: '④', title: 'History', body: 'Bulls & Cows was played on paper in the early 20th century. It inspired the Mastermind board game (1970) and later Wordle (2021), which became a global phenomenon.' },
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
