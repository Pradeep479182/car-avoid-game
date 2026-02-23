import { useEffect, useState, useRef } from "react";
import "./App.css";

function App() {
  const ROAD_WIDTH = 300;
  const LANE_WIDTH = 100;
  const CAR_SIZE = 60;
  const GAME_HEIGHT = 600;
  const LANES = [0, 100, 200];

  const [playerLane, setPlayerLane] = useState(1);
  const [enemies, setEnemies] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [roadOffset, setRoadOffset] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(6);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes = 600 seconds

  const gameLoopRef = useRef(null);
  const enemySpawnRef = useRef(null);
  const timerRef = useRef(null);
  const keyPressRef = useRef({});
  const playerLaneRef = useRef(playerLane);

  // Update player lane ref
  useEffect(() => {
    playerLaneRef.current = playerLane;
  }, [playerLane]);

  // Initialize game
  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setPlayerLane(1);
    setEnemies([]);
    setRoadOffset(0);
    setGameSpeed(6);
    setTimeLeft(600); // Reset timer to 10 minutes
    keyPressRef.current = {};
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameStarted || gameOver) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (playerLaneRef.current > 0) {
          setPlayerLane((prev) => prev - 1);
        }
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (playerLaneRef.current < 2) {
          setPlayerLane((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameStarted, gameOver]);

  // Timer for 3-minute limit
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          setGameOver(true); // End game when time runs out
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [gameStarted, gameOver]);

  // Enemy spawning
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    enemySpawnRef.current = setInterval(() => {
      const newEnemy = {
        id: Math.random(),
        lane: Math.floor(Math.random() * 3),
        y: -CAR_SIZE,
      };
      setEnemies((prev) => [...prev, newEnemy]);
    }, 1200 - gameSpeed * 50);

    return () => clearInterval(enemySpawnRef.current);
  }, [gameStarted, gameOver, gameSpeed]);

  // Main game loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    gameLoopRef.current = setInterval(() => {
      // Update road animation
      setRoadOffset((prev) => (prev + gameSpeed) % 60);

      // Update score and speed
      setScore((prev) => {
        const newScore = prev + 1;
        const newSpeed = 6 + Math.floor(newScore / 500);
        setGameSpeed(Math.min(newSpeed, 15));
        return newScore;
      });

      // Update enemies
      setEnemies((prev) => {
        const updated = prev
          .map((enemy) => ({ ...enemy, y: enemy.y + gameSpeed }))
          .filter((enemy) => enemy.y < GAME_HEIGHT);

        // Check collisions
        updated.forEach((enemy) => {
          const playerX = LANES[playerLane];
          const enemyX = LANES[enemy.lane];
          const isCollision =
            enemy.y > GAME_HEIGHT - 120 &&
            enemy.y < GAME_HEIGHT - 50 &&
            playerX === enemyX;

          if (isCollision) {
            setGameOver(true);
          }
        });

        return updated;
      });
    }, 50);

    return () => clearInterval(gameLoopRef.current);
  }, [gameStarted, gameOver, playerLane, gameSpeed]);

  const playerX = LANES[playerLane];

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>🏎️ COLOUR ROAD RACER</h1>
        <div className="score-board">
          <div className="score-display">
            <span className="label">Score:</span>
            <span className="value">{score}</span>
          </div>
          <div className="speed-display">
            <span className="label">Speed:</span>
            <span className="value">{gameSpeed.toFixed(1)}</span>
          </div>
          {gameStarted && (
            <div className="timer-display">
              <span className="label">Time:</span>
              <span className={`value ${timeLeft <= 30 ? 'warning' : ''}`}>
                {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
              </span>
            </div>
          )}
        </div>
      </div>

      {!gameStarted && (
        <div className="start-screen">
          <div className="start-content">
             <h2>Welcome to Colour Road Racer</h2>
            <p>Use LEFT ⬅️ and RIGHT ➡️ arrow keys to move</p>
            <p>Avoid the red cars and survive as long as possible!</p>
            <button className="start-button" onClick={startGame}>
              START GAME
            </button>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-content">
            <h2>GAME OVER 💥</h2>
            <p className="final-score">Final Score: {score}</p>
            <button className="restart-button" onClick={startGame}>
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}

      <div className="game-area">
        {/* Animated Road Background */}
        <div className="road-background">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="road-stripe"
              style={{
                transform: `translateY(${roadOffset - i * 60}px)`,
              }}
            />
          ))}
        </div>

        {/* Left Lane Guide */}
        <div className="lane-divider left-divider" />
        {/* Right Lane Guide */}
        <div className="lane-divider right-divider" />

        {/* Enemy Cars */}
        {gameStarted &&
          enemies.map((enemy) => (
            <div
              key={enemy.id}
              className="enemy-car"
              style={{
                left: `${LANES[enemy.lane]}px`,
                top: `${enemy.y}px`,
              }}
            >
              <div className="car-body red-car">
                <div className="car-window" />
                <div className="car-lights">
                  <div className="light" />
                  <div className="light" />
                </div>
              </div>
            </div>
          ))}

        {/* Player Car */}
        {gameStarted && (
          <div
            className="player-car"
            style={{
              left: `${playerX}px`,
              bottom: "20px",
            }}
          >
            <div className="car-body player-car-body">
              <div className="car-window" />
              <div className="car-lights">
                <div className="light" />
                <div className="light" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="controls-buttons">
        <button 
          className="control-btn left-btn"
          onClick={() => {
            if (gameStarted && !gameOver && playerLane > 0) {
              setPlayerLane((prev) => prev - 1);
            }
          }}
          disabled={!gameStarted || gameOver || playerLane === 0}
        >
          ⬅️ LEFT
        </button>
        <button 
          className="control-btn right-btn"
          onClick={() => {
            if (gameStarted && !gameOver && playerLane < 2) {
              setPlayerLane((prev) => prev + 1);
            }
          }}
          disabled={!gameStarted || gameOver || playerLane === 2}
        >
          RIGHT ➡️
        </button>
      </div>
    </div>
  );
}

export default App;