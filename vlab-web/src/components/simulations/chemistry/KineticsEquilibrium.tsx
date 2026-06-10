import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  type: 'A' | 'B' | 'C' | 'D';
}

export function KineticsEquilibrium() {
  const [temperature, setTemperature] = useState(300); // K
  const [activationEnergy, setActivationEnergy] = useState(40); // Arbitrary unit
  const [chamberVolume, setChamberVolume] = useState(1.0); // 0.6 to 1.4 ratio
  const [reactionType, setReactionType] = useState<'exothermic' | 'endothermic'>('exothermic');

  // Species counts for telemetry
  const [counts, setCounts] = useState({ A: 20, B: 20, C: 5, D: 5 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const graphRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const historyRef = useRef<{ A: number; B: number; C: number; D: number }[]>([]);
  const animationRef = useRef<number | null>(null);

  // Initialize particles
  useEffect(() => {
    const particles: Particle[] = [];
    const initialCounts = { A: 20, B: 20, C: 5, D: 5 };

    const speedScale = Math.sqrt(temperature) * 0.1;

    (Object.keys(initialCounts) as Array<'A' | 'B' | 'C' | 'D'>).forEach((type) => {
      const num = initialCounts[type];
      for (let i = 0; i < num; i++) {
        const angle = Math.random() * 2 * Math.PI;
        particles.push({
          x: 20 + Math.random() * 200,
          y: 20 + Math.random() * 150,
          vx: Math.cos(angle) * speedScale,
          vy: Math.sin(angle) * speedScale,
          r: 4,
          type,
        });
      }
    });

    particlesRef.current = particles;
    historyRef.current = [];
  }, []);

  // Update particles loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Boundaries based on chamber volume
      const boxW = 260 * chamberVolume;
      const boxH = 180;
      const bx = (w - boxW) / 2;
      const by = (h - boxH) / 2;

      // Draw Chamber Outline
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, boxW, boxH);

      const particles = particlesRef.current;
      const speedScale = Math.sqrt(temperature) * 0.1;

      // Update particle velocities slightly to reflect temperature changes
      particles.forEach((p) => {
        const curSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (curSpeed > 0) {
          p.vx = (p.vx / curSpeed) * speedScale;
          p.vy = (p.vy / curSpeed) * speedScale;
        }
      });

      // Collision logic
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        // Move particle
        p1.x += p1.vx;
        p1.y += p1.vy;

        // Boundary bounce
        if (p1.x - p1.r < bx) {
          p1.x = bx + p1.r;
          p1.vx *= -1;
        }
        if (p1.x + p1.r > bx + boxW) {
          p1.x = bx + boxW - p1.r;
          p1.vx *= -1;
        }
        if (p1.y - p1.r < by) {
          p1.y = by + p1.r;
          p1.vy *= -1;
        }
        if (p1.y + p1.r > by + boxH) {
          p1.y = by + boxH - p1.r;
          p1.vy *= -1;
        }

        // Particle-to-Particle collision & Reaction Check
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = p1.r + p2.r;

          if (dist < minDist) {
            // Elastic collision bounce direction
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);

            // Rotate velocities
            const vx1 = p1.vx * cos + p1.vy * sin;
            const vy1 = p1.vy * cos - p1.vx * sin;
            const vx2 = p2.vx * cos + p2.vy * sin;
            const vy2 = p2.vy * cos - p2.vx * sin;

            // Swap normal velocities
            const vx1Final = vx2;
            const vx2Final = vx1;

            // Rotate velocities back
            p1.vx = vx1Final * cos - vy1 * sin;
            p1.vy = vy1 * cos + vx1Final * sin;
            p2.vx = vx2Final * cos - vy2 * sin;
            p2.vy = vy2 * cos + vx2Final * sin;

            // Separate overlapping particles
            const overlap = minDist - dist;
            p1.x -= (overlap / 2) * cos;
            p1.y -= (overlap / 2) * sin;
            p2.x += (overlap / 2) * cos;
            p2.y += (overlap / 2) * sin;

            // REACTION CHECK:
            // Forward reaction: A + B -> C + D
            // Reverse reaction: C + D -> A + B
            const relSpeedSq = (p1.vx - p2.vx) ** 2 + (p1.vy - p2.vy) ** 2;
            // The activation barrier depends on temperature and reaction thermodynamics
            // Exothermic: forward barrier is Ea, reverse barrier is Ea + DeltaH
            // Endothermic: forward barrier is Ea + DeltaH, reverse barrier is Ea
            const deltaH = 15; // Heat of reaction offset
            const forwardBarrier = reactionType === 'exothermic' ? activationEnergy : activationEnergy + deltaH;
            const reverseBarrier = reactionType === 'exothermic' ? activationEnergy + deltaH : activationEnergy;

            // Convert to arbitrary scale
            const collisionEnergy = relSpeedSq * 1200;

            if (((p1.type === 'A' && p2.type === 'B') || (p1.type === 'B' && p2.type === 'A')) && collisionEnergy > forwardBarrier) {
              p1.type = 'C';
              p2.type = 'D';
            } else if (((p1.type === 'C' && p2.type === 'D') || (p1.type === 'D' && p2.type === 'C')) && collisionEnergy > reverseBarrier) {
              p1.type = 'A';
              p2.type = 'B';
            }
          }
        }
      }

      // Draw particles with color codes
      // A = Red, B = Orange, C = Blue, D = Green
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
        if (p.type === 'A') ctx.fillStyle = '#ef4444'; // Red
        else if (p.type === 'B') ctx.fillStyle = '#f97316'; // Orange
        else if (p.type === 'C') ctx.fillStyle = '#3b82f6'; // Blue
        else ctx.fillStyle = '#10b981'; // Green
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Update counters
      const newCounts = { A: 0, B: 0, C: 0, D: 0 };
      particles.forEach((p) => newCounts[p.type]++);
      setCounts(newCounts);

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [temperature, activationEnergy, chamberVolume, reactionType]);

  // Rolling concentrations chart graph
  useEffect(() => {
    const interval = setInterval(() => {
      const history = historyRef.current;
      history.push({ ...counts });
      if (history.length > 100) {
        history.shift();
      }

      const canvas = graphRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw border / axes
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(25, 10);
      ctx.lineTo(25, h - 20);
      ctx.lineTo(w - 10, h - 20);
      ctx.stroke();

      if (history.length < 2) return;

      const maxVal = Math.max(
        ...history.flatMap((pt) => [pt.A, pt.B, pt.C, pt.D]),
        10
      );

      const drawLine = (key: 'A' | 'B' | 'C' | 'D', color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        history.forEach((pt, idx) => {
          const x = 25 + (idx / 100) * (w - 35);
          const y = h - 20 - (pt[key] / maxVal) * (h - 35);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };

      drawLine('A', '#ef4444');
      drawLine('B', '#f97316');
      drawLine('C', '#3b82f6');
      drawLine('D', '#10b981');
    }, 150);

    return () => clearInterval(interval);
  }, [counts]);

  // Le Chatelier Inject functions
  const addSpecies = (type: 'A' | 'B' | 'C' | 'D') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;

    const boxW = 260 * chamberVolume;
    const boxH = 180;
    const bx = (w - boxW) / 2;
    const by = (h - boxH) / 2;

    const speedScale = Math.sqrt(temperature) * 0.1;

    const newParticles = [...particlesRef.current];
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * 2 * Math.PI;
      newParticles.push({
        x: bx + 10 + Math.random() * (boxW - 20),
        y: by + 10 + Math.random() * (boxH - 20),
        vx: Math.cos(angle) * speedScale,
        vy: Math.sin(angle) * speedScale,
        r: 4,
        type,
      });
    }
    particlesRef.current = newParticles;
  };

  const removeAll = () => {
    particlesRef.current = [];
    historyRef.current = [];
  };

  const total = counts.A + counts.B + counts.C + counts.D || 1;
  const eqConstant = ((counts.C * counts.D) / (counts.A * counts.B || 1)).toFixed(3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Chemical Kinetics & Equilibrium</h2>
              <p className="text-gray-500 text-xs">Observe dynamic equilibrium, activation energy, and Le Chatelier's principle.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setReactionType('exothermic')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  reactionType === 'exothermic' ? 'bg-orange-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Exothermic
              </button>
              <button
                onClick={() => setReactionType('endothermic')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  reactionType === 'endothermic' ? 'bg-blue-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Endothermic
              </button>
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-4 p-4">
            <div className="w-full">
              <div className="text-[10px] text-slate-500 mb-1 text-center font-mono">Reaction Chamber (A + B ⇌ C + D)</div>
              <canvas
                ref={canvasRef}
                width={300}
                height={210}
                className="bg-white border rounded-2xl shadow-inner w-full"
              />
            </div>
            <div className="w-full max-w-[220px]">
              <div className="text-[10px] text-slate-500 mb-1 text-center font-mono">Concentration Profile</div>
              <div className="bg-white border rounded-2xl p-2 shadow-inner flex justify-center">
                <canvas
                  ref={graphRef}
                  width={200}
                  height={190}
                />
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Interventions & Sliders</h3>
          </Card.Header>
          <Card.Body className="space-y-3 py-2 text-xs">
            {/* Inject Species buttons */}
            <div>
              <span className="font-semibold text-gray-700 block mb-1">Add Particles (Le Chatelier):</span>
              <div className="grid grid-cols-4 gap-1">
                <Button size="sm" className="bg-red-500 hover:bg-red-600 text-[10px] py-1 px-0" onClick={() => addSpecies('A')}>+5 A</Button>
                <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-[10px] py-1 px-0" onClick={() => addSpecies('B')}>+5 B</Button>
                <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-[10px] py-1 px-0" onClick={() => addSpecies('C')}>+5 C</Button>
                <Button size="sm" className="bg-green-500 hover:bg-green-600 text-[10px] py-1 px-0" onClick={() => addSpecies('D')}>+5 D</Button>
              </div>
            </div>

            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Temperature (T)</span>
                <span className="font-mono text-purple-700">{temperature} K</span>
              </div>
              <input
                type="range"
                min="100"
                max="600"
                step="25"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Activation Energy Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Activation Energy (Ea)</span>
                <span className="font-mono text-purple-700">{activationEnergy}</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={activationEnergy}
                onChange={(e) => setActivationEnergy(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Chamber Volume Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Chamber Width (Vol)</span>
                <span className="font-mono text-purple-700">{chamberVolume.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.4"
                step="0.1"
                value={chamberVolume}
                onChange={(e) => setChamberVolume(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            <Button variant="outline" size="sm" className="w-full text-[10px] py-1 text-red-500 hover:text-red-700 border-red-200" onClick={removeAll}>
              Clear Chamber
            </Button>
          </Card.Body>
        </Card>

        {/* Telemetry Dashboard */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-2 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Equilibrium Telemetry</span>
            <div className="grid grid-cols-4 gap-2 text-center font-mono">
              <div className="bg-slate-800 rounded p-1">
                <span className="text-[9px] text-red-400 block">[A]</span>
                <span className="text-sm font-bold">{counts.A}</span>
              </div>
              <div className="bg-slate-800 rounded p-1">
                <span className="text-[9px] text-orange-400 block">[B]</span>
                <span className="text-sm font-bold">{counts.B}</span>
              </div>
              <div className="bg-slate-800 rounded p-1">
                <span className="text-[9px] text-blue-400 block">[C]</span>
                <span className="text-sm font-bold">{counts.C}</span>
              </div>
              <div className="bg-slate-800 rounded p-1">
                <span className="text-[9px] text-green-400 block">[D]</span>
                <span className="text-sm font-bold">{counts.D}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center font-mono pt-2 border-t border-slate-800">
              <div>
                <p className="text-[9px] text-slate-400">Total Count (N)</p>
                <p className="text-sm font-bold text-yellow-400">{total}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Reaction Quotient (Qc)</p>
                <p className="text-sm font-bold text-blue-400">{eqConstant}</p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
