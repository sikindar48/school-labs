import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

export function ElectromagneticInduction() {
  const [turns, setTurns] = useState(2); // Solenoid turns: 1, 2, or 3
  const [magnetX, setMagnetX] = useState(80); // Horizontal position of magnet (px)
  const [galvanometerVal, setGalvanometerVal] = useState(0); // Current deflection
  const [bulbBrightness, setBulbBrightness] = useState(0); // Glow opacity
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const oscRef = useRef<HTMLCanvasElement>(null);
  const lastXRef = useRef(80);
  const lastTimeRef = useRef(Date.now());
  const oscDataRef = useRef<number[]>([]);
  const isDraggingRef = useRef(false);

  // Solenoid specs
  const coilX = 200; // Center X of solenoid
  const coilY = 80;
  const coilR = 25; // Coil radius

  // Drag-and-drop handlers on Solenoid Canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    // Check if clicked near magnet (represented as rect at magnetX)
    const magnetY = coilY;
    if (sx >= magnetX - 40 && sx <= magnetX + 40 && sy >= magnetY - 15 && sy <= magnetY + 15) {
      isDraggingRef.current = true;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    
    // Clamp magnet horizontally between 40 and 360
    setMagnetX(Math.max(40, Math.min(360, sx)));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Induction physics updates
  useEffect(() => {
    const now = Date.now();
    const dt = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;

    if (dt <= 0) return;

    // Magnet velocity: dx / dt
    const dx = magnetX - lastXRef.current;
    lastXRef.current = magnetX;
    const velocity = dx / dt; // pixels per second

    // Magnetic Flux variation: we model flux Φ as a Gaussian distribution centered at the coil:
    // Φ(x) = N * B0 * exp( - (x - coilX)^2 / (2 * sigma^2) )
    // dΦ/dt = dΦ/dx * dx/dt
    // dΦ/dx = - (x - coilX)/sigma^2 * Φ(x)
    const sigma = 55;
    const dist = magnetX - coilX;
    const flux = turns * 10 * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    const dFlux_dx = -(dist / (sigma * sigma)) * flux;
    
    // EMF = - dΦ/dt = - dΦ/dx * v
    const emf = -dFlux_dx * (velocity / 80); // scale velocity factor
    
    // Smooth output readings
    setGalvanometerVal((prev) => prev * 0.7 + emf * 0.3);
    const power = emf * emf;
    setBulbBrightness(Math.min(1.0, power * 0.1));

    // Append to oscilloscope trace data
    oscDataRef.current.push(emf);
    if (oscDataRef.current.length > 180) {
      oscDataRef.current.shift();
    }
  }, [magnetX, turns]);

  // Solenoid / Field Vector grid drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw Magnetic Field Vector Grid (Arrows)
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    const magnetY = coilY;
    
    for (let x = 20; x < w; x += 30) {
      for (let y = 15; y < h; y += 30) {
        // Distance to magnet poles (North at magnetX+25, South at magnetX-25)
        const dxN = x - (magnetX + 25);
        const dyN = y - magnetY;
        const distN = Math.sqrt(dxN * dxN + dyN * dyN);

        const dxS = x - (magnetX - 25);
        const dyS = y - magnetY;
        const distS = Math.sqrt(dxS * dxS + dyS * dyS);

        // Vector direction: force points away from North pole and towards South pole
        const fX = dxN / (distN * distN * distN + 1) - dxS / (distS * distS * distS + 1);
        const fY = dyN / (distN * distN * distN + 1) - dyS / (distS * distS * distS + 1);
        const angle = Math.atan2(fY, fX);

        // Field strength sets arrow length and opacity
        const strength = 1.2 / (distN * 0.05 + 1) + 1.2 / (distS * 0.05 + 1);
        const arrowL = Math.min(12, 4 + strength * 12);
        
        ctx.strokeStyle = `rgba(99, 102, 241, ${Math.min(0.65, strength * 0.4)})`;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(-arrowL / 2, 0); ctx.lineTo(arrowL / 2, 0);
        ctx.lineTo(arrowL / 2 - 3, -2);
        ctx.moveTo(arrowL / 2, 0); ctx.lineTo(arrowL / 2 - 3, 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw Solenoid Coil Loops (in center)
    ctx.strokeStyle = '#d97706'; // Copper coil color
    ctx.lineWidth = 3.5;
    ctx.shadowColor = 'rgba(217, 119, 6, 0.15)';
    ctx.shadowBlur = 4;
    for (let i = 0; i < turns; i++) {
      const loopX = coilX - (turns - 1) * 12 + i * 24;
      ctx.beginPath();
      ctx.ellipse(loopX, coilY, 12, coilR, 0, 0.5 * Math.PI, 1.5 * Math.PI);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Draw Solenoid connecting wires to Galvanometer / Bulb
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(coilX - (turns - 1) * 12, coilY + coilR);
    ctx.lineTo(coilX - 40, coilY + 45);
    ctx.lineTo(50, coilY + 45);
    ctx.lineTo(50, h - 35);
    ctx.moveTo(coilX + (turns - 1) * 12, coilY + coilR);
    ctx.lineTo(coilX + 40, coilY + 45);
    ctx.lineTo(130, coilY + 45);
    ctx.lineTo(130, h - 35);
    ctx.stroke();

    // Draw AC Light Bulb in parallel
    const bulbX = 90;
    const bulbY = h - 35;
    if (bulbBrightness > 0) {
      const glowRad = 15 + bulbBrightness * 20;
      const glow = ctx.createRadialGradient(bulbX, bulbY, 2, bulbX, bulbY, glowRad);
      glow.addColorStop(0, `rgba(253, 224, 71, ${bulbBrightness})`);
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(bulbX, bulbY, glowRad, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(bulbX - 6, bulbY - 3, 12, 6);
    ctx.strokeStyle = '#4b5563';
    ctx.fillStyle = bulbBrightness > 0 ? '#fef08a' : '#f3f4f6';
    ctx.beginPath(); ctx.arc(bulbX, bulbY - 8, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();

    // Draw Bar Magnet (Draggable Rect)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    // South Pole (Left half - Grey)
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(magnetX - 35, magnetY - 12, 35, 24);
    // North Pole (Right half - Red)
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(magnetX, magnetY - 12, 35, 24);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    // Pole Labels
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('S', magnetX - 22, magnetY + 4);
    ctx.fillText('N', magnetX + 14, magnetY + 4);

  }, [magnetX, turns, bulbBrightness, coilY, coilR]);

  // Rolling Oscilloscope trace drawing
  useEffect(() => {
    const canvas = oscRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw coordinate zero axis line
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Trace plot
    if (oscDataRef.current.length > 1) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const xSpacing = w / 180;
      const startIdx = Math.max(0, 180 - oscDataRef.current.length);
      
      ctx.moveTo(startIdx * xSpacing, h / 2 - oscDataRef.current[0] * 12);
      for (let i = 1; i < oscDataRef.current.length; i++) {
        const x = (startIdx + i) * xSpacing;
        const y = h / 2 - oscDataRef.current[i] * 12; // Inverted Y coordinate
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, [magnetX]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Solenoid Canvas */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Electromagnetic Induction Lab</h2>
              <p className="text-gray-500 text-xs">Drag the bar magnet into and out of the copper coil loop solenoid.</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Class 10 Physics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-center gap-6 p-4">
            <canvas
              ref={canvasRef}
              width={380}
              height={190}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="bg-white border rounded-2xl shadow-inner cursor-grab active:cursor-grabbing w-full"
            />
          </Card.Body>
        </Card>

        {/* Galvanometer Gauge & Oscilloscope */}
        <div className="grid grid-cols-2 gap-4">
          {/* Galvanometer Center-Zero Needle */}
          <Card className="border-0 shadow-lg">
            <Card.Header className="py-2.5">
              <h3 className="text-xs font-bold text-gray-900">Needle Galvanometer (G)</h3>
            </Card.Header>
            <Card.Body className="flex justify-center items-center py-4 bg-gray-50 h-28 rounded-b-2xl">
              <svg width="120" height="70" className="overflow-visible">
                {/* Arc gauge */}
                <path d="M 10 60 A 50 50 0 0 1 110 60" fill="none" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="60" y1="60" x2="60" y2="10" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2" />
                {/* Needle pointer */}
                <line
                  x1="60"
                  y1="60"
                  x2={60 + 45 * Math.sin(Math.max(-0.8, Math.min(0.8, galvanometerVal * 0.15)))}
                  y2={60 - 45 * Math.cos(Math.max(-0.8, Math.min(0.8, galvanometerVal * 0.15)))}
                  stroke="#ef4444"
                  strokeWidth="3"
                />
                <circle cx="60" cy="60" r="6" fill="#475569" />
                <text x="5" y="68" className="text-[7px] fill-gray-400 font-bold">-I</text>
                <text x="56" y="68" className="text-[7px] fill-gray-400 font-bold">0</text>
                <text x="106" y="68" className="text-[7px] fill-gray-400 font-bold">+I</text>
              </svg>
            </Card.Body>
          </Card>

          {/* Rolling Scope */}
          <Card className="border-0 shadow-lg">
            <Card.Header className="py-2.5">
              <h3 className="text-xs font-bold text-gray-900">Oscilloscope Trace (EMF vs. t)</h3>
            </Card.Header>
            <Card.Body className="p-2 bg-gray-900 h-28 rounded-b-2xl">
              <canvas
                ref={oscRef}
                width={180}
                height={75}
                className="w-full h-full"
              />
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* Solenoid Configuration panel */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Coil Configuration</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Coil Loops (N)</label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    onClick={() => setTurns(n)}
                    className={`py-1.5 rounded-lg font-bold border transition-all ${
                      turns === n ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    {n} Loop{n > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Faraday's Induction Reference */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-[10px]">
          <Card.Body className="space-y-2 py-3">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Physics Reference</span>
            <p className="font-mono text-indigo-400 font-bold">EMF (E) = - N × (dΦ_B / dt)</p>
            <p className="text-slate-400 leading-normal">
              An electromotive force is induced in the solenoid only when the magnetic flux linking the loop is **changing**. 
              Moving the magnet **faster** or using **more loops (N)** yields a larger current spike.
            </p>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
