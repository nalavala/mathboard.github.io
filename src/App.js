import React, { useState } from 'react';
import './App.css';
import TowerOfHanoi from './puzzles/TowerOfHanoi';
import SlidingPuzzle from './puzzles/SlidingPuzzle';
import MathQuiz from './puzzles/MathQuiz';
import PatternPuzzle from './puzzles/PatternPuzzle';
import Sudoku from './puzzles/Sudoku';
import KnightPlacement from './puzzles/KnightPlacement';
import MagicSquare from './puzzles/MagicSquare';
import MagicSquare4 from './puzzles/MagicSquare4';
import PrimeSieve from './puzzles/PrimeSieve';
import NimGame from './puzzles/NimGame';
import CollatzConjecture from './puzzles/CollatzConjecture';
import LightsOut from './puzzles/LightsOut';
import MathMind from './puzzles/MathMind';
import CountdownNumbers from './puzzles/CountdownNumbers';
import Nonogram from './puzzles/Nonogram';
import NumberMaze from './puzzles/NumberMaze';
import CaesarCipher from './puzzles/CaesarCipher';

const PUZZLES = [
  {
    id: 'hanoi',
    icon: '🗼',
    title: 'Tower of Hanoi',
    desc: 'Move all disks from pole A to pole C using the fewest moves. A larger disk can never sit on a smaller one.',
    difficulty: 'medium',
    category: 'Logic',
    accent: 'linear-gradient(135deg,#6c63ff,#ff6584)',
  },
  {
    id: 'sliding',
    icon: '🔢',
    title: 'Sliding Puzzle',
    desc: 'Rearrange the numbered tiles into order by sliding them into the empty space. Classic 8-puzzle & 15-puzzle.',
    difficulty: 'medium',
    category: 'Spatial',
    accent: 'linear-gradient(135deg,#43e97b,#38f9d7)',
  },
  {
    id: 'quiz',
    icon: '➕',
    title: 'Math Quiz',
    desc: 'Test your arithmetic speed across addition, subtraction, multiplication and division with a timed format.',
    difficulty: 'easy',
    category: 'Arithmetic',
    accent: 'linear-gradient(135deg,#f7b731,#fc5c65)',
  },
  {
    id: 'pattern',
    icon: '🔍',
    title: 'Number Patterns',
    desc: 'Identify the missing number in arithmetic, geometric, Fibonacci, prime and square sequences.',
    difficulty: 'hard',
    category: 'Patterns',
    accent: 'linear-gradient(135deg,#4facfe,#a78bfa)',
  },
  {
    id: 'sudoku',
    icon: '🧩',
    title: 'Sudoku',
    desc: 'Fill the 9×9 grid so every row, column and 3×3 box contains the digits 1 through 9 exactly once.',
    difficulty: 'hard',
    category: 'Logic',
    accent: 'linear-gradient(135deg,#ff6584,#f7b731)',
  },
  {
    id: 'magic4',
    icon: '🔮',
    title: '4×4 Magic Square',
    desc: 'Place numbers 1–16 in a 4×4 grid so every row, column, and diagonal sums to 34. Three difficulty levels with Dürer\'s famous 1514 solution.',
    difficulty: 'hard',
    category: 'Number Theory',
    accent: 'linear-gradient(135deg,#43e97b,#f7b731)',
  },
  {
    id: 'magic',
    icon: '🔮',
    title: 'Magic Square',
    desc: 'Fill a 3×3 grid with numbers 1–9 so every row, column, and diagonal sums to 15. Discover the Lo Shu square.',
    difficulty: 'medium',
    category: 'Number Theory',
    accent: 'linear-gradient(135deg,#f7b731,#43e97b)',
  },
  {
    id: 'knights',
    icon: '♞',
    title: 'Knight Placement',
    desc: 'Place as many knights as possible on an N×N board so no two attack each other. Find the optimal count and learn why ⌈N²÷2⌉ is the answer.',
    difficulty: 'hard',
    category: 'Combinatorics',
    accent: 'linear-gradient(135deg,#38f9d7,#4facfe)',
  },
  {
    id: 'primes',
    icon: '🔢',
    title: 'Prime Sieve',
    desc: 'Discover all 25 primes up to 100 by running the Sieve of Eratosthenes step by step. Click primes to eliminate their multiples.',
    difficulty: 'easy',
    category: 'Number Theory',
    accent: 'linear-gradient(135deg,#6c63ff,#43e97b)',
  },
  {
    id: 'nim',
    icon: '🪨',
    title: 'Nim Game',
    desc: 'Take turns removing objects from piles. The player who takes the last object wins. Crack the secret XOR strategy to beat the AI.',
    difficulty: 'medium',
    category: 'Game Theory',
    accent: 'linear-gradient(135deg,#fc5c65,#f7b731)',
  },
  {
    id: 'collatz',
    icon: '📈',
    title: 'Collatz Conjecture',
    desc: 'Pick any number: if even divide by 2, if odd multiply by 3 and add 1. Does it always reach 1? Nobody has proved it — explore the mystery.',
    difficulty: 'easy',
    category: 'Unsolved Math',
    accent: 'linear-gradient(135deg,#f7b731,#fc5c65)',
  },
  {
    id: 'lights',
    icon: '💡',
    title: 'Lights Out',
    desc: 'Click cells to toggle them and their neighbours. Turn all lights off. Rooted in linear algebra over GF(2) — every puzzle is solvable.',
    difficulty: 'hard',
    category: 'Binary Logic',
    accent: 'linear-gradient(135deg,#ffd700,#ff6584)',
  },
  {
    id: 'mathmind',
    icon: '🧠',
    title: 'MathMind',
    desc: 'Crack a secret 4-digit code using bull & cow clues. 🐂 = right digit, right spot. 🐄 = right digit, wrong spot. Can you deduce it before your guesses run out?',
    difficulty: 'medium',
    category: 'Deduction',
    accent: 'linear-gradient(135deg,#6c63ff,#fc5c65)',
  },
  {
    id: 'countdown',
    icon: '🎯',
    title: 'Countdown Numbers',
    desc: 'Combine 6 numbers using +, −, ×, ÷ (whole numbers only) to hit a 3-digit target. As seen on the UK TV show Countdown. Needs arithmetic intuition!',
    difficulty: 'hard',
    category: 'Arithmetic',
    accent: 'linear-gradient(135deg,#fc5c65,#4facfe)',
  },
  {
    id: 'nonogram',
    icon: '🖼️',
    title: 'Nonogram',
    desc: 'Fill a 5×5 grid using row and column number clues to reveal a hidden pixel picture. Also called Picross or Paint-by-Numbers. Pure logical deduction — no guessing needed.',
    difficulty: 'medium',
    category: 'Logic',
    accent: 'linear-gradient(135deg,#43e97b,#6c63ff)',
  },
  {
    id: 'numbermaze',
    icon: '🗺️',
    title: 'Number Maze',
    desc: 'Navigate a 5×5 grid moving only right or down. Collect numbers along your path so the total equals the target sum exactly. Plan ahead — every step counts.',
    difficulty: 'medium',
    category: 'Arithmetic',
    accent: 'linear-gradient(135deg,#38f9d7,#f7b731)',
  },
  {
    id: 'caesar',
    icon: '🔐',
    title: 'Caesar Cipher',
    desc: 'A famous quote is encrypted by shifting every letter by a secret amount. Slide the decoder to find the key and reveal the hidden message. Learn frequency analysis!',
    difficulty: 'easy',
    category: 'Cryptography',
    accent: 'linear-gradient(135deg,#f7b731,#6c63ff)',
  },
];

const DIFF_BADGE = { easy: 'badge-easy', medium: 'badge-medium', hard: 'badge-hard' };

function Navbar({ onHome, activePage }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={onHome}>
        <div className="brand-icon">∑</div>
        <span className="brand-name">MathBoard</span>
      </div>
      <div className="navbar-nav">
        <button className={`nav-btn${activePage === 'home' ? ' active' : ''}`} onClick={onHome}>Puzzles</button>
      </div>
    </nav>
  );
}

function Home({ onSelect }) {
  return (
    <>
      <div className="hero">
        <h1>Master Math Through<br /><span>Interactive Puzzles</span></h1>
        <p>Sharpen your logical thinking, pattern recognition, and arithmetic skills with handcrafted challenges.</p>
        <div className="hero-stats">
          <div className="stat">
            <div className="stat-value">{PUZZLES.length}</div>
            <div className="stat-label">Puzzles</div>
          </div>
          <div className="stat">
            <div className="stat-value">∞</div>
            <div className="stat-label">Replay Value</div>
          </div>
          <div className="stat">
            <div className="stat-value">3</div>
            <div className="stat-label">Difficulty Levels</div>
          </div>
        </div>
      </div>

      <div className="puzzles-section">
        <div className="section-title">Choose a Puzzle</div>
        <div className="puzzle-grid">
          {PUZZLES.map(p => (
            <div
              key={p.id}
              className="puzzle-card"
              style={{ '--card-accent': p.accent }}
              onClick={() => onSelect(p)}
            >
              <div className="card-icon">{p.icon}</div>
              <div className="card-title">{p.title}</div>
              <div className="card-desc">{p.desc}</div>
              <div className="card-meta">
                <span className={`badge ${DIFF_BADGE[p.difficulty]}`}>{p.difficulty}</span>
                <span className="badge badge-category">{p.category}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function PuzzlePage({ puzzle, onBack }) {
  const [winData, setWinData] = useState(null);
  const [moves, setMoves] = useState(0);
  const [startTime] = useState(Date.now());

  const handleWin = (data) => setWinData(data);

  const elapsed = () => {
    const s = Math.floor((Date.now() - startTime) / 1000);
    return `${Math.floor(s / 60)}m ${s % 60}s`;
  };

  const PuzzleComponent = {
    hanoi: TowerOfHanoi,
    sliding: SlidingPuzzle,
    quiz: MathQuiz,
    pattern: PatternPuzzle,
    sudoku: Sudoku,
    knights: KnightPlacement,
    magic4: MagicSquare4,
    magic: MagicSquare,
    primes: PrimeSieve,
    nim: NimGame,
    collatz: CollatzConjecture,
    lights: LightsOut,
    mathmind: MathMind,
    countdown: CountdownNumbers,
    nonogram: Nonogram,
    numbermaze: NumberMaze,
    caesar: CaesarCipher,
  }[puzzle.id];

  return (
    <div className="puzzle-page">
      <button className="back-btn" onClick={onBack}>← Back to Puzzles</button>

      {winData && (
        <div className="win-banner">
          <span className="win-icon">🏆</span>
          <div>
            <h3>Puzzle Solved!</h3>
            <p>
              {winData.moves != null && `Completed in ${winData.moves} moves · `}
              {winData.min != null && `Optimal: ${winData.min} · `}
              {winData.score != null && `Score: ${winData.score} · `}
              Time: {elapsed()}
            </p>
          </div>
        </div>
      )}

      <div className="puzzle-header">
        <div className="puzzle-title-group">
          <h2>{puzzle.icon} {puzzle.title}</h2>
          <p>{puzzle.desc}</p>
        </div>
      </div>

      <div className="puzzle-area">
        <PuzzleComponent onWin={handleWin} />
      </div>
    </div>
  );
}

export default function App() {
  const [activePuzzle, setActivePuzzle] = useState(null);

  return (
    <div className="app">
      <Navbar onHome={() => setActivePuzzle(null)} activePage={activePuzzle ? 'puzzle' : 'home'} />
      {activePuzzle
        ? <PuzzlePage puzzle={activePuzzle} onBack={() => setActivePuzzle(null)} />
        : <Home onSelect={setActivePuzzle} />
      }
    </div>
  );
}
