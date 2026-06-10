import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function GasLaws() {
  const [lock, setLock] = useState<'T' | 'V' | 'P'>('T'); // Parameter locks
  const [temperature, setTemperature] = useState(300); // Kelvin
  const [volume, setVolume] = useState(1.0); // Ratio (0.5 to 1.5)
  const [pressure, setPressure] = useState(1.0); // Atmospheres

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plotRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Initialize particles
  useEffect(() => {
    const particles: Particle[] = [];
    const count = 70;
    
    // RMS Speed scaling: v = sqrt(T)
    const baseSpeed = Math.sqrt(temperature) * 0.15;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 2 * Math.PI;
      particles.push({
        x: 30 + Math.random() * 180,
        y: 30 + Math.random() * 100,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed,
        r: 3.5,
      });
    }
    particlesRef.current = particles;
  }, []);

  // Sync calculations for locked parameters
  useEffect(() => {
    // PV = nRT -> P = T / V (assuming nR = 1 for simplicity)
    if (lock === 'T') {
      // Boyle's Law: Temp locked. P = constant / V.
      const newP = temperature / (volume * 300);
      setPressure(parseFloat(newP.toFixed(2)));
    } else if (lock === 'V') {
      // Gay-Lussac's Law: Vol locked. P = Constant * T.
      const newP = temperature / (volume * 300);
      setPressure(parseFloat(newP.toFixed(2)));
    } else if (lock === 'P') {
      // Charles's Law: Press locked. V = Constant * T.
      const newV = (temperature * pressure * 300) / 90000; // calibrated ratio
      setVolume(parseFloat(Math.max(0.5, Math.min(1.5, newV)).toFixed(2)));
    }
  }, [temperature, volume, pressure, lock]);

  // Main Particle Physics engine & Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw Chamber Box outline
      // Height scales dynamically with volume
      const boxW = 220;
      const boxH = 130 * volume;
      const bx = 30;
      const by = 20;

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, boxW, boxH);

      // Draw Piston lid
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(bx - 4, by + boxH - 4, boxW + 8, 8);

      // RMS speed target based on temperature
      const targetSpeed = Math.sqrt(temperature) * 0.16;

      // Update particle physics (elastic collisions with boundaries)
      particlesRef.current.forEach((p) => {
        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Maintain temperature RMS speed (slow speed thermalization)
        const currentSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (currentSpeed > 0) {
          p.vx = (p.vx / currentSpeed) * targetSpeed;
          p.vy = (p.vy / currentSpeed) * targetSpeed;
        }

        // Boundary collisions
        if (p.x - p.r < bx) {
          p.x = bx + p.r;
          p.vx *= -1;
        }
        if (p.x + p.r > bx + boxW) {
          p.x = bx + boxW - p.r;
          p.vx *= -1;
        }
        if (p.y - p.r < by) {
          p.y = by + p.r;
          p.vy *= -1;
        }
        if (p.y + p.r > by + boxH) {
          p.y = by + boxH - p.r;
          p.vy *= -1;
        }

        // Draw particle
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [volume, temperature]);

  // Maxwell-Boltzmann Speed distribution histogram plotter
  useEffect(() => {
    const canvas = plotRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;

    // Draw axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, 5); ctx.lineTo(15, h - 15); ctx.lineTo(w - 5, h - 15);
    ctx.stroke();

    // Draw bell curve representing Maxwell-Boltzmann Speed Distribution
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const peak = Math.sqrt(temperature) * 0.15; // peak speed
    
    ctx.moveTo(15, h - 15);
    for (let sx = 0; sx < w - 20; sx++) {
      const speedVal = (sx / (w - 20)) * 12;
      // MB distribution equation shape: f(v) = v^2 * exp(-v^2 / T)
      const exponent = -(speedVal * speedVal) / (0.05 * temperature);
      const density = 0.25 * speedVal * speedVal * Math.exp(exponent);
      
      const plotX = 15 + sx;
      const plotY = h - 15 - Math.max(0, Math.min(h - 20, density * 8));
      ctx.lineTo(plotX, plotY);
    }
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '7px sans-serif';
    ctx.fillText('Velocity Probability', 18, 12);
    ctx.fillText('Particle Speed v', w / 3, h - 4);

  }, [temperature]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Gas Laws Ideal Sandbox</h2>
              <p className="text-gray-500 text-xs">Examine collisions, volume contraction, and gas thermodynamic properties.</p>
            </div>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl border">
              {(['T', 'V', 'P'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setLock(v)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    lock === v ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  Lock {v === 'T' ? 'Temp (Boyle)' : v === 'V' ? 'Vol (Gay-Lussac)' : 'Press (Charles)'}
                </button>
              ))}
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 p-4">
            <canvas
              ref={canvasRef}
              width={280}
              height={200}
              className="bg-white border rounded-2xl shadow-inner w-full"
            />
            {/* Speed chart */}
            <div className="bg-white border rounded-2xl p-2 shadow-inner w-52 flex justify-center">
              <canvas
                ref={plotRef}
                width={180}
                height={170}
              />
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Variables Controller</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3 text-xs">
            {/* Temperature Slider (Disabled if Lock P active in Charles mode for simplification or locks) */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Temperature (K)</span>
                <span className="font-mono text-purple-700">{temperature} K</span>
              </div>
              <input
                type="range"
                min="100"
                max="600"
                step="10"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Volume Slider (Disabled if Lock V active) */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Chamber Volume (V)</span>
                <span className="font-mono text-purple-700">{volume.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={volume}
                disabled={lock === 'V' || lock === 'P'} // disabled if volume locked or pressure locked (since V auto shifts with T)
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-purple-600 disabled:opacity-50"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Thermodynamic stats</span>
            <div className="grid grid-cols-2 gap-4 text-center font-mono">
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-slate-400">Pressure (P)</p>
                <p className="text-base font-bold text-yellow-400">{pressure.toFixed(2)} atm</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Mean Speed v_rms</p>
                <p className="text-base font-bold text-blue-400">{Math.round(Math.sqrt(temperature) * 15)} m/s</p>
              </div>
              <div className="col-span-2 border-t border-slate-800 pt-2 text-[9px] text-slate-400">
                PV = nRT (Ideal Gas Law relation)
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
