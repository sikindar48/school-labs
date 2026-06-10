import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

export function OpticsBench() {
  const [n1, setN1] = useState(1.0); // Medium 1 index (typically Air)
  const [n2, setN2] = useState(1.5); // Medium 2 index (Glass, Water, etc.)
  const [incidentAngle, setIncidentAngle] = useState(30); // Degrees

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Critical angle for TIR: theta_c = arcsin(n2 / n1) (only if n1 > n2)
  const isTirPossible = n1 > n2;
  const criticalAngleRad = isTirPossible ? Math.asin(n2 / n1) : 0;
  const criticalAngleDeg = isTirPossible ? (criticalAngleRad * 180) / Math.PI : 0;

  const incidentAngleRad = (incidentAngle * Math.PI) / 180;
  
  // Refraction calculation (Snell's Law: n1 * sin(t1) = n2 * sin(t2))
  const sinRefracted = (n1 * Math.sin(incidentAngleRad)) / n2;
  const isTir = isTirPossible && sinRefracted > 1.0;
  
  const refractedAngleRad = isTir ? 0 : Math.asin(sinRefracted);
  const refractedAngleDeg = isTir ? 0 : (refractedAngleRad * 180) / Math.PI;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const boundaryX = w / 2;

    // Draw Medium 1 (Left)
    ctx.fillStyle = '#f8fafc'; // pale air color
    ctx.fillRect(0, 0, boundaryX, h);

    // Draw Medium 2 (Right)
    if (n2 === 1.33) ctx.fillStyle = '#e0f2fe'; // water blue
    else if (n2 === 1.5) ctx.fillStyle = '#f1f5f9'; // glass grey
    else if (n2 === 2.42) ctx.fillStyle = '#fae8ff'; // diamond purple
    else ctx.fillStyle = '#ffffff';
    ctx.fillRect(boundaryX, 0, w - boundaryX, h);

    // Draw Boundary Line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boundaryX, 0);
    ctx.lineTo(boundaryX, h);
    ctx.stroke();

    // Normal Line (dashed horizontal)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Normal labels
    ctx.fillStyle = '#64748b';
    ctx.font = '8px sans-serif';
    ctx.fillText('Normal', 10, h / 2 - 4);

    // Light Source (Laser Pointer on Left)
    const laserLength = 80;
    const originX = boundaryX;
    const originY = h / 2;

    // Calculate incident ray start point
    const rayStartX = originX - laserLength * Math.cos(incidentAngleRad);
    const rayStartY = originY + laserLength * Math.sin(incidentAngleRad); // Y inverted on screen

    // Draw Laser Source
    ctx.fillStyle = '#374151';
    ctx.save();
    ctx.translate(rayStartX, rayStartY);
    ctx.rotate(-incidentAngleRad);
    ctx.fillRect(-15, -6, 15, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, -2, 3, 4);
    ctx.restore();

    // Draw Incident Ray (Red Laser)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(rayStartX, rayStartY);
    ctx.lineTo(originX, originY);
    ctx.stroke();

    if (isTir) {
      // Total Internal Reflection (Angle of reflection = Angle of incidence)
      const reflectedEndX = originX - laserLength * Math.cos(incidentAngleRad);
      const reflectedEndY = originY - laserLength * Math.sin(incidentAngleRad);

      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(reflectedEndX, reflectedEndY);
      ctx.stroke();
    } else {
      // Refraction (Bends into Medium 2)
      const refractedEndX = originX + laserLength * Math.cos(refractedAngleRad);
      const refractedEndY = originY - laserLength * Math.sin(refractedAngleRad);

      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(refractedEndX, refractedEndY);
      ctx.stroke();

      // Weak reflection (Glass boundary always reflects a small portion of light)
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)'; // faint red
      const reflectedEndX = originX - laserLength * Math.cos(incidentAngleRad);
      const reflectedEndY = originY - laserLength * Math.sin(incidentAngleRad);
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(reflectedEndX, reflectedEndY);
      ctx.stroke();
    }
    ctx.shadowBlur = 0; // Reset shadow

    // Draw Protractor Arc
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(originX, originY, 30, Math.PI, Math.PI - incidentAngleRad, false);
    ctx.stroke();

    if (!isTir) {
      ctx.beginPath();
      ctx.arc(originX, originY, 30, 0, -refractedAngleRad, true);
      ctx.stroke();
    }

  }, [n1, n2, incidentAngle, incidentAngleRad, refractedAngleRad, isTir]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Optics Bench Simulator</h2>
              <p className="text-gray-500 text-xs">Analyze refraction, Snell's Law, and Total Internal Reflection.</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Class 10 Physics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center p-4">
            <canvas
              ref={canvasRef}
              width={400}
              height={220}
              className="bg-white border rounded-2xl shadow-inner w-full"
            />
          </Card.Body>
        </Card>

        {/* Telemetry Display */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Optics Ray Telemetry</span>
            <div className="grid grid-cols-3 gap-4 text-center font-mono">
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-slate-400">Incident Angle (θ₁)</p>
                <p className="text-base font-bold text-red-400">{incidentAngle}°</p>
              </div>
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-slate-400">Refracted Angle (θ₂)</p>
                <p className="text-base font-bold text-emerald-400">{isTir ? 'TIR Active' : `${refractedAngleDeg.toFixed(1)}°`}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Critical Angle (θ_c)</p>
                <p className="text-base font-bold text-yellow-400">{isTirPossible ? `${criticalAngleDeg.toFixed(1)}°` : 'N/A'}</p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="py-3">
            <h3 className="text-sm font-bold text-gray-900">Materials Cabinet</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3 text-xs">
            {/* Medium 1 Selection */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">Medium 1 (Left)</label>
              <select
                value={n1}
                onChange={(e) => setN1(parseFloat(e.target.value))}
                className="w-full bg-white px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="1.0">Air (n = 1.0)</option>
                <option value="1.33">Water (n = 1.33)</option>
                <option value="1.5">Glass (n = 1.5)</option>
              </select>
            </div>

            {/* Medium 2 Selection */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">Medium 2 (Right)</label>
              <select
                value={n2}
                onChange={(e) => setN2(parseFloat(e.target.value))}
                className="w-full bg-white px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="1.33">Water (n = 1.33)</option>
                <option value="1.5">Glass (n = 1.5)</option>
                <option value="2.42">Diamond (n = 2.42)</option>
              </select>
            </div>

            {/* Angle Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Incident Angle (θ₁)</span>
                <span className="font-mono text-blue-600">{incidentAngle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="85"
                step="1"
                value={incidentAngle}
                onChange={(e) => setIncidentAngle(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Physics Formula Reference */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-[10px]">
          <Card.Body className="space-y-2 py-3">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Physics reference</span>
            <p className="font-mono text-blue-400 font-bold">n₁ sin(θ₁) = n₂ sin(θ₂)</p>
            <p className="text-slate-400 leading-normal">
              When light enters a denser medium (higher index n), it bends **towards** the normal.
              Total Internal Reflection occurs only when light goes from a **denser** to a **rarer** medium and the angle exceeds the critical angle.
            </p>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
