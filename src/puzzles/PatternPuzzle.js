import React, { useState, useCallback } from 'react';

function generateLevel(level) {
  const types = ['arithmetic', 'geometric', 'fibonacci', 'square', 'prime'];
  const type = types[level % types.length];
  let seq = [];

  if (type === 'arithmetic') {
    const start = Math.floor(Math.random() * 10) + 1;
    const diff = Math.floor(Math.random() * 8) + 2;
    seq = Array.from({ length: 6 }, (_, i) => start + i * diff);
  } else if (type === 'geometric') {
    const start = Math.floor(Math.random() * 3) + 1;
    const ratio = Math.floor(Math.random() * 2) + 2;
    seq = Array.from({ length: 5 }, (_, i) => start * Math.pow(ratio, i));
  } else if (type === 'fibonacci') {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    seq = [a, b];
    for (let i = 2; i < 6; i++) seq.push(seq[i-1] + seq[i-2]);
  } else if (type === 'square') {
    const offset = Math.floor(Math.random() * 5);
    seq = Array.from({ length: 6 }, (_, i) => (i + offset + 1) ** 2);
  } else {
    const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47];
    const start = Math.floor(Math.random() * 10);
    seq = primes.slice(start, start + 6);
  }

  const answerIdx = Math.floor(Math.random() * seq.length);
  const answer = seq[answerIdx];

  const wrongs = new Set([answer]);
  const opts = [answer];
  while (opts.length < 4) {
    const delta = Math.floor(Math.random() * 6) + 1;
    const w = Math.random() > 0.5 ? answer + delta : Math.max(1, answer - delta);
    if (!wrongs.has(w)) { wrongs.add(w); opts.push(w); }
  }

  return { seq, answerIdx, answer, options: opts.sort(() => Math.random() - 0.5), type };
}

const TYPE_LABELS = {
  arithmetic: 'Arithmetic Sequence',
  geometric: 'Geometric Sequence',
  fibonacci: 'Fibonacci-style',
  square: 'Perfect Squares',
  prime: 'Prime Numbers',
};

export default function PatternPuzzle({ onWin }) {
  const [level, setLevel] = useState(0);
  const [puzzle, setPuzzle] = useState(() => generateLevel(0));
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const next = useCallback(() => {
    const nextLevel = level + 1;
    setLevel(nextLevel);
    setPuzzle(generateLevel(nextLevel));
    setChosen(null);
  }, [level]);

  const handleOption = (opt) => {
    if (chosen !== null) return;
    setChosen(opt);
    const correct = opt === puzzle.answer;
    if (correct) {
      const newStreak = streak + 1;
      const newScore = score + (newStreak >= 3 ? 2 : 1);
      setScore(newScore);
      setStreak(newStreak);
      if (newScore >= 10) onWin && onWin({ score: newScore, level });
    } else {
      setStreak(0);
    }
    setTimeout(next, 900);
  };

  const reset = () => {
    setLevel(0);
    setPuzzle(generateLevel(0));
    setChosen(null);
    setScore(0);
    setStreak(0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <span>Score: <strong style={{ color: 'var(--primary)' }}>{score}</strong></span>
        <span>Level: <strong style={{ color: 'var(--warning)' }}>{level + 1}</strong></span>
        {streak >= 3 && <span style={{ color: 'var(--success)' }}>🔥 Streak x{streak}!</span>}
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
          {TYPE_LABELS[puzzle.type]}
        </div>
        <div
          className="pattern-grid"
          style={{ gridTemplateColumns: `repeat(${puzzle.seq.length}, 1fr)` }}
        >
          {puzzle.seq.map((val, i) => (
            <div
              key={i}
              className={`pattern-cell ${i === puzzle.answerIdx ? 'question' : 'revealed'}`}
            >
              {i === puzzle.answerIdx ? '?' : val}
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        What number replaces the <span style={{ color: 'var(--warning)' }}>?</span>
      </div>

      <div className="pattern-options">
        {puzzle.options.map(opt => {
          let cls = 'pattern-option-btn';
          if (chosen !== null) {
            if (opt === puzzle.answer) cls += ' correct';
            else if (opt === chosen) cls += ' wrong';
          }
          return (
            <button key={opt} className={cls} disabled={chosen !== null} onClick={() => handleOption(opt)}>
              {opt}
            </button>
          );
        })}
      </div>

      <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Reset</button>
    </div>
  );
}
