import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Trial {
  id: number;
  length: number;
  mass: number;
  gravity: number;
  damping: number;
  period: number;
}

export function Pendulum() {
  // Simulation parameters
  const [length, setLength] = useState(1.0); // m
  const [gravity, setGravity] = useState(9.8); // m/s^2
  const [mass, setMass] = useState(0.2); // kg
  const [damping, setDamping] = useState(0.05); // damping coefficient
  const [initialAngle, setInitialAngle] = useState(30); // degrees

  // Physics state
  const [theta, setTheta] = useState((30 * Math.PI) / 180); // radians
  const [omega, setOmega] = useState(0.0); // rad/s
  const [period, setPeriod] = useState(2 * Math.PI * Math.sqrt(1.0 / 9.8));
  const [isRunning, setIsRunning] = useState(false);
  const [oscillationCount, setOscillationCount] = useState(0);

  // Observation trials
  const [trials, setTrials] = useState<Trial[]>([
    { id: 1, length: 0.5, mass: 0.2, gravity: 9.8, damping: 0.05, period: 1.42 },
    { id: 2, length: 1.0, mass: 0.2, gravity: 9.8, damping: 0.05, period: 2.01 },
    { id: 3, length: 1.5, mass: 0.2, gravity: 9.8, damping: 0.05, period: 2.46 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const stateRef = useRef({ theta: (30 * Math.PI) / 180, omega: 0.0, isDragging: false });
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);
  const lastTimeRef = useRef<number>(0);
  const lastSignRef = useRef<number>(0);
  const lastZeroCrossRef = useRef<number>(0);

  // Sync state values with ref
  useEffect(() => {
    if (!stateRef.current.isDragging) {
      stateRef.current.theta = (initialAngle * Math.PI) / 180;
      stateRef.current.omega = 0.0;
      setTheta(stateRef.current.theta);
      setOmega(0.0);
      setOscillationCount(0);
      lastZeroCrossRef.current = 0;
      lastSignRef.current = 0;
    }
  }, [initialAngle]);

  // Recalculate theoretical period
  useEffect(() => {
    // Formula T = 2pi * sqrt(L/g)
    const T = 2 * Math.PI * Math.sqrt(length / gravity);
    setPeriod(T);
  }, [length, gravity]);

  // Handle physics integration & rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getAcceleration = (t: number, w: number) => {
      return -(gravity / length) * Math.sin(t) - damping * w;
    };

    const updatePhysics = (dt: number) => {
      if (stateRef.current.isDragging || !isRunning) return;

      // RK4 Integration step
      const t1 = stateRef.current.theta;
      const w1 = stateRef.current.omega;
      const a1 = getAcceleration(t1, w1);

      const t2 = t1 + 0.5 * dt * w1;
      const w2 = w1 + 0.5 * dt * a1;
      const a2 = getAcceleration(t2, w2);

      const t3 = t1 + 0.5 * dt * w2;
      const w3 = w1 + 0.5 * dt * a2;
      const a3 = getAcceleration(t3, w3);

      const t4 = t1 + dt * w3;
      const w4 = w1 + dt * a3;
      const a4 = getAcceleration(t4, w4);

      const dTheta = (dt / 6) * (w1 + 2 * w2 + 2 * w3 + w4);
      const dOmega = (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);

      stateRef.current.theta += dTheta;
      stateRef.current.omega += dOmega;

      // Oscillation counter based on zero-crossing of velocity (omega)
      const currentSign = Math.sign(stateRef.current.omega);
      if (lastSignRef.current !== 0 && currentSign !== lastSignRef.current) {
        setOscillationCount((c) => c + 0.5);
      }
      if (currentSign !== 0) {
        lastSignRef.current = currentSign;
      }

      setTheta(stateRef.current.theta);
      setOmega(stateRef.current.omega);
    };

    const render = (time: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = time;
      let dt = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      // Cap dt to avoid large jumps during lag spikes
      if (dt > 0.1) dt = 0.1;

      // Update physics
      updatePhysics(dt);

      // Canvas dimensions & scale
      const width = canvas.width;
      const height = canvas.height;
      const pivotX = width / 2;
      const pivotY = 50;
      // Scale: 1m = 180 pixels
      const pixelLength = length * 160;

      const bobX = pivotX + pixelLength * Math.sin(stateRef.current.theta);
      const bobY = pivotY + pixelLength * Math.cos(stateRef.current.theta);

      // Update trail
      if (isRunning && !stateRef.current.isDragging) {
        trailRef.current.push({ x: bobX, y: bobY });
        if (trailRef.current.length > 25) {
          trailRef.current.shift();
        }
      } else if (stateRef.current.isDragging) {
        trailRef.current = [];
      }

      // Clear
      ctx.clearRect(0, 0, width, height);

      // Draw light background grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw scale markings
      ctx.fillStyle = '#6b7280';
      ctx.font = '10px sans-serif';
      for (let y = 50; y < height; y += 40) {
        const meters = (y - 50) / 160;
        ctx.fillText(`${meters.toFixed(1)}m`, 10, y + 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(5, y);
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw ceiling support
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pivotX - 50, pivotY);
      ctx.lineTo(pivotX + 50, pivotY);
      ctx.stroke();

      // Draw angle ruler arc
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 60, Math.PI / 2 - Math.PI / 4, Math.PI / 2 + Math.PI / 4);
      ctx.stroke();

      // Draw trail
      if (trailRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
        }
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.25)'; // brand-purple faded
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Draw string
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      // Draw pivot center
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 6, 0, 2 * Math.PI);
      ctx.fill();

      // Draw Bob
      const bobRadius = 10 + mass * 30; // Scale radius based on mass
      const gradient = ctx.createRadialGradient(bobX - bobRadius / 3, bobY - bobRadius / 3, 1, bobX, bobY, bobRadius);
      gradient.addColorStop(0, '#60a5fa');
      gradient.addColorStop(1, '#2563eb');
      
      ctx.fillStyle = gradient;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.beginPath();
      ctx.arc(bobX, bobY, bobRadius, 0, 2 * Math.PI);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0; // Reset shadow

      // Draw highlight outer stroke if dragging
      if (stateRef.current.isDragging) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobRadius + 3, 0, 2 * Math.PI);
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [length, gravity, mass, damping, isRunning]);

  // Interactive bob dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pivotX = canvas.width / 2;
    const pivotY = 50;
    const pixelLength = length * 160;

    const bobX = pivotX + pixelLength * Math.sin(stateRef.current.theta);
    const bobY = pivotY + pixelLength * Math.cos(stateRef.current.theta);
    const bobRadius = 10 + mass * 30;

    const dist = Math.sqrt((x - bobX) ** 2 + (y - bobY) ** 2);
    if (dist <= bobRadius + 15) {
      stateRef.current.isDragging = true;
      setIsRunning(false);
      trailRef.current = [];
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const pivotX = canvas.width / 2;
    const pivotY = 50;

    // Calculate angle from pivot
    const dx = x - pivotX;
    const dy = y - pivotY;
    let angleRad = Math.atan2(dx, dy);

    // Limit angle to +/- 60 degrees
    const maxAngleRad = (60 * Math.PI) / 180;
    angleRad = Math.max(-maxAngleRad, Math.min(maxAngleRad, angleRad));

    stateRef.current.theta = angleRad;
    stateRef.current.omega = 0.0;
    setTheta(angleRad);
    setOmega(0.0);
    setInitialAngle(Math.round((angleRad * 180) / Math.PI));
  };

  const handleMouseUpOrLeave = () => {
    if (stateRef.current.isDragging) {
      stateRef.current.isDragging = false;
      setOscillationCount(0);
      lastSignRef.current = 0;
    }
  };

  // Calculate Energies
  const height = length * (1 - Math.cos(theta));
  const PE = mass * gravity * height;
  const KE = 0.5 * mass * (length * omega) ** 2;
  const totalEnergy = PE + KE;
  const maxEnergy = mass * gravity * (length * (1 - Math.cos((initialAngle * Math.PI) / 180)));
  const barMax = Math.max(0.1, maxEnergy * 1.2);

  const peHeight = Math.max(0, Math.min(100, (PE / barMax) * 100));
  const keHeight = Math.max(0, Math.min(100, (KE / barMax) * 100));

  const handleAddTrial = () => {
    const newTrial: Trial = {
      id: Date.now(),
      length,
      mass,
      gravity,
      damping,
      period: period,
    };
    setTrials([...trials, newTrial]);
  };

  const handleClearTrials = () => {
    setTrials([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Simulation Area */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="overflow-hidden">
          <Card.Header className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Simple Pendulum Lab</h2>
              <p className="text-gray-500 text-sm">Drag bob or use sliders to configure, then play.</p>
            </div>
            <div className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              Class 9 Physics
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row gap-6 items-center justify-center p-6">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={380}
                height={380}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                className="bg-white border border-gray-200 rounded-2xl shadow-inner cursor-grab active:cursor-grabbing"
              />
            </div>

            {/* Energy Bar Chart */}
            <div className="flex flex-col items-center bg-white p-4 rounded-2xl border border-gray-200 w-44 shadow-sm">
              <span className="text-xs font-bold text-gray-700 mb-3">Real-time Energy (J)</span>
              <div className="flex gap-6 h-48 items-end relative w-full justify-center">
                {/* PE Bar */}
                <div className="flex flex-col items-center w-10 h-full justify-end">
                  <div className="w-6 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all" style={{ height: `${peHeight}%` }} />
                  <span className="text-[10px] text-gray-500 mt-2">PE</span>
                  <span className="text-[10px] font-mono text-blue-600">{PE.toFixed(3)}J</span>
                </div>

                {/* KE Bar */}
                <div className="flex flex-col items-center w-10 h-full justify-end">
                  <div className="w-6 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t transition-all" style={{ height: `${keHeight}%` }} />
                  <span className="text-[10px] text-gray-500 mt-2">KE</span>
                  <span className="text-[10px] font-mono text-emerald-600">{KE.toFixed(3)}J</span>
                </div>
              </div>
              <div className="border-t border-gray-100 w-full mt-3 pt-2 text-center">
                <span className="text-[10px] text-gray-500">Total Energy: </span>
                <span className="text-xs font-mono font-bold text-purple-700">{totalEnergy.toFixed(3)} J</span>
              </div>
            </div>
          </Card.Body>
          <Card.Footer className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              <Button
                variant={isRunning ? 'secondary' : 'primary'}
                onClick={() => setIsRunning(!isRunning)}
              >
                {isRunning ? '⏸️ Pause' : '▶️ Play'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  stateRef.current.theta = (initialAngle * Math.PI) / 180;
                  stateRef.current.omega = 0.0;
                  setTheta(stateRef.current.theta);
                  setOmega(0.0);
                  setOscillationCount(0);
                  lastSignRef.current = 0;
                }}
              >
                🔁 Reset
              </Button>
              <Button variant="secondary" onClick={handleAddTrial}>
                📝 Record Trial
              </Button>
            </div>
            <div className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg border">
              Oscillations: <span className="font-mono font-bold text-gray-800">{Math.floor(oscillationCount)}</span>
            </div>
          </Card.Footer>
        </Card>

        {/* Observation Sheet */}
        <Card>
          <Card.Header className="flex justify-between items-center py-4">
            <h3 className="text-lg font-bold text-gray-900">Observation Sheet</h3>
            {trials.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleClearTrials}>
                Clear
              </Button>
            )}
          </Card.Header>
          <Card.Body className="p-0 overflow-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3">Trial</th>
                  <th className="px-4 py-3">Length (m)</th>
                  <th className="px-4 py-3">Mass (kg)</th>
                  <th className="px-4 py-3">Gravity (m/s²)</th>
                  <th className="px-4 py-3">Damping</th>
                  <th className="px-4 py-3">Period T (s)</th>
                </tr>
              </thead>
              <tbody>
                {trials.map((t, idx) => (
                  <tr key={t.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3.5 font-medium text-gray-900">Trial {idx + 1}</td>
                    <td className="px-4 py-3.5 font-mono">{t.length.toFixed(2)}</td>
                    <td className="px-4 py-3.5 font-mono">{t.mass.toFixed(2)}</td>
                    <td className="px-4 py-3.5 font-mono">{t.gravity.toFixed(1)}</td>
                    <td className="px-4 py-3.5 font-mono">{t.damping.toFixed(2)}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-purple-700">{t.period.toFixed(3)}</td>
                  </tr>
                ))}
                {trials.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No trials recorded yet. Click "Record Trial" to save the current configuration.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel & Educational Info */}
      <div className="space-y-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-bold text-gray-900">Control Panel</h3>
          </Card.Header>
          <Card.Body className="space-y-5">
            {/* Length slider */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>String Length (L)</span>
                <span className="font-mono text-purple-700">{length.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.0"
                step="0.05"
                value={length}
                onChange={(e) => setLength(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Mass slider */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Bob Mass (m)</span>
                <span className="font-mono text-purple-700">{mass.toFixed(2)} kg</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.01"
                value={mass}
                onChange={(e) => setMass(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Gravity input */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Gravitational Accel. (g)</span>
                <span className="font-mono text-purple-700">{gravity.toFixed(1)} m/s²</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="25.0"
                step="0.1"
                value={gravity}
                onChange={(e) => setGravity(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <button onClick={() => setGravity(1.6)} className="hover:text-purple-600">Moon (1.6)</button>
                <button onClick={() => setGravity(9.8)} className="hover:text-purple-600">Earth (9.8)</button>
                <button onClick={() => setGravity(24.8)} className="hover:text-purple-600">Jupiter (24.8)</button>
              </div>
            </div>

            {/* Damping slider */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Air Resistance / Damping</span>
                <span className="font-mono text-purple-700">{damping.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.00"
                max="0.50"
                step="0.01"
                value={damping}
                onChange={(e) => setDamping(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Initial Angle Slider */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Release Angle (θ₀)</span>
                <span className="font-mono text-purple-700">{initialAngle}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={initialAngle}
                onChange={(e) => setInitialAngle(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry Display */}
        <Card className="bg-gradient-to-br from-purple-900 to-indigo-950 text-white border-0">
          <Card.Body className="space-y-4">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">Live Telemetry HUD</span>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-purple-300">Angular Velocity</p>
                <p className="text-lg font-mono font-bold">{(omega).toFixed(3)} <span className="text-xs font-normal text-purple-400">rad/s</span></p>
              </div>
              <div>
                <p className="text-[10px] text-purple-300">Current Angle</p>
                <p className="text-lg font-mono font-bold">{Math.round((theta * 180) / Math.PI)}°</p>
              </div>
              <div className="col-span-2 border-t border-purple-800 pt-3">
                <p className="text-[10px] text-purple-300">Theoretical Time Period (T)</p>
                <p className="text-2xl font-mono font-bold text-yellow-400">{period.toFixed(3)} <span className="text-sm font-normal text-purple-300">seconds</span></p>
                <p className="text-[9px] text-purple-400 mt-1 font-mono">T = 2π × √(L / g)</p>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Educational Info */}
        <Card>
          <Card.Header>
            <h3 className="text-base font-bold text-gray-900">Key Concepts</h3>
          </Card.Header>
          <Card.Body className="text-sm text-gray-600 space-y-3">
            <p>
              The time period $T$ of a simple pendulum depends <strong>only</strong> on its length $L$ and the acceleration due to gravity $g$.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-xs text-yellow-800">
              💡 <strong>Notice:</strong> Changing the bob mass or the release angle (for small angles) does not affect the time period $T$. Try it yourself and compare your recorded trials!
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}

