import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

interface Ion {
  id: number;
  x: number;
  y: number;
  type: 'cation' | 'anion';
  label: string;
}

export function Electrolysis() {
  const [cellMode, setCellMode] = useState<'water' | 'plating'>('water');
  const [voltage, setVoltage] = useState(5.0); // DC Volts
  const [h2Volume, setH2Volume] = useState(0.0); // ml accumulated
  const [o2Volume, setO2Volume] = useState(0.0);
  const [platedCopper, setPlatedCopper] = useState(0.0); // plating thickness/mass

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const ionsRef = useRef<Ion[]>([]);

  // Initialize ions
  useEffect(() => {
    const ions: Ion[] = [];
    const labels = cellMode === 'water' ? { cat: 'H⁺', ani: 'OH⁻' } : { cat: 'Cu²⁺', ani: 'SO₄²⁻' };
    
    // Generate 12 cations and 12 anions randomly in beaker area
    for (let i = 0; i < 12; i++) {
      ions.push({
        id: Math.random(),
        x: 60 + Math.random() * 180,
        y: 80 + Math.random() * 80,
        type: 'cation',
        label: labels.cat,
      });
      ions.push({
        id: Math.random(),
        x: 60 + Math.random() * 180,
        y: 80 + Math.random() * 80,
        type: 'anion',
        label: labels.ani,
      });
    }
    ionsRef.current = ions;

    if (cellMode === 'water') {
      setH2Volume(0.0);
      setO2Volume(0.0);
    } else {
      setPlatedCopper(0.0);
    }
  }, [cellMode]);

  // Run particle logic and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Electrodes X coordinates
    const cathodeX = 110; // Negative electrode
    const anodeX = 190;   // Positive electrode
    const topLimit = 75;
    const bottomLimit = 160;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw Beaker
      ctx.fillStyle = '#f0f9ff'; // liquid blue/clear
      ctx.beginPath();
      ctx.roundRect(50, 60, 200, 110, [0, 0, 15, 15]);
      ctx.fill();
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(50, 60); ctx.lineTo(50, 170); ctx.lineTo(250, 170); ctx.lineTo(250, 60);
      ctx.stroke();

      // Battery connection wire & DC source visual
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cathodeX, topLimit); ctx.lineTo(cathodeX, 35); ctx.lineTo(130, 35);
      ctx.moveTo(anodeX, topLimit);   ctx.lineTo(anodeX, 35);   ctx.lineTo(170, 35);
      ctx.stroke();

      // Battery Box
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(130, 25, 40, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText(`${voltage.toFixed(1)}V`, 138, 37);

      // Draw Electrodes
      if (cellMode === 'water') {
        // Inert Carbon/Platinum Electrodes (Grey rods)
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(cathodeX - 4, topLimit, 8, bottomLimit - topLimit);
        ctx.fillRect(anodeX - 4, topLimit, 8, bottomLimit - topLimit);
        
        // Cathode (-) Label, Anode (+) Label
        ctx.fillStyle = '#ef4444';
        ctx.fillText('(+)', anodeX - 5, topLimit - 5);
        ctx.fillStyle = '#3b82f6';
        ctx.fillText('(-)', cathodeX - 5, topLimit - 5);

        // Inverted Test Tubes for gas collection
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        // Cathode Tube (collects Hydrogen at 2x volume)
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, 0.9 - h2Volume * 0.05)})`;
        ctx.beginPath();
        ctx.roundRect(cathodeX - 12, 45, 24, 110, [12, 12, 0, 0]);
        ctx.fill(); ctx.stroke();

        // Anode Tube (collects Oxygen at 1x volume)
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, 0.9 - o2Volume * 0.05)})`;
        ctx.beginPath();
        ctx.roundRect(anodeX - 12, 45, 24, 110, [12, 12, 0, 0]);
        ctx.fill(); ctx.stroke();

        // Accumulate Gases based on voltage
        if (voltage > 0) {
          setH2Volume((v) => Math.min(15.0, v + voltage * 0.003));
          setO2Volume((v) => Math.min(7.5, v + voltage * 0.0015));
        }

      } else {
        // Electroplating Cell: Copper anode (Orange-brown) + Iron key cathode (Grey)
        ctx.fillStyle = '#d97706'; // copper
        ctx.fillRect(anodeX - 5, topLimit, 10, bottomLimit - topLimit);

        // Iron key cathode (Rendered as simple shape)
        ctx.fillStyle = platedCopper > 0 ? '#b45309' : '#6b7280'; // coatings turns brown
        ctx.beginPath();
        ctx.arc(cathodeX, bottomLimit - 25, 12, 0, 2 * Math.PI); // key loop
        ctx.rect(cathodeX - 4, bottomLimit - 25, 8, 25); // stem
        ctx.fill();
        
        ctx.fillStyle = '#ef4444';
        ctx.fillText('(+)', anodeX - 5, topLimit - 5);
        ctx.fillStyle = '#3b82f6';
        ctx.fillText('(-)', cathodeX - 5, topLimit - 5);

        // Copper plating accumulation
        if (voltage > 0) {
          setPlatedCopper((p) => Math.min(10.0, p + voltage * 0.004));
        }
      }

      // Update and Draw Ions
      const speed = voltage * 0.15;
      ionsRef.current.forEach((ion) => {
        if (voltage > 0) {
          if (ion.type === 'cation') {
            // Cations migrate towards Negative Cathode (-)
            const dx = cathodeX - ion.x;
            ion.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * (0.6 + Math.random() * 0.4));
          } else {
            // Anions migrate towards Positive Anode (+)
            const dx = anodeX - ion.x;
            ion.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * (0.6 + Math.random() * 0.4));
          }

          // Reset ion position if it reaches the electrode, simulating redox reaction discharge
          if (Math.abs(ion.x - cathodeX) < 6 && ion.type === 'cation') {
            ion.x = 60 + Math.random() * 180;
            ion.y = 80 + Math.random() * 80;
          }
          if (Math.abs(ion.x - anodeX) < 6 && ion.type === 'anion') {
            ion.x = 60 + Math.random() * 180;
            ion.y = 80 + Math.random() * 80;
          }
        }

        // Draw Ion circles
        ctx.fillStyle = ion.type === 'cation' ? '#3b82f6' : '#ec4899';
        ctx.beginPath();
        ctx.arc(ion.x, ion.y, 7, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ion.label, ion.x, ion.y + 2.5);
      });

      // Electroplating copper coating layer on key
      if (cellMode === 'plating' && platedCopper > 0) {
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = platedCopper * 0.6;
        ctx.strokeRect(cathodeX - 4, bottomLimit - 25, 8, 25);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [voltage, cellMode, h2Volume, o2Volume, platedCopper]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Electrolysis & Electroplating</h2>
              <p className="text-gray-500 text-xs">Examine ion migration and chemical decomposition under electricity.</p>
            </div>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl border">
              <button
                onClick={() => setCellMode('water')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  cellMode === 'water' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                }`}
              >
                Water Splitting
              </button>
              <button
                onClick={() => setCellMode('plating')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  cellMode === 'plating' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                }`}
              >
                Copper Plating
              </button>
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center p-4">
            <canvas
              ref={canvasRef}
              width={320}
              height={195}
              className="bg-white border rounded-2xl shadow-inner w-full"
            />
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Cell Power Source</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3 text-xs">
            {/* Voltage DC slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>DC Voltage (V)</span>
                <span className="font-mono text-purple-700">{voltage.toFixed(1)} V</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="12.0"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Redox Telemetry HUD</span>
            {cellMode === 'water' ? (
              <div className="grid grid-cols-2 gap-4 text-center font-mono">
                <div className="border-r border-slate-800">
                  <p className="text-[9px] text-slate-400">Hydrogen Gas H₂ (Cathode)</p>
                  <p className="text-sm font-bold text-blue-400">{h2Volume.toFixed(2)} ml</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400">Oxygen Gas O₂ (Anode)</p>
                  <p className="text-sm font-bold text-red-400">{o2Volume.toFixed(2)} ml</p>
                </div>
                <div className="col-span-2 border-t border-slate-800 pt-2 text-[9px] text-slate-400">
                  ⚡ Note: Water splits into Hydrogen and Oxygen in a 2:1 volume ratio.
                </div>
              </div>
            ) : (
              <div className="font-mono">
                <p className="text-[9px] text-slate-400">Copper Plating Mass Equivalent</p>
                <p className="text-lg font-bold text-amber-500 mt-1">+{platedCopper.toFixed(1)} mg plated</p>
                <div className="border-t border-slate-800 mt-2 pt-2 text-[9px] text-slate-400">
                  ⚡ Note: Copper ions (Cu²⁺) are reduced at cathode key: Cu²⁺ + 2e⁻ &rarr; Cu (s)
                </div>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
