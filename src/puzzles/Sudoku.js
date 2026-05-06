import React, { useState, useCallback } from 'react';

const BASE = [
  [5,3,0,0,7,0,0,0,0],
  [6,0,0,1,9,5,0,0,0],
  [0,9,8,0,0,0,0,6,0],
  [8,0,0,0,6,0,0,0,3],
  [4,0,0,8,0,3,0,0,1],
  [7,0,0,0,2,0,0,0,6],
  [0,6,0,0,0,0,2,8,0],
  [0,0,0,4,1,9,0,0,5],
  [0,0,0,0,8,0,0,7,9],
];

const SOLUTION = [
  [5,3,4,6,7,8,9,1,2],
  [6,7,2,1,9,5,3,4,8],
  [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],
  [4,2,6,8,5,3,7,9,1],
  [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],
  [2,8,7,4,1,9,6,3,5],
  [3,4,5,2,8,6,1,7,9],
];

function isBoardComplete(board) {
  return board.every((row, r) =>
    row.every((val, c) => val === SOLUTION[r][c])
  );
}

export default function Sudoku({ onWin }) {
  const [board, setBoard] = useState(BASE.map(r => [...r]));
  const [selected, setSelected] = useState(null);
  const [activeNum, setActiveNum] = useState(null);
  const [errors, setErrors] = useState({});
  const [won, setWon] = useState(false);

  const reset = useCallback(() => {
    setBoard(BASE.map(r => [...r]));
    setSelected(null);
    setActiveNum(null);
    setErrors({});
    setWon(false);
  }, []);

  const handleCellClick = (r, c) => {
    if (BASE[r][c] !== 0) return;
    setSelected({ r, c });
    if (activeNum !== null) placeNum(r, c, activeNum);
  };

  const placeNum = (r, c, num) => {
    if (BASE[r][c] !== 0 || won) return;
    const next = board.map(row => [...row]);
    next[r][c] = num;
    const key = `${r},${c}`;
    const isErr = num !== SOLUTION[r][c];
    setErrors(prev => ({ ...prev, [key]: isErr }));
    setBoard(next);
    if (!isErr && isBoardComplete(next)) {
      setWon(true);
      onWin && onWin();
    }
  };

  const handleNum = (num) => {
    setActiveNum(activeNum === num ? null : num);
    if (selected) placeNum(selected.r, selected.c, num);
  };

  const erase = () => {
    if (!selected) return;
    const { r, c } = selected;
    if (BASE[r][c] !== 0) return;
    const next = board.map(row => [...row]);
    next[r][c] = 0;
    const key = `${r},${c}`;
    setErrors(prev => { const e = { ...prev }; delete e[key]; return e; });
    setBoard(next);
  };

  const selectedVal = selected ? board[selected.r][selected.c] : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Classic Sudoku — fill in the grid so every row, column and 3×3 box contains 1–9
      </div>

      <div className="sudoku-board">
        {board.map((row, r) =>
          row.map((val, c) => {
            const isGiven = BASE[r][c] !== 0;
            const key = `${r},${c}`;
            const isSel = selected?.r === r && selected?.c === c;
            const isSameNum = !isSel && selectedVal !== 0 && val === selectedVal;
            const isErr = errors[key];
            let cls = 'sudoku-cell';
            if (isGiven) cls += ' given';
            else cls += ' user-input';
            if (isSel) cls += ' selected';
            if (isSameNum) cls += ' same-num';
            if (isErr) cls += ' error';
            if (c === 2 || c === 5) cls += ' box-right';
            if (r === 2 || r === 5) cls += ' box-bottom';
            return (
              <div key={key} className={cls} onClick={() => handleCellClick(r, c)}>
                {val !== 0 ? val : ''}
              </div>
            );
          })
        )}
      </div>

      <div className="sudoku-numpad">
        {[1,2,3,4,5,6,7,8,9].map(n => (
          <button
            key={n}
            className={`num-btn${activeNum === n ? ' active' : ''}`}
            onClick={() => handleNum(n)}
          >
            {n}
          </button>
        ))}
        <button className="num-btn erase" onClick={erase}>✕</button>
      </div>

      <button className="ctrl-btn ctrl-btn-outline" onClick={reset}>Reset</button>

      {won && (
        <p style={{ color: 'var(--success)', fontWeight: 700 }}>🎉 Sudoku Solved!</p>
      )}
    </div>
  );
}
