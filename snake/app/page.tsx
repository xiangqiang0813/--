"use client";
import { useEffect, useRef, useState } from "react";

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [nameInput, setNameInput] = useState("");
  // 游戏状态
  const [snake, setSnake] = useState([{x: 200, y: 200}]);
  const [food, setFood] = useState({x: 0, y: 0});
  const [direction, setDirection] = useState("RIGHT");
  
  // 初始化食物位置
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        spawnFood(ctx);
      }
    }
  }, []);

  // 生成食物
  const spawnFood = (ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    const foodX = Math.floor(Math.random() * (canvas.width / 20)) * 20;
    const foodY = Math.floor(Math.random() * (canvas.height / 20)) * 20;
    setFood({x: foodX, y: foodY});
  };

  // 游戏主循环
  useEffect(() => {
    if (!isPlaying) return;

    const gameLoop = setInterval(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 绘制食物
      ctx.fillStyle = "red";
      ctx.fillRect(food.x, food.y, 20, 20);

      // 移动蛇
      const head = {...snake[0]};
      switch(direction) {
        case "UP": head.y -= 20; break;
        case "DOWN": head.y += 20; break;
        case "LEFT": head.x -= 20; break;
        case "RIGHT": head.x += 20; break;
      }

      // 碰撞检测
      if (
        head.x < 0 || head.x >= canvas.width ||
        head.y < 0 || head.y >= canvas.height ||
        snake.some(segment => segment.x === head.x && segment.y === head.y)
      ) {
        setGameOver(true);
        setIsPlaying(false);
        return;
      }

      // 吃食物检测
      const newSnake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        setScore(score + 10);
        spawnFood(ctx);
      } else {
        newSnake.pop();
      }

      setSnake(newSnake);

      // 绘制蛇
      ctx.fillStyle = "green";
      newSnake.forEach(segment => {
        ctx.fillRect(segment.x, segment.y, 20, 20);
      });

    }, 200);

    return () => clearInterval(gameLoop);
  }, [isPlaying, snake, direction, food, score]);

  // 键盘控制
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying && e.key === " ") {
        setIsPlaying(true);
        setGameOver(false);
        setScore(0);
        setSnake([{x: 200, y: 200}]);
        return;
      }

      switch(e.key) {
        case "ArrowUp":
          if (direction !== "DOWN") setDirection("UP");
          break;
        case "ArrowDown":
          if (direction !== "UP") setDirection("DOWN");
          break;
        case "ArrowLeft":
          if (direction !== "RIGHT") setDirection("LEFT");
          break;
        case "ArrowRight":
          if (direction !== "LEFT") setDirection("RIGHT");
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, direction]);

  // 游戏结束时保存分数
  useEffect(() => {
    if (gameOver && playerName) {
      fetch("/api/save-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player_name: playerName, score }),
      })
      .then(response => {
        if (!response.ok) {
          throw new Error("分数保存失败");
        }
      })
      .catch(error => {
        alert(error.message || "分数保存失败，请稍后重试");
      });
    }
  }, [gameOver, playerName, score]);

  // 开始游戏按钮
  const handleStart = () => {
    if (!nameInput.trim()) {
      alert("请输入玩家名字");
      return;
    }
    setPlayerName(nameInput.trim());
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setSnake([{x: 200, y: 200}]);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-4">贪吃蛇游戏</h1>
      <div className="mb-4">
        得分: {score} | {gameOver ? "游戏结束" : isPlaying ? "游戏中" : "请填写名字并开始"}
      </div>
      {!isPlaying && (
        <div className="mb-4 flex flex-col items-center">
          <input
            type="text"
            placeholder="请输入玩家名字"
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            className="border px-2 py-1 rounded mb-2"
          />
          <button
            onClick={handleStart}
            className="bg-blue-500 text-white px-4 py-1 rounded"
          >
            开始游戏
          </button>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="border border-gray-300"
      />
      <div className="mt-4 text-sm text-gray-600">
        使用方向键控制，空格键重新开始
      </div>
    </div>
  );
}
