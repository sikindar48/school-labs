import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  row: number;
  col: number;
  active: boolean;
}

interface Peg {
  x: number;
  y: number;
}

export function StatisticsSandbox() {
  const [ballCount, setBallCount] = useState(0);
  const [speed, setSpeed] = useState(1); // multiplier
  const [bins, setBins] = useState<number[]>(new Array(11).fill(0));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeBalls = useRef<Ball[]>([]);
  const pegs = useRef<Peg[]>([]);
  const animationRef = useRef<number | null>(null);

  const numRows = 8;
  const numBins = 11;

  // Initialize pegs grid in a triangular shape
  useEffect(() => {
    const tempPegs: Peg[] = [];
    const startY = 40;
    const rowHeight = 16;
    const colWidth = 18;
    const centerX = 125; // center of canvas (250 width)

    for (let r = 0; r < numRows; r++) {
      const y = startY + r * rowHeight;
      const count = r + 1;
      const startX = centerX - ((count - 1) * colWidth) / 2;
      for (let c = 0; c < count; c++) {
        tempPegs.push({
          x: startX + c * colWidth,
          y,
        });
      }
    }
    pegs.current = tempPegs;
  }, []);

  // Update physics and render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const centerX = w / 2;
      const boardBottom = 180;

      // Draw Funnel at the top
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - 15, 5);
      ctx.lineTo(centerX - 5, 25);
      ctx.lineTo(centerX - 5, 35);
      ctx.moveTo(centerX + 15, 5);
      ctx.lineTo(centerX + 5, 25);
      ctx.lineTo(centerX + 5, 35);
      ctx.stroke();

      // Draw Pegs
      ctx.fillStyle = '#475569';
      pegs.current.forEach((peg) => {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, 2.5, 0, 2 * Math.PI);
        ctx.fill();
      });

      // Draw Bin Dividers
      const binWidth = w / numBins;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      for (let i = 1; i < numBins; i++) {
        const bx = i * binWidth;
        ctx.beginPath();
        ctx.moveTo(bx, boardBottom);
        ctx.lineTo(bx, h - 35);
        ctx.stroke();
      }

      // Draw Ground base
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h - 35);
      ctx.lineTo(w, h - 35);
      ctx.stroke();

      // Draw Bins contents (Histogram bars in background)
      const maxBinVal = Math.max(...bins, 1);
      const histMaxH = h - 35 - boardBottom - 5;
      bins.forEach((val, idx) => {
        if (val === 0) return;
        const bx = idx * binWidth;
        const barH = (val / maxBinVal) * histMaxH;
        ctx.fillStyle = 'rgba(139, 92, 246, 0.25)'; // Light purple shadow
        ctx.fillRect(bx + 1, h - 35 - barH, binWidth - 2, barH);
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.45)';
        ctx.strokeRect(bx + 1, h - 35 - barH, binWidth - 2, barH);
      });

      // Update and Draw active balls
      const list = activeBalls.current;
      const gravity = 0.12 * speed;
      const terminalVelocity = 3;

      for (let i = list.length - 1; i >= 0; i--) {
        const ball = list[i];
        ball.vy = Math.min(terminalVelocity, ball.vy + gravity);
        ball.x += ball.vx * speed;
        ball.y += ball.vy * speed;

        // Collision with pegs
        pegs.current.forEach((peg) => {
          const dx = ball.x - peg.x;
          const dy = ball.y - peg.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = 5; // peg radius 2.5 + ball radius 2.5

          if (dist < minDist) {
            // Push out of collision
            const angle = Math.atan2(dy, dx);
            ball.x = peg.x + minDist * Math.cos(angle);
            ball.y = peg.y + minDist * Math.sin(angle);

            // Deflection velocity: bounce off peg
            const leftRight = Math.random() < 0.5 ? -0.7 : 0.7;
            ball.vx = leftRight + (Math.random() - 0.5) * 0.2;
            ball.vy = 0.5; // slow down vertically
          }
        });

        // Landing in Bins
        if (ball.y >= boardBottom) {
          ball.active = false;
          // Determine which bin
          const binIdx = Math.max(0, Math.min(numBins - 1, Math.floor(ball.x / binWidth)));
          setBins((prev) => {
            const updated = [...prev];
            updated[binIdx]++;
            return updated;
          });
          list.splice(i, 1);
          continue;
        }

        // Draw falling ball
        ctx.fillStyle = '#ec4899'; // Pink balls
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 2.5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Draw Normal Distribution Fit Curve overlay
      if (ballCount > 1) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();

        // Compute mean and variance of bins
        let sum = 0;
        let count = 0;
        bins.forEach((val, idx) => {
          sum += val * idx;
          count += val;
        });
        const mean = count > 0 ? sum / count : (numBins - 1) / 2;

        let varSum = 0;
        bins.forEach((val, idx) => {
          varSum += val * (idx - mean) ** 2;
        });
        const variance = count > 1 ? varSum / (count - 1) : 1.5;
        const stdDev = Math.sqrt(variance);

        // Plot curve points
        for (let bx = 0; bx < w; bx++) {
          const binVal = (bx / w) * numBins;
          // Normal distribution equation: f(x) = C * exp(-0.5 * ((x-mu)/sigma)^2)
          const exponent = -0.5 * ((binVal - 0.5 - mean) / (stdDev || 1)) ** 2;
          const normalDensity = (1 / ((stdDev || 1) * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);

          // Scaling height: normalDensity is scaled relative to histMaxH
          const scaledH = normalDensity * count * binWidth * (histMaxH / maxBinVal) * 0.08;
          const plotY = h - 35 - Math.max(0, Math.min(h - 45 - boardBottom, scaledH));

          if (bx === 0) ctx.moveTo(bx, plotY);
          else ctx.lineTo(bx, plotY);
        }
        ctx.stroke();
      }

      // Draw Bin numbers underneath
      ctx.fillStyle = '#64748b';
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i < numBins; i++) {
        ctx.fillText(i.toString(), (i + 0.5) * binWidth, h - 22);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [bins, ballCount, speed]);

  // Drop a single ball from top funnel
  const spawnBall = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const centerX = canvas.width / 2;
    activeBalls.current.push({
      x: centerX + (Math.random() - 0.5) * 4,
      y: 10,
      vx: (Math.random() - 0.5) * 0.2,
      vy: 0.5,
      row: 0,
      col: 0,
      active: true,
    });
    setBallCount((c) => c + 1);
  };

  // Drop many balls
  const spawnMultiple = (n: number) => {
    let dropped = 0;
    const interval = setInterval(() => {
      spawnBall();
      dropped++;
      if (dropped >= n) clearInterval(interval);
    }, 45);
  };

  const handleReset = () => {
    setBallCount(0);
    setBins(new Array(11).fill(0));
    activeBalls.current = [];
  };

  // Calculate live stats
  const totalDropped = bins.reduce((a, b) => a + b, 0);

  const getStatistics = () => {
    if (totalDropped === 0) return { mean: 0, median: 0, mode: 0, stdDev: 0 };

    // Expand to array of values
    const data: number[] = [];
    bins.forEach((val, idx) => {
      for (let i = 0; i < val; i++) data.push(idx);
    });

    // Mean
    const mean = data.reduce((a, b) => a + b, 0) / totalDropped;

    // Median
    data.sort((a, b) => a - b);
    const mid = Math.floor(data.length / 2);
    const median = data.length % 2 !== 0 ? data[mid] : (data[mid - 1] + data[mid]) / 2;

    // Mode
    let maxCount = -1;
    let mode = 0;
    bins.forEach((val, idx) => {
      if (val > maxCount) {
        maxCount = val;
        mode = idx;
      }
    });

    // Standard deviation
    const variance = data.reduce((sum, val) => sum + (val - mean) ** 2, 0) / (totalDropped > 1 ? totalDropped - 1 : 1);
    const stdDev = Math.sqrt(variance);

    return { mean, median, mode, stdDev };
  };

  const stats = getStatistics();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Statistical Sandbox (Galton Board)</h2>
              <p className="text-gray-500 text-xs">Drop balls through pegs to observe the Central Limit Theorem and Bell Curve overlay.</p>
            </div>
            <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full font-bold">
              Class 10/11 Statistics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 p-4">
            <canvas
              ref={canvasRef}
              width={250}
              height={220}
              className="bg-white border rounded-2xl shadow-inner w-full max-w-[320px]"
            />
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Control Panel</h3>
          </Card.Header>
          <Card.Body className="space-y-3 py-2 text-xs">
            <div className="flex gap-2">
              <Button size="sm" className="w-full text-[10px]" onClick={spawnBall}>
                Drop Ball
              </Button>
              <Button size="sm" className="w-full text-[10px] bg-pink-600 hover:bg-pink-700 text-white" onClick={() => spawnMultiple(50)}>
                Drop 50
              </Button>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Simulation Speed</span>
                <span className="font-mono text-purple-700">{speed}x</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            <Button variant="outline" size="sm" className="w-full text-[10px] text-red-500 border-red-200" onClick={handleReset}>
              Reset Board
            </Button>
          </Card.Body>
        </Card>

        {/* Telemetry HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Real-time Statistics</span>
            <div className="grid grid-cols-2 gap-4 text-center font-mono">
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-slate-400">Total Samples (N)</p>
                <p className="text-base font-bold text-pink-400">{totalDropped}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Mean (&mu;)</p>
                <p className="text-base font-bold text-yellow-400">{stats.mean.toFixed(3)}</p>
              </div>
              <div className="border-r border-slate-800 pt-2 border-t border-slate-800">
                <p className="text-[9px] text-slate-400">Median</p>
                <p className="text-base font-bold text-blue-400">{stats.median.toFixed(1)}</p>
              </div>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-[9px] text-slate-400">Std Dev (&sigma;)</p>
                <p className="text-base font-bold text-green-400">{stats.stdDev.toFixed(3)}</p>
              </div>
            </div>
            <div className="text-[8px] text-slate-400 pt-1 text-center font-mono">
              Mode Bin: {stats.mode} | Bins Range: 0 to 10
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
