import React, { useState, useCallback, useEffect, useRef } from 'react';

const TOTAL = 10;

function generateQ(difficulty) {
  const ops = difficulty === 'easy' ? ['+', '-'] : difficulty === 'medium' ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;

  const range = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 50 : 100;

  if (op === '+') {
    a = Math.floor(Math.random() * range) + 1;
    b = Math.floor(Math.random() * range) + 1;
    answer = a + b;
  } else if (op === '-') {
    a = Math.floor(Math.random() * range) + 1;
    b = Math.floor(Math.random() * a) + 1;
    answer = a - b;
  } else if (op === '×') {
    a = Math.floor(Math.random() * 12) + 1;
    b = Math.floor(Math.random() * 12) + 1;
    answer = a * b;
  } else {
    b = Math.floor(Math.random() * 11) + 2;
    answer = Math.floor(Math.random() * 12) + 1;
    a = b * answer;
  }

  const wrong = new Set([answer]);
  const opts = [answer];
  while (opts.length < 4) {
    const delta = Math.floor(Math.random() * 10) + 1;
    const w = Math.random() > 0.5 ? answer + delta : Math.max(0, answer - delta);
    if (!wrong.has(w)) { wrong.add(w); opts.push(w); }
  }

  return { a, b, op, answer, options: opts.sort(() => Math.random() - 0.5) };
}

export default function MathQuiz({ onWin }) {
  const [difficulty, setDifficulty] = useState('easy');
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const timerRef = useRef(null);

  const startGame = useCallback((diff = difficulty) => {
    setDifficulty(diff);
    setQuestions(Array.from({ length: TOTAL }, () => generateQ(diff)));
    setCurrent(0);
    setScore(0);
    setChosen(null);
    setDone(false);
    setTimeLeft(15);
  }, [difficulty]);

  useEffect(() => { startGame(); }, []); // eslint-disable-line

  useEffect(() => {
    if (done || chosen !== null) return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          advance(null);
          return 15;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [current, chosen, done]); // eslint-disable-line

  function advance(answer) {
    clearInterval(timerRef.current);
    const q = questions[current];
    const correct = answer === q.answer;
    const newScore = correct ? score + 1 : score;
    setChosen(answer ?? -1);

    setTimeout(() => {
      const next = current + 1;
      if (next >= TOTAL) {
        setDone(true);
        setScore(newScore);
        if (newScore >= 8) onWin && onWin({ score: newScore });
      } else {
        setCurrent(next);
        setChosen(null);
        setTimeLeft(15);
        setScore(newScore);
      }
    }, 800);
  }

  if (!questions.length) return null;

  if (done) {
    return (
      <div className="quiz-container">
        <div className="quiz-score">
          <div className="score-big">{score}/{TOTAL}</div>
          <p style={{ margin: '0.5rem 0 1.5rem' }}>
            {score >= 8 ? '🎉 Excellent!' : score >= 6 ? '👍 Good job!' : '📚 Keep practicing!'}
          </p>
          <div className="difficulty-selector" style={{ justifyContent: 'center' }}>
            {['easy', 'medium', 'hard'].map(d => (
              <button key={d} className={`diff-btn${difficulty === d ? ' active' : ''}`} onClick={() => startGame(d)}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="quiz-container">
      <div className="difficulty-selector">
        {['easy', 'medium', 'hard'].map(d => (
          <button key={d} className={`diff-btn${difficulty === d ? ' active' : ''}`} onClick={() => startGame(d)}>
            {d.charAt(0).toUpperCase() + d.slice(1)}
          </button>
        ))}
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <span>Question {current + 1} / {TOTAL}</span>
          <span style={{ color: timeLeft <= 5 ? 'var(--danger)' : 'var(--text-muted)' }}>⏱ {timeLeft}s</span>
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-bar-fill" style={{ width: `${(current / TOTAL) * 100}%` }} />
        </div>
      </div>

      <div className="question-card">
        <div className="question-text">{q.a} {q.op} {q.b} = ?</div>
        <div className="question-meta">Score: {score}</div>
      </div>

      <div className="options-grid">
        {q.options.map(opt => {
          let cls = 'option-btn';
          if (chosen !== null) {
            if (opt === q.answer) cls += ' correct';
            else if (opt === chosen) cls += ' wrong';
          }
          return (
            <button
              key={opt}
              className={cls}
              disabled={chosen !== null}
              onClick={() => advance(opt)}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
