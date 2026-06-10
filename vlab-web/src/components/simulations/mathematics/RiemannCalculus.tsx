import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

type FunctionKey = 'x^2' | 'sin(x)' | 'x^3 - 2x' | 'cos(x)';

export function RiemannCalculus() {
  const [funcKey, setFuncKey] = useState<FunctionKey>('x^2');
  const [a, setA] = useState(0); // Lower bound
  const [b, setB] = useState(4); // Upper bound
  const [N, setN] = useState(10); // Number of partitions
  const [method, setMethod] = useState<'left' | 'right' | 'mid' | 'trapezoid'>('left');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Define mathematical functions
  const evalFunc = (x: number, key: FunctionKey): number => {
    switch (key) {
      case 'x^2':
        return x * x;
      case 'sin(x)':
        return Math.sin(x);
      case 'x^3 - 2x':
        return x * x * x - 2 * x;
      case 'cos(x)':
        return Math.cos(x);
      default:
        return 0;
    }
  };

  // Exact Analytical Integral
  const evalIntegral = (lower: number, upper: number, key: FunctionKey): number => {
    const antiderivative = (x: number): number => {
      switch (key) {
        case 'x^2':
          return (x * x * x) / 3;
        case 'sin(x)':
          return -Math.cos(x);
        case 'x^3 - 2x':
          return (x * x * x * x) / 4 - x * x;
        case 'cos(x)':
          return Math.sin(x);
        default:
          return 0;
      }
    };
    return antiderivative(upper) - antiderivative(lower);
  };

  // Calculate Riemann Sum
  const calcRiemannSum = (lower: number, upper: number, partitions: number, key: FunctionKey, type: typeof method): number => {
    const dx = (upper - lower) / partitions;
    let sum = 0;

    for (let i = 0; i < partitions; i++) {
      const xLeft = lower + i * dx;
      const xRight = xLeft + dx;
      
      if (type === 'left') {
        sum += evalFunc(xLeft, key) * dx;
      } else if (type === 'right') {
        sum += evalFunc(xRight, key) * dx;
      } else if (type === 'mid') {
        const xMid = xLeft + dx / 2;
        sum += evalFunc(xMid, key) * dx;
      } else if (type === 'trapezoid') {
        sum += ((evalFunc(xLeft, key) + evalFunc(xRight, key)) / 2) * dx;
      }
    }
    return sum;
  };

  // Render function plot and Riemann partitions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Plot configurations (Grid scale)
    const minX = -1.5;
    const maxX = 5.5;
    const minY = funcKey === 'x^3 - 2x' ? -4 : -1.5;
    const maxY = funcKey === 'x^2' ? 18 : funcKey === 'x^3 - 2x' ? 10 : 1.5;

    const toScreenX = (x: number) => ((x - minX) / (maxX - minX)) * w;
    const toScreenY = (y: number) => h - ((y - minY) / (maxY - minY)) * h;

    // Draw grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    // Y-axis grid lines
    for (let x = Math.ceil(minX); x <= Math.floor(maxX); x++) {
      ctx.beginPath();
      ctx.moveTo(toScreenX(x), 0);
      ctx.lineTo(toScreenX(x), h);
      ctx.stroke();
    }
    // X-axis grid lines
    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
      ctx.beginPath();
      ctx.moveTo(0, toScreenY(y));
      ctx.lineTo(w, toScreenY(y));
      ctx.stroke();
    }

    // Draw Main Axis lines (X and Y major axis)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toScreenX(0), 0); ctx.lineTo(toScreenX(0), h); // Y-axis
    ctx.moveTo(0, toScreenY(0)); ctx.lineTo(w, toScreenY(0)); // X-axis
    ctx.stroke();

    // Draw Riemann Rectangles/Trapezoids
    const dx = (b - a) / N;
    ctx.fillStyle = 'rgba(59, 130, 246, 0.35)'; // semi-transparent blue
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 1;

    for (let i = 0; i < N; i++) {
      const xLeft = a + i * dx;
      const xRight = xLeft + dx;

      const yZero = toScreenY(0);
      const xScreenLeft = toScreenX(xLeft);
      const xScreenRight = toScreenX(xRight);
      const wRect = xScreenRight - xScreenLeft;

      if (method === 'left') {
        const yVal = evalFunc(xLeft, funcKey);
        const yScreen = toScreenY(yVal);
        ctx.fillRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
        ctx.strokeRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
      } else if (method === 'right') {
        const yVal = evalFunc(xRight, funcKey);
        const yScreen = toScreenY(yVal);
        ctx.fillRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
        ctx.strokeRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
      } else if (method === 'mid') {
        const yVal = evalFunc(xLeft + dx / 2, funcKey);
        const yScreen = toScreenY(yVal);
        ctx.fillRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
        ctx.strokeRect(xScreenLeft, Math.min(yZero, yScreen), wRect, Math.abs(yZero - yScreen));
      } else if (method === 'trapezoid') {
        const yValLeft = evalFunc(xLeft, funcKey);
        const yValRight = evalFunc(xRight, funcKey);
        const yScreenLeft = toScreenY(yValLeft);
        const yScreenRight = toScreenY(yValRight);

        ctx.beginPath();
        ctx.moveTo(xScreenLeft, yZero);
        ctx.lineTo(xScreenLeft, yScreenLeft);
        ctx.lineTo(xScreenRight, yScreenRight);
        ctx.lineTo(xScreenRight, yZero);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Draw Function Curve f(x)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const resolution = 150;
    for (let i = 0; i <= resolution; i++) {
      const x = minX + (i / resolution) * (maxX - minX);
      const y = evalFunc(x, funcKey);
      if (i === 0) ctx.moveTo(toScreenX(x), toScreenY(y));
      else ctx.lineTo(toScreenX(x), toScreenY(y));
    }
    ctx.stroke();

    // Mark bounds a and b
    ctx.fillStyle = '#1e293b';
    ctx.font = '10px sans-serif';
    ctx.fillText('a', toScreenX(a) - 3, toScreenY(0) + 12);
    ctx.fillText('b', toScreenX(b) - 3, toScreenY(0) + 12);

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(toScreenX(a), toScreenY(evalFunc(a, funcKey)), 4, 0, 2 * Math.PI);
    ctx.arc(toScreenX(b), toScreenY(evalFunc(b, funcKey)), 4, 0, 2 * Math.PI);
    ctx.fill();

  }, [funcKey, a, b, N, method]);

  const exactValue = evalIntegral(a, b, funcKey);
  const approxValue = calcRiemannSum(a, b, N, funcKey, method);
  const percentError = exactValue === 0 ? 0 : Math.abs((approxValue - exactValue) / exactValue) * 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation canvas column */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Calculus & Riemann Sums</h2>
              <p className="text-gray-500 text-xs">Visualize the definite integral as the limit of rectangular area sums.</p>
            </div>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl border">
              {(['left', 'right', 'mid', 'trapezoid'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                    method === m ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex justify-center items-center p-4">
            <canvas
              ref={canvasRef}
              width={380}
              height={220}
              className="bg-white border rounded-2xl shadow-inner w-full max-w-[450px]"
            />
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg text-xs">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Parameters</h3>
          </Card.Header>
          <Card.Body className="space-y-3 py-2">
            {/* Function selector */}
            <div>
              <label className="font-semibold text-gray-700 block mb-1">Select Function f(x):</label>
              <select
                value={funcKey}
                onChange={(e) => {
                  const val = e.target.value as FunctionKey;
                  setFuncKey(val);
                  if (val === 'sin(x)' || val === 'cos(x)') {
                    setA(0);
                    setB(Math.round(Math.PI * 10) / 10);
                  } else {
                    setA(0);
                    setB(4);
                  }
                }}
                className="w-full bg-white border border-gray-300 rounded p-1"
              >
                <option value="x^2">f(x) = x²</option>
                <option value="x^3 - 2x">f(x) = x³ - 2x</option>
                <option value="sin(x)">f(x) = sin(x)</option>
                <option value="cos(x)">f(x) = cos(x)</option>
              </select>
            </div>

            {/* Lower Bound a */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Lower Bound (a)</span>
                <span className="font-mono text-purple-700">{a.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="-1"
                max="3"
                step="0.1"
                value={a}
                onChange={(e) => setA(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Upper Bound b */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Upper Bound (b)</span>
                <span className="font-mono text-purple-700">{b.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="1.5"
                max="5"
                step="0.1"
                value={b}
                onChange={(e) => setB(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Partitions N */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Partitions (N)</span>
                <span className="font-mono text-purple-700">{N}</span>
              </div>
              <input
                type="range"
                min="4"
                max="80"
                step="1"
                value={N}
                onChange={(e) => setN(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Integration Comparison Table HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Integral Analysis</span>
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-red-400">Analytic Integral (Exact)</p>
                <p className="text-sm font-bold text-yellow-400">{exactValue.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-[9px] text-blue-400">Riemann Sum ({method})</p>
                <p className="text-sm font-bold text-blue-400">{approxValue.toFixed(4)}</p>
              </div>
            </div>
            <div className="border-t border-slate-800 pt-2 text-center font-mono">
              <p className="text-[9px] text-slate-400">Approximation Error</p>
              <p className="text-sm font-bold text-emerald-400">{percentError.toFixed(2)}%</p>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
