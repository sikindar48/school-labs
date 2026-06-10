import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

export function Trigonometry() {
  const [angle, setAngle] = useState(30); // Degrees 0 to 360
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const applicationCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef(false);

  // Conversion
  const angleRad = (angle * Math.PI) / 180;
  const sinVal = Math.sin(angleRad);
  const cosVal = Math.cos(angleRad);
  const tanVal = cosVal === 0 ? Infinity : Math.tan(angleRad);

  // Render Unit Circle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = 70; // Radius on screen

    // Grid coordinate axis lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(canvas.width, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, canvas.height);
    ctx.stroke();

    // Draw Unit Circle
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.stroke();

    // Calculate Point P coordinates on canvas
    const px = cx + r * cosVal;
    const py = cy - r * sinVal; // Invert Y

    // Draw Right-Angled Triangle OPM
    // OM (Adjacent) - Blue
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    // PM (Opposite) - Red
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // OP (Hypotenuse) - Purple
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Point P dot
    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Label coordinates
    ctx.fillStyle = '#374151';
    ctx.font = '9px sans-serif';
    ctx.fillText(`P(${cosVal.toFixed(2)}, ${sinVal.toFixed(2)})`, px + 8, py - 4);

    // Angle Arc indicator
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, -angleRad, true); // True for counter-clockwise screen coords
    ctx.stroke();
    
    // Angle Label
    ctx.fillStyle = '#d97706';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText(`${angle}°`, cx + 22, cy - 8);

  }, [angle, cosVal, sinVal, angleRad]);

  // Heights and Distances Visual Application (Tower & Shadow)
  useEffect(() => {
    const canvas = applicationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bx = 30; // base X
    const by = canvas.height - 30; // base Y
    const towerH = 70; // constant tower height

    // Draw Ground
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, by);
    ctx.lineTo(canvas.width - 10, by);
    ctx.stroke();

    // Draw Tower
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(bx, by - towerH, 15, towerH);
    ctx.strokeStyle = '#4b5563';
    ctx.strokeRect(bx, by - towerH, 15, towerH);

    // Calculate shadow length based on angle: d = h / tan(angle)
    // Avoid division by zero, limit angle strictly between 15° and 75° for visual sake
    const simAngle = Math.max(15, Math.min(75, angle));
    const simAngleRad = (simAngle * Math.PI) / 180;
    const shadowL = towerH / Math.tan(simAngleRad);

    // Draw Shadow (Dark overlay on ground)
    ctx.fillStyle = 'rgba(75, 85, 99, 0.45)';
    ctx.fillRect(bx + 15, by, shadowL, 4);

    // Sun Rays line
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(bx + 7, by - towerH); // top of tower
    ctx.lineTo(bx + 15 + shadowL, by); // shadow tip
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Sun
    const sunDistance = 140;
    const sunX = bx + 15 + shadowL + sunDistance * Math.cos(simAngleRad);
    const sunY = by - sunDistance * Math.sin(simAngleRad);

    ctx.fillStyle = '#f59e0b';
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 12, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow

    // Write equations
    ctx.fillStyle = '#374151';
    ctx.font = '9px monospace';
    ctx.fillText(`Tower H = 50m`, bx - 20, by - towerH - 8);
    ctx.fillText(`Shadow d = ${shadowL.toFixed(1)}m`, bx + shadowL / 2 - 10, by + 14);
    ctx.fillText(`tan(${simAngle}°) = H / d`, bx + 40, by - 40);

  }, [angle]);

  // Handle Dragging on Unit Circle
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    handleMouseMove(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const dx = sx - cx;
    const dy = cy - sy; // Invert screen Y coordinates

    let angleDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    if (angleDeg < 0) {
      angleDeg += 360;
    }
    setAngle(angleDeg);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Helper format ratio values
  const formatRatio = (val: number) => {
    if (Math.abs(val) === Infinity || isNaN(val)) return 'Undefined';
    if (Math.abs(val) > 100) return (Math.sign(val) * Infinity).toString();
    return val.toFixed(4);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Visual Canvas Block */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Trigonometry & Heights/Distances</h2>
              <p className="text-gray-500 text-xs">Drag the dot P on the circle to explore trigonometric functions.</p>
            </div>
            <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Class 10 Mathematics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 p-4">
            <div className="flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-2 shadow-inner">
              <span className="text-[10px] font-bold text-gray-500 mb-1">Unit Circle (r = 1)</span>
              <canvas
                ref={canvasRef}
                width={200}
                height={200}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="cursor-crosshair"
              />
            </div>

            {/* heights and distances application */}
            <div className="flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-2 shadow-inner">
              <span className="text-[10px] font-bold text-gray-500 mb-1">Height & Shadow Application</span>
              <canvas
                ref={applicationCanvasRef}
                width={240}
                height={200}
              />
            </div>
          </Card.Body>
        </Card>

        {/* Special Angles Matrix Table */}
        <Card className="border-0 shadow-lg h-36">
          <Card.Header className="py-2 flex justify-between items-center">
            <h3 className="text-xs font-bold text-gray-900">Standard Trigonometric Values</h3>
          </Card.Header>
          <Card.Body className="p-0 overflow-auto">
            <table className="w-full text-[10px] text-left text-gray-600">
              <thead className="bg-gray-50 text-gray-700 uppercase border-b">
                <tr>
                  <th className="px-4 py-2">&theta;</th>
                  <th className="px-4 py-2">0°</th>
                  <th className="px-4 py-2">30°</th>
                  <th className="px-4 py-2">45°</th>
                  <th className="px-4 py-2">60°</th>
                  <th className="px-4 py-2">90°</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-gray-50">
                  <td className="px-4 py-1.5 font-bold">sin &theta;</td>
                  <td className="px-4 py-1.5 font-mono">0</td>
                  <td className="px-4 py-1.5 font-mono">1/2 (0.5)</td>
                  <td className="px-4 py-1.5 font-mono">1/&radic;2 (0.707)</td>
                  <td className="px-4 py-1.5 font-mono">&radic;3/2 (0.866)</td>
                  <td className="px-4 py-1.5 font-mono">1</td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="px-4 py-1.5 font-bold">cos &theta;</td>
                  <td className="px-4 py-1.5 font-mono">1</td>
                  <td className="px-4 py-1.5 font-mono">&radic;3/2 (0.866)</td>
                  <td className="px-4 py-1.5 font-mono">1/&radic;2 (0.707)</td>
                  <td className="px-4 py-1.5 font-mono">1/2 (0.5)</td>
                  <td className="px-4 py-1.5 font-mono">0</td>
                </tr>
              </tbody>
            </table>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel & Telemetry HUD */}
      <div className="space-y-4">
        {/* Sliders card */}
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Angle Controller</h3>
          </Card.Header>
          <Card.Body className="py-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Angle &theta;</span>
                <span className="font-mono text-purple-700">{angle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                step="1"
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg">
          <Card.Body className="space-y-3 py-3 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trig Ratios HUD</span>
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="border-b border-slate-800 pb-2">
                <p className="text-[8px] text-red-400">sin &theta; (Opp/Hyp)</p>
                <p className="text-sm font-bold">{formatRatio(sinVal)}</p>
              </div>
              <div className="border-b border-slate-800 pb-2">
                <p className="text-[8px] text-blue-400">cos &theta; (Adj/Hyp)</p>
                <p className="text-sm font-bold">{formatRatio(cosVal)}</p>
              </div>
              <div className="border-b border-slate-800 pb-2">
                <p className="text-[8px] text-amber-400">tan &theta; (Opp/Adj)</p>
                <p className="text-sm font-bold">{formatRatio(tanVal)}</p>
              </div>
              <div className="border-b border-slate-800 pb-2">
                <p className="text-[8px] text-slate-400">cot &theta; (Adj/Opp)</p>
                <p className="text-sm font-bold">{formatRatio(1 / tanVal)}</p>
              </div>
              <div>
                <p className="text-[8px] text-slate-400">sec &theta; (Hyp/Adj)</p>
                <p className="text-sm font-bold">{formatRatio(1 / cosVal)}</p>
              </div>
              <div>
                <p className="text-[8px] text-slate-400">csc &theta; (Hyp/Opp)</p>
                <p className="text-sm font-bold">{formatRatio(1 / sinVal)}</p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
