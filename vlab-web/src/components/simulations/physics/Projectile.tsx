import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Trial {
  id: number;
  velocity: number;
  angle: number;
  height: number;
  gravity: number;
  range: number;
  maxHeight: number;
  tof: number;
}

export function Projectile() {
  // Simulation parameters
  const [velocity, setVelocity] = useState(25); // m/s
  const [angle, setAngle] = useState(45); // degrees
  const [height, setHeight] = useState(5); // m
  const [gravity, setGravity] = useState(9.8); // m/s^2

  // Telemetry state
  const [currentTime, setCurrentTime] = useState(0.0);
  const [currentX, setCurrentX] = useState(0.0);
  const [currentY, setCurrentY] = useState(0.0);
  const [currentVx, setCurrentVx] = useState(0.0);
  const [currentVy, setCurrentVy] = useState(0.0);

  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [trials, setTrials] = useState<Trial[]>([
    { id: 1, velocity: 20, angle: 45, height: 0, gravity: 9.8, range: 40.8, maxHeight: 10.2, tof: 2.89 },
    { id: 2, velocity: 25, angle: 30, height: 5, gravity: 9.8, range: 57.6, maxHeight: 13.0, tof: 2.66 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const timeRef = useRef(0.0);
  const paramsRef = useRef({ velocity, angle, height, gravity });
  const isDraggingRef = useRef<'none' | 'angle' | 'height'>('none');

  // Recalculate range, max height, time of flight for preview
  const angleRad = (angle * Math.PI) / 180;
  const vx0 = velocity * Math.cos(angleRad);
  const vy0 = velocity * Math.sin(angleRad);
  const timeOfFlight = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gravity * height)) / gravity;
  const maxH = height + (vy0 * vy0) / (2 * gravity);
  const horizontalRange = vx0 * timeOfFlight;

  // Sync params with ref
  useEffect(() => {
    paramsRef.current = { velocity, angle, height, gravity };
    if (!isRunning) {
      setCurrentX(0.0);
      setCurrentY(height);
      setCurrentVx(vx0);
      setCurrentVy(vy0);
      setCurrentTime(0.0);
      timeRef.current = 0.0;
      setIsCompleted(false);
    }
  }, [velocity, angle, height, gravity]);

  // Handle physics animation and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (timestamp: number) => {
      // Clear
      const width = canvas.width;
      const heightPx = canvas.height;
      ctx.clearRect(0, 0, width, heightPx);

      // Scaling factor: calculate dynamically to fit the trajectory
      // Range is horizontalRange. Height is maxH.
      // We want to map 0 to maxRange + 10m horizontally, 0 to maxHeight + 10m vertically.
      const margin = 40;
      const physicsMaxX = Math.max(80, horizontalRange * 1.15);
      const physicsMaxY = Math.max(45, maxH * 1.3);

      const scaleX = (width - margin * 2) / physicsMaxX;
      const scaleY = (heightPx - margin * 2) / physicsMaxY;
      const scale = Math.min(scaleX, scaleY); // Keep aspect ratio

      const toScreenX = (px: number) => margin + px * scale;
      const toScreenY = (py: number) => heightPx - margin - py * scale;
      const toPhysicsX = (sx: number) => (sx - margin) / scale;
      const toPhysicsY = (sy: number) => (heightPx - margin - sy) / scale;

      // Update physics if running
      if (isRunning && !isCompleted) {
        timeRef.current += 0.016; // Fix tick size for precision
        if (timeRef.current >= timeOfFlight) {
          timeRef.current = timeOfFlight;
          setIsCompleted(true);
          setIsRunning(false);
        }

        const t = timeRef.current;
        const x = vx0 * t;
        const y = Math.max(0, height + vy0 * t - 0.5 * gravity * t * t);
        const vx = vx0;
        const vy = vy0 - gravity * t;

        setCurrentX(x);
        setCurrentY(y);
        setCurrentVx(vx);
        setCurrentVy(vy);
        setCurrentTime(t);
      }

      // Draw Grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      const gridInterval = 10; // 10 meters grid
      for (let gx = 0; gx < physicsMaxX; gx += gridInterval) {
        ctx.beginPath();
        ctx.moveTo(toScreenX(gx), toScreenY(0));
        ctx.lineTo(toScreenX(gx), toScreenY(physicsMaxY));
        ctx.stroke();

        // Label on x-axis
        ctx.fillStyle = '#9ca3af';
        ctx.font = '9px sans-serif';
        ctx.fillText(`${gx}m`, toScreenX(gx) - 8, toScreenY(0) + 12);
      }

      for (let gy = 0; gy < physicsMaxY; gy += gridInterval) {
        ctx.beginPath();
        ctx.moveTo(toScreenX(0), toScreenY(gy));
        ctx.lineTo(toScreenX(physicsMaxX), toScreenY(gy));
        ctx.stroke();

        // Label on y-axis
        ctx.fillStyle = '#9ca3af';
        ctx.font = '9px sans-serif';
        ctx.fillText(`${gy}m`, toScreenX(0) - 25, toScreenY(gy) + 3);
      }

      // Draw Ground
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(margin, toScreenY(0));
      ctx.lineTo(width - margin, toScreenY(0));
      ctx.stroke();

      // Draw trajectory preview (dashed line)
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(toScreenX(0), toScreenY(height));
      const steps = 60;
      for (let i = 1; i <= steps; i++) {
        const pt = (timeOfFlight * i) / steps;
        const px = vx0 * pt;
        const py = Math.max(0, height + vy0 * pt - 0.5 * gravity * pt * pt);
        ctx.lineTo(toScreenX(px), toScreenY(py));
      }
      ctx.stroke();
      ctx.setLineDash([]); // Reset line dash

      // Rangefinder line (snaps to ground landing point)
      if (isCompleted || !isRunning) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toScreenX(0), toScreenY(0));
        ctx.lineTo(toScreenX(horizontalRange), toScreenY(0));
        ctx.stroke();

        // Range text
        ctx.fillStyle = '#059669';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(`Range: ${horizontalRange.toFixed(1)}m`, toScreenX(horizontalRange / 2) - 30, toScreenY(0) - 6);
      }

      // Draw launch height tower/support
      if (height > 0) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(toScreenX(0) - 8, toScreenY(height), 16, height * scale);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(toScreenX(0) - 8, toScreenY(height), 16, height * scale);
      }

      // Draw draggable handles if not running
      if (!isRunning) {
        // Height handle
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(toScreenX(0) - 15, toScreenY(height), 6, 0, 2 * Math.PI);
        ctx.fill();

        // Angle handle (along initial direction)
        const angleX = 2.5 * Math.cos(angleRad);
        const angleY = height + 2.5 * Math.sin(angleRad);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(toScreenX(angleX), toScreenY(angleY), 6, 0, 2 * Math.PI);
        ctx.fill();

        // Draw dotted indicator line to angle handle
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(toScreenX(0), toScreenY(height));
        ctx.lineTo(toScreenX(angleX), toScreenY(angleY));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw the projectile ball
      const ballX = isRunning || isCompleted ? currentX : 0.0;
      const ballY = isRunning || isCompleted ? currentY : height;
      const scrX = toScreenX(ballX);
      const scrY = toScreenY(ballY);

      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(scrX, scrY, 8, 0, 2 * Math.PI);
      ctx.fill();

      // Render velocity vector arrows if running
      if (isRunning && !isCompleted) {
        const arrowScale = 1.5;
        // Horizontal vector (Vx) - Green arrow
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(scrX, scrY);
        ctx.lineTo(scrX + currentVx * arrowScale, scrY);
        ctx.stroke();
        // Vx arrow head
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(scrX + currentVx * arrowScale, scrY);
        ctx.lineTo(scrX + currentVx * arrowScale - 5, scrY - 3);
        ctx.lineTo(scrX + currentVx * arrowScale - 5, scrY + 3);
        ctx.fill();

        // Vertical vector (Vy) - Orange arrow
        ctx.strokeStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(scrX, scrY);
        ctx.lineTo(scrX, scrY - currentVy * arrowScale); // Y inverted in screen coords
        ctx.stroke();
        // Vy arrow head
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(scrX, scrY - currentVy * arrowScale);
        const vyDir = Math.sign(currentVy);
        ctx.lineTo(scrX - 3, scrY - currentVy * arrowScale + vyDir * 5);
        ctx.lineTo(scrX + 3, scrY - currentVy * arrowScale + vyDir * 5);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [velocity, angle, height, gravity, isRunning, isCompleted, currentX, currentY, currentVx, currentVy]);

  // Draggable controls on canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isRunning) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    // We need to map screen to physics to check distance
    // Let's compute layout scales
    const width = canvas.width;
    const heightPx = canvas.height;
    const margin = 40;
    const physicsMaxX = Math.max(80, horizontalRange * 1.15);
    const physicsMaxY = Math.max(45, maxH * 1.3);
    const scaleX = (width - margin * 2) / physicsMaxX;
    const scaleY = (heightPx - margin * 2) / physicsMaxY;
    const scale = Math.min(scaleX, scaleY);

    const toScreenX = (px: number) => margin + px * scale;
    const toScreenY = (py: number) => heightPx - margin - py * scale;

    const angleX = 2.5 * Math.cos(angleRad);
    const angleY = height + 2.5 * Math.sin(angleRad);

    const distHeight = Math.sqrt((sx - (toScreenX(0) - 15)) ** 2 + (sy - toScreenY(height)) ** 2);
    const distAngle = Math.sqrt((sx - toScreenX(angleX)) ** 2 + (sy - toScreenY(angleY)) ** 2);

    if (distHeight < 15) {
      isDraggingRef.current = 'height';
    } else if (distAngle < 15) {
      isDraggingRef.current = 'angle';
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const width = canvas.width;
    const heightPx = canvas.height;
    const margin = 40;
    const physicsMaxX = Math.max(80, horizontalRange * 1.15);
    const physicsMaxY = Math.max(45, maxH * 1.3);
    const scaleX = (width - margin * 2) / physicsMaxX;
    const scaleY = (heightPx - margin * 2) / physicsMaxY;
    const scale = Math.min(scaleX, scaleY);

    if (isDraggingRef.current === 'height') {
      const py = (heightPx - margin - sy) / scale;
      setHeight(Math.max(0, Math.min(20, Math.round(py * 2) / 2)));
    } else if (isDraggingRef.current === 'angle') {
      const px = (sx - margin) / scale;
      const py = (heightPx - margin - sy) / scale - height;
      let angleD = (Math.atan2(py, px) * 180) / Math.PI;
      if (angleD < 0) angleD = 0;
      if (angleD > 90) angleD = 90;
      setAngle(Math.round(angleD));
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = 'none';
  };

  const handleRecordTrial = () => {
    const newTrial: Trial = {
      id: Date.now(),
      velocity,
      angle,
      height,
      gravity,
      range: parseFloat(horizontalRange.toFixed(1)),
      maxHeight: parseFloat(maxH.toFixed(1)),
      tof: parseFloat(timeOfFlight.toFixed(2)),
    };
    setTrials([newTrial, ...trials]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="overflow-hidden">
          <Card.Header className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Projectile Motion Lab</h2>
              <p className="text-gray-500 text-sm">Drag launchers handles or adjust sliders to test trajectories.</p>
            </div>
            <div className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              Class 11 Physics
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center p-6">
            <canvas
              ref={canvasRef}
              width={550}
              height={320}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="bg-white border border-gray-200 rounded-2xl shadow-inner cursor-pointer w-full"
            />
          </Card.Body>
          <Card.Footer className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              <Button
                variant={isRunning ? 'secondary' : 'primary'}
                onClick={() => {
                  if (isCompleted) {
                    timeRef.current = 0.0;
                    setIsCompleted(false);
                  }
                  setIsRunning(!isRunning);
                }}
              >
                {isRunning ? '⏸️ Pause' : '🚀 Launch'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsRunning(false);
                  setIsCompleted(false);
                  timeRef.current = 0.0;
                  setCurrentX(0.0);
                  setCurrentY(height);
                  setCurrentVx(vx0);
                  setCurrentVy(vy0);
                  setCurrentTime(0.0);
                }}
              >
                🔁 Reset
              </Button>
              <Button variant="secondary" onClick={handleRecordTrial}>
                📝 Record Trial
              </Button>
            </div>
            <div className="flex gap-4 text-xs font-mono text-gray-500">
              <div>Time: <span className="font-bold text-gray-800">{currentTime.toFixed(2)}s</span></div>
              <div>X: <span className="font-bold text-gray-800">{currentX.toFixed(1)}m</span></div>
              <div>Y: <span className="font-bold text-gray-800">{currentY.toFixed(1)}m</span></div>
            </div>
          </Card.Footer>
        </Card>

        {/* Observation Table */}
        <Card>
          <Card.Header className="py-4">
            <h3 className="text-lg font-bold text-gray-900">Observation Sheet</h3>
          </Card.Header>
          <Card.Body className="p-0 overflow-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3">Velocity (m/s)</th>
                  <th className="px-4 py-3">Angle (°)</th>
                  <th className="px-4 py-3">Height (m)</th>
                  <th className="px-4 py-3">Gravity (m/s²)</th>
                  <th className="px-4 py-3">Range (m)</th>
                  <th className="px-4 py-3">Max Height (m)</th>
                  <th className="px-4 py-3">Time of Flight (s)</th>
                </tr>
              </thead>
              <tbody>
                {trials.map((t) => (
                  <tr key={t.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3.5 font-mono">{t.velocity}</td>
                    <td className="px-4 py-3.5 font-mono">{t.angle}</td>
                    <td className="px-4 py-3.5 font-mono">{t.height}</td>
                    <td className="px-4 py-3.5 font-mono">{t.gravity}</td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-emerald-600">{t.range}</td>
                    <td className="px-4 py-3.5 font-mono text-blue-600">{t.maxHeight}</td>
                    <td className="px-4 py-3.5 font-mono text-purple-600">{t.tof}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel */}
      <div className="space-y-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-bold text-gray-900">Control Panel</h3>
          </Card.Header>
          <Card.Body className="space-y-5">
            {/* Velocity */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Initial Velocity (v₀)</span>
                <span className="font-mono text-emerald-600">{velocity} m/s</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                step="1"
                value={velocity}
                onChange={(e) => setVelocity(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Launch Angle */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Launch Angle (θ)</span>
                <span className="font-mono text-emerald-600">{angle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="90"
                step="1"
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Launch Height */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Launch Height (h₀)</span>
                <span className="font-mono text-emerald-600">{height} m</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                step="0.5"
                value={height}
                onChange={(e) => setHeight(parseFloat(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Gravity */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Gravity (g)</span>
                <span className="font-mono text-emerald-600">{gravity} m/s²</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="25.0"
                step="0.1"
                value={gravity}
                onChange={(e) => setGravity(parseFloat(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Live Vector Telemetry */}
        <Card className="bg-slate-900 text-white border-0">
          <Card.Body className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Vector HUD</span>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-emerald-400">Horizontal velocity Vx</p>
                <p className="text-lg font-mono font-bold">{currentVx.toFixed(1)} <span className="text-xs font-normal text-slate-400">m/s</span></p>
              </div>
              <div>
                <p className="text-[10px] text-amber-400">Vertical velocity Vy</p>
                <p className="text-lg font-mono font-bold">{currentVy.toFixed(1)} <span className="text-xs font-normal text-slate-400">m/s</span></p>
              </div>
              <div className="col-span-2 border-t border-slate-800 pt-3">
                <p className="text-[10px] text-slate-400">Kinematics Predictions</p>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="bg-slate-800 p-2 rounded">
                    <p className="text-[8px] text-slate-400">Range (R)</p>
                    <p className="text-sm font-mono font-bold text-emerald-400">{horizontalRange.toFixed(1)}m</p>
                  </div>
                  <div className="bg-slate-800 p-2 rounded">
                    <p className="text-[8px] text-slate-400">Max Height (H)</p>
                    <p className="text-sm font-mono font-bold text-blue-400">{maxH.toFixed(1)}m</p>
                  </div>
                  <div className="bg-slate-800 p-2 rounded">
                    <p className="text-[8px] text-slate-400">Flight Time (T)</p>
                    <p className="text-sm font-mono font-bold text-purple-400">{timeOfFlight.toFixed(2)}s</p>
                  </div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}

