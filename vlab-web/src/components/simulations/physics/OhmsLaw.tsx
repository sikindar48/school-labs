import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function OhmsLaw() {
  const [voltage, setVoltage] = useState(6.0); // Volts
  const [resistance, setResistance] = useState(10.0); // Ohms
  const [trials, setTrials] = useState<Array<{ id: number; v: number; r: number; i: number }>>([
    { id: 1, v: 3.0, r: 10.0, i: 0.3 },
    { id: 2, v: 6.0, r: 10.0, i: 0.6 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const graphCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const electronOffsetRef = useRef(0.0);

  // Physics calculation
  const current = voltage / resistance; // Amperes
  const power = voltage * current; // Watts

  // Electron animation and circuit drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw light background grid
      ctx.strokeStyle = '#f3f4f6';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < w; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Circuit dimensions (Rectangle)
      const rectX = 50;
      const rectY = 40;
      const rectW = 200;
      const rectH = 100;

      // Voltmeter connections (Parallel on bottom)
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rectX + 40, rectY + rectH);
      ctx.lineTo(rectX + 40, rectY + rectH + 30);
      ctx.lineTo(rectX + 160, rectY + rectH + 30);
      ctx.lineTo(rectX + 160, rectY + rectH);
      ctx.stroke();

      // Voltmeter Circle
      ctx.fillStyle = '#eff6ff';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rectX + 100, rectY + rectH + 30, 15, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('V', rectX + 96, rectY + rectH + 34);

      // Main Circuit Loop
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 3;
      ctx.strokeRect(rectX, rectY, rectW, rectH);

      // Battery (Top Wire center)
      const batteryX = rectX + rectW / 2;
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(batteryX - 15, rectY - 10, 30, 20);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.5;
      // Parallel plates of battery
      ctx.beginPath();
      ctx.moveTo(batteryX - 8, rectY - 12); ctx.lineTo(batteryX - 8, rectY + 12); // Long positive plate
      ctx.moveTo(batteryX - 2, rectY - 6);  ctx.lineTo(batteryX - 2, rectY + 6);  // Short negative
      ctx.moveTo(batteryX + 4, rectY - 12); ctx.lineTo(batteryX + 4, rectY + 12); // Long positive
      ctx.moveTo(batteryX + 10, rectY - 6); ctx.lineTo(batteryX + 10, rectY + 6);  // Short negative
      ctx.stroke();
      ctx.fillStyle = '#374151';
      ctx.font = '8px sans-serif';
      ctx.fillText('+', batteryX - 18, rectY - 6);
      ctx.fillText('-', batteryX + 14, rectY - 6);

      // Ammeter (Right Wire center)
      const ammeterY = rectY + rectH / 2;
      ctx.fillStyle = '#ecfdf5';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rectX + rectW, ammeterY, 15, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#065f46';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('A', rectX + rectW - 4, ammeterY + 3);

      // Light Bulb / Load (Bottom Wire center)
      const bulbX = rectX + rectW / 2;
      const bulbY = rectY + rectH;

      // Glow effect based on power
      if (power > 0) {
        const glowRadius = Math.min(45, 10 + power * 1.5);
        const glowGrad = ctx.createRadialGradient(bulbX, bulbY, 2, bulbX, bulbY, glowRadius);
        glowGrad.addColorStop(0, 'rgba(253, 224, 71, 0.7)'); // bright yellow
        glowGrad.addColorStop(1, 'rgba(253, 224, 71, 0.0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, glowRadius, 0, 2 * Math.PI);
        ctx.fill();
      }

      // Bulb Socket
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(bulbX - 8, bulbY - 4, 16, 8);
      // Bulb Glass
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 2;
      ctx.fillStyle = power > 0 ? '#fef08a' : '#f3f4f6';
      ctx.beginPath();
      ctx.arc(bulbX, bulbY - 12, 10, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      // Filament inside
      ctx.beginPath();
      ctx.moveTo(bulbX - 4, bulbY - 4);
      ctx.lineTo(bulbX - 2, bulbY - 10);
      ctx.lineTo(bulbX + 2, bulbY - 10);
      ctx.lineTo(bulbX + 4, bulbY - 4);
      ctx.strokeStyle = power > 0 ? '#ea580c' : '#4b5563';
      ctx.stroke();

      // Electron Flow Animation (Yellow dots moving clockwise)
      if (current > 0) {
        // Speed proportional to current
        electronOffsetRef.current = (electronOffsetRef.current + current * 1.8) % 40;
        
        ctx.fillStyle = '#eab308';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 4;
        
        // Define circuit path length
        // Top: (rectX -> rectX+rectW)
        // Right: (rectY -> rectY+rectH)
        // Bottom: (rectX+rectW -> rectX)
        // Left: (rectY+rectH -> rectY)
        const spacing = 35;
        const offset = electronOffsetRef.current;

        const drawDot = (x: number, y: number) => {
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, 2 * Math.PI);
          ctx.fill();
        };

        // Draw dots along top wire (left to right)
        for (let x = rectX + offset; x < rectX + rectW; x += spacing) {
          if (Math.abs(x - batteryX) > 12) { // avoid drawing on battery plates
            drawDot(x, rectY);
          }
        }
        // Draw dots along right wire (top to bottom)
        for (let y = rectY + offset; y < rectY + rectH; y += spacing) {
          if (Math.abs(y - ammeterY) > 12) { // avoid drawing on ammeter
            drawDot(rectX + rectW, y);
          }
        }
        // Draw dots along bottom wire (right to left)
        for (let x = rectX + rectW - offset; x > rectX; x -= spacing) {
          if (Math.abs(x - bulbX) > 12) { // avoid drawing on bulb
            drawDot(x, rectY + rectH);
          }
        }
        // Draw dots along left wire (bottom to top)
        for (let y = rectY + rectH - offset; y > rectY; y -= spacing) {
          drawDot(rectX, y);
        }
        ctx.shadowBlur = 0; // Reset shadow
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [voltage, resistance, current, power]);

  // V-I Graph Plotting
  useEffect(() => {
    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const p = 30;
    const w = canvas.width - p * 2;
    const h = canvas.height - p * 2;

    // Axis Lines
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p, p);
    ctx.lineTo(p, h + p);
    ctx.lineTo(w + p, h + p);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Voltage V (V)', w / 2 + p, h + p + 20);

    ctx.save();
    ctx.translate(p - 18, h / 2 + p);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Current I (A)', 0, 0);
    ctx.restore();

    // Draw V-I Line: slope = 1 / R
    // Maximum voltage is 24V, maximum current is 24V / 1 Ohm = 24A
    // Let's scale: Max X is 24V, Max Y is 3A (for typical scales, since min R=5 Ohm, max current is 4.8A)
    const maxV = 24;
    const maxI = 3.0; // scale limit for display

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;
    for (let v = 0; v <= maxV; v += 6) {
      const x = p + (v / maxV) * w;
      ctx.beginPath(); ctx.moveTo(x, p); ctx.lineTo(x, h + p); ctx.stroke();
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(`${v}V`, x, h + p + 11);
    }

    for (let i = 0.0; i <= maxI; i += 0.5) {
      const y = h + p - (i / maxI) * h;
      ctx.beginPath(); ctx.moveTo(p, y); ctx.lineTo(w + p, y); ctx.stroke();
      ctx.fillStyle = '#9ca3af';
      ctx.textAlign = 'right';
      ctx.fillText(`${i.toFixed(1)}A`, p - 4, y + 3);
    }

    // Plot line for CURRENT resistance
    const xEnd = p + w;
    const yEndCurrent = (maxV / resistance);
    const yEnd = h + p - (yEndCurrent / maxI) * h;

    ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(p, h + p);
    ctx.lineTo(xEnd, yEnd);
    ctx.stroke();
    ctx.setLineDash([]);

    // Plot current point dot
    const currentX = p + (voltage / maxV) * w;
    const currentY = h + p - (current / maxI) * h;
    
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(currentX, currentY, 4.5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

  }, [voltage, resistance, current]);

  const handleRecordTrial = () => {
    setTrials([
      { id: Date.now(), v: voltage, r: resistance, i: parseFloat(current.toFixed(3)) },
      ...trials,
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Ohm's Law Laboratory</h2>
              <p className="text-gray-500 text-xs">Verify the relationship between Voltage, Resistance, and Current.</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-bold">
              Class 10 Physics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-center gap-6 p-4">
            <div className="relative bg-white border border-gray-200 rounded-2xl p-2 shadow-inner">
              <canvas
                ref={canvasRef}
                width={300}
                height={200}
                className="w-full h-auto"
              />
            </div>

            {/* V-I Graph */}
            <div className="bg-white border rounded-2xl p-2 shadow-inner w-56 flex justify-center">
              <canvas
                ref={graphCanvasRef}
                width={200}
                height={180}
              />
            </div>
          </Card.Body>
          <Card.Footer className="flex justify-between py-3">
            <Button variant="primary" onClick={handleRecordTrial} size="sm">
              📝 Record Observation
            </Button>
            <div className="flex gap-4 text-xs font-mono text-gray-500">
              <div>V = <span className="font-bold text-gray-800">{voltage.toFixed(1)}V</span></div>
              <div>R = <span className="font-bold text-gray-800">{resistance.toFixed(0)}Ω</span></div>
              <div>I = <span className="font-bold text-blue-600">{current.toFixed(3)}A</span></div>
            </div>
          </Card.Footer>
        </Card>

        {/* Observation Table */}
        <Card className="h-44 overflow-hidden border-0 shadow-lg flex flex-col">
          <Card.Header className="py-2.5 flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-900">Observation Record</h3>
            {trials.length > 0 && (
              <button onClick={() => setTrials([])} className="text-xs text-red-500 hover:text-red-700">Clear</button>
            )}
          </Card.Header>
          <Card.Body className="p-0 overflow-auto flex-1">
            <table className="w-full text-xs text-left text-gray-600">
              <thead className="text-[10px] text-gray-700 uppercase bg-gray-50 border-b sticky top-0">
                <tr>
                  <th className="px-4 py-2">Trial</th>
                  <th className="px-4 py-2">Voltage V (V)</th>
                  <th className="px-4 py-2">Resistance R (Ω)</th>
                  <th className="px-4 py-2">Current I (A)</th>
                  <th className="px-4 py-2">Power P (W)</th>
                </tr>
              </thead>
              <tbody>
                {trials.map((t, idx) => (
                  <tr key={t.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">#{trials.length - idx}</td>
                    <td className="px-4 py-2 font-mono">{t.v.toFixed(1)}</td>
                    <td className="px-4 py-2 font-mono">{t.r.toFixed(0)}</td>
                    <td className="px-4 py-2 font-mono font-semibold text-blue-600">{t.i.toFixed(3)}</td>
                    <td className="px-4 py-2 font-mono">{(t.v * t.i).toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Control Panel</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3">
            {/* Voltage Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Voltage (V)</span>
                <span className="font-mono text-blue-600">{voltage.toFixed(1)} V</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="24.0"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Resistance Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Resistance (R)</span>
                <span className="font-mono text-blue-600">{resistance.toFixed(0)} Ω</span>
              </div>
              <input
                type="range"
                min="5.0"
                max="100.0"
                step="1"
                value={resistance}
                onChange={(e) => setResistance(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry Display */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Circuit Stats HUD</span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[9px] text-slate-400">Current (I = V/R)</p>
                <p className="text-base font-mono font-bold text-blue-400">{current.toFixed(3)} <span className="text-xs font-normal">A</span></p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Power Dissipated (P = VI)</p>
                <p className="text-base font-mono font-bold text-yellow-400">{power.toFixed(2)} <span className="text-xs font-normal">W</span></p>
              </div>
              <div className="col-span-2 border-t border-slate-800 pt-2 text-[9px] text-slate-400 space-y-1">
                <p>💡 V-I Relationship is linear (Ohm's Law: V = IR)</p>
                <p>💡 Bulb brightness increases with Power (P = V²/R)</p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
