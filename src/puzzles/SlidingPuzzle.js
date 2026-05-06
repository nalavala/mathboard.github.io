import React, { useState, useCallback, useEffect } from 'react';

function buildSolved(n) {
  const tiles = Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
  return tiles;
}

function shuffle(tiles, n) {
  let arr = [...tiles];
  for (let i = 0; i < 200; i++) {
    const blank = arr.indexOf(0);
    const r = Math.floor(blank / n), c = blank % n;
    const moves = [];
    if (r > 0) moves.push(blank - n);
    if (r < n - 1) moves.push(blank + n);
    if (c > 0) moves.push(blank - 1);
    if (c < n - 1) moves.push(blank + 1);
    const target = moves[Math.floor(Math.random() * moves.length)];
    [arr[blank], arr[target]] = [arr[target], arr[blank]];
  }
  return arr;
}

function isSolved(tiles, n) {
  const solved = buildSolved(n);
  return tiles.every((v, i) => v === solved[i]);
}

export default function SlidingPuzzle({ onWin }) {
  const [n, setN] = useState(3);
  const [tiles, setTiles] = useState(() => shuffle(buildSolved(3), 3));
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const reset = useCallback((size = n) => {
    setN(size);
    setTiles(shuffle(buildSolved(size), size));
    setMoves(0);
    setWon(false);
  }, [n]);

  const handleTileClick = (idx) => {
    if (won) return;
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(idx / n), c1 = idx % n;
    const r2 = Math.floor(blank / n), c2 = blank % n;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const next = [...tiles];
    [next[idx], next[blank]] = [next[blank], next[idx]];
    const newMoves = moves + 1;
    setTiles(next);
    setMoves(newMoves);

    if (isSolved(next, n)) {
      setWon(true);
      onWin && onWin({ moves: newMoves });
    }
  };

  useEffect(() => { reset(3); }, []); // eslint-disable-line

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div className="difficulty-selector">
        {[3, 4].map(size => (
          <button
            key={size}
            className={`diff-btn${n === size ? ' active' : ''}`}
            onClick={() => reset(size)}
          >
            {size}×{size}
          </button>
        ))}
      </div>

      <div
        className="sliding-grid"
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
      >
        {tiles.map((val, idx) => (
          <div
            key={idx}
            className={`tile ${val === 0 ? 'tile-empty' : 'tile-filled'}`}
            onClick={() => handleTileClick(idx)}
          >
            {val !== 0 && val}
          </div>
        ))}
      </div>

      {won ? (
        <p style={{ color: 'var(--success)', fontWeight: 700 }}>
          🎉 Solved in {moves} moves!
        </p>
      ) : (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Click tiles adjacent to the blank space to slide them
        </p>
      )}
    </div>
  );
}
