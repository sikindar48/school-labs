import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

export function ConicSections() {
  const [angle, setAngle] = useState(30); // Plane angle theta in degrees
  const [offset, setOffset] = useState(0.2); // Plane offset from apex (-1 to 1)

  const canvas3dRef = useRef<HTMLCanvasElement>(null);
  const canvas2dRef = useRef<HTMLCanvasElement>(null);

  // Cone semi-vertical angle (fixed at 45 degrees for perfect calculations)
  const alphaRad = Math.PI / 4; // 45 deg

  // Determine conic type and eccentricity
  const angleRad = (angle * Math.PI) / 180;
  const eccentricity = Math.sin(angleRad) / Math.cos(alphaRad);

  let conicType = 'Ellipse';
  if (angle === 0) {
    conicType = 'Circle';
  } else if (angle === 45) {
    conicType = 'Parabola';
  } else if (angle > 45) {
    conicType = 'Hyperbola';
  }

  // Render 3D Perspective double cone & cutting plane
  useEffect(() => {
    const canvas = canvas3dRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // Simple 3D projection matrix helper
    const project = (x: number, y: number, z: number) => {
      // Rotate slightly around X and Y axis for nice perspective
      const angleY = 0.5;
      const angleX = 0.4;

      // Y rotation
      let x1 = x * Math.cos(angleY) - z * Math.sin(angleY);
      let z1 = x * Math.sin(angleY) + z * Math.cos(angleY);

      // X rotation
      let y2 = y * Math.cos(angleX) - z1 * Math.sin(angleX);
      let z2 = y * Math.sin(angleX) + z1 * Math.cos(angleX);

      // Perspective scale
      const zoom = 55;
      const dProj = 4;
      const fovScale = dProj / (dProj + z2);
      return {
        px: cx + x1 * zoom * fovScale,
        py: cy - y2 * zoom * fovScale,
      };
    };

    // Draw Double Cone wireframe
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 1;

    // Draw grid rings for upper & lower cones
    const rings = [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5];
    rings.forEach((z) => {
      if (z === 0) return;
      const r = Math.abs(z) * Math.tan(alphaRad);
      ctx.beginPath();
      for (let theta = 0; theta <= 2 * Math.PI; theta += 0.15) {
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);
        const { px, py } = project(x, y, z);
        if (theta === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    });

    // Draw cone boundary generator lines
    const generators = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    generators.forEach((theta) => {
      ctx.beginPath();
      const rTop = 1.5 * Math.tan(alphaRad);
      const topProj = project(rTop * Math.cos(theta), rTop * Math.sin(theta), 1.5);
      const bottomProj = project(rTop * Math.cos(theta + Math.PI), rTop * Math.sin(theta + Math.PI), -1.5);
      ctx.moveTo(bottomProj.px, bottomProj.py);
      ctx.lineTo(topProj.px, topProj.py);
      ctx.stroke();
    });

    // Draw Cutting Plane
    // A plane is defined by z = x * tan(theta) + offset
    ctx.fillStyle = 'rgba(236, 72, 153, 0.35)'; // semi-transparent pink
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 2;

    const planeSize = 1.6;
    const corner1 = project(-planeSize, -planeSize, -planeSize * Math.tan(angleRad) + offset);
    const corner2 = project(planeSize, -planeSize, planeSize * Math.tan(angleRad) + offset);
    const corner3 = project(planeSize, planeSize, planeSize * Math.tan(angleRad) + offset);
    const corner4 = project(-planeSize, planeSize, -planeSize * Math.tan(angleRad) + offset);

    ctx.beginPath();
    ctx.moveTo(corner1.px, corner1.py);
    ctx.lineTo(corner2.px, corner2.py);
    ctx.lineTo(corner3.px, corner3.py);
    ctx.lineTo(corner4.px, corner4.py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

  }, [angle, offset]);

  // Render 2D Conic Section Profile Graph
  useEffect(() => {
    const canvas = canvas2dRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const scale = 40; // pixel scale per math unit

    // Draw Cartesian Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
    ctx.stroke();

    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    ctx.beginPath();

    // Calibration based on angle and offset
    const d = offset * scale;

    if (conicType === 'Circle') {
      const r = Math.abs(offset * 2.5 * scale);
      if (r > 0) {
        ctx.arc(cx, cy, r, 0, 2 * Math.PI);
        ctx.stroke();
      }
    } else if (conicType === 'Ellipse') {
      // Standard semi-axes estimation
      const aAxis = Math.abs(offset * 2.5 * scale) / Math.max(0.1, 1 - eccentricity ** 2);
      const bAxis = aAxis * Math.sqrt(Math.max(0.01, 1 - eccentricity ** 2));
      if (aAxis > 0 && bAxis > 0) {
        ctx.ellipse(cx, cy, aAxis, bAxis, 0, 0, 2 * Math.PI);
        ctx.stroke();

        // Draw Foci dots
        const fDist = Math.sqrt(Math.abs(aAxis ** 2 - bAxis ** 2));
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx - fDist, cy, 3, 0, 2 * Math.PI);
        ctx.arc(cx + fDist, cy, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    } else if (conicType === 'Parabola') {
      // y^2 = 4ax -> x = y^2 / 4a
      const aParam = 2.0;
      ctx.beginPath();
      for (let sy = -h / 2; sy <= h / 2; sy++) {
        const sx = (sy * sy) / (4 * aParam * scale) + d;
        if (sy === -h / 2) ctx.moveTo(cx + sx, cy + sy);
        else ctx.lineTo(cx + sx, cy + sy);
      }
      ctx.stroke();

      // Focus
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx + d + aParam * scale, cy, 3, 0, 2 * Math.PI);
      ctx.fill();
    } else if (conicType === 'Hyperbola') {
      const aAxis = Math.abs(offset * 1.5 * scale);
      const bAxis = aAxis * Math.sqrt(eccentricity ** 2 - 1);

      if (aAxis > 0 && bAxis > 0) {
        // Draw Left & Right branches
        for (let sign of [-1, 1]) {
          ctx.beginPath();
          let started = false;
          for (let sy = -h / 2; sy <= h / 2; sy++) {
            const yUnit = sy / scale;
            const xUnit = aAxis / scale * Math.sqrt(1 + (yUnit * yUnit) / ((bAxis / scale) ** 2));
            const sx = sign * xUnit * scale;
            if (!started) {
              ctx.moveTo(cx + sx, cy + sy);
              started = true;
            } else {
              ctx.lineTo(cx + sx, cy + sy);
            }
          }
          ctx.stroke();
        }

        // Draw Asymptotes
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(cx - w, cy - (w * bAxis) / aAxis);
        ctx.lineTo(cx + w, cy + (w * bAxis) / aAxis);
        ctx.moveTo(cx - w, cy + (w * bAxis) / aAxis);
        ctx.lineTo(cx + w, cy - (w * bAxis) / aAxis);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

  }, [conicType, angle, offset, eccentricity]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Coordinate Geometry: Conic Sections</h2>
              <p className="text-gray-500 text-xs">Adjust the slicing plane angle to intersect a double cone, forming shapes.</p>
            </div>
            <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Class 11 Mathematics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 p-4">
            <div className="flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-2 shadow-inner">
              <span className="text-[10px] font-bold text-gray-500 mb-1">Projected 3D Cone & Plane</span>
              <canvas
                ref={canvas3dRef}
                width={200}
                height={200}
              />
            </div>
            <div className="flex flex-col items-center bg-white border border-gray-200 rounded-2xl p-2 shadow-inner">
              <span className="text-[10px] font-bold text-gray-500 mb-1">2D Cross-section Profile</span>
              <canvas
                ref={canvas2dRef}
                width={200}
                height={200}
              />
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg text-xs">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Conic Parameters</h3>
          </Card.Header>
          <Card.Body className="space-y-3 py-2">
            {/* Plane angle */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Plane Angle (&theta;)</span>
                <span className="font-mono text-purple-700">{angle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="75"
                step="15"
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
              <span className="text-[9px] text-slate-400">
                0°: Circle | 15°-30°: Ellipse | 45°: Parabola | 60°-75°: Hyperbola
              </span>
            </div>

            {/* Plane offset */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Plane Offset (d)</span>
                <span className="font-mono text-purple-700">{offset.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-1.0"
                max="1.0"
                step="0.1"
                value={offset}
                onChange={(e) => setOffset(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Telemetry HUD */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-xs">
          <Card.Body className="space-y-3 py-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Conic Properties</span>
            <div className="grid grid-cols-2 gap-4 text-center font-mono">
              <div className="border-r border-slate-800">
                <p className="text-[9px] text-slate-400">Intersection Type</p>
                <p className="text-sm font-bold text-pink-400">{conicType}</p>
              </div>
              <div>
                <p className="text-[9px] text-slate-400">Eccentricity (e)</p>
                <p className="text-sm font-bold text-yellow-400">
                  {eccentricity.toFixed(3)}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-800 pt-2 text-center font-mono text-[9px] text-slate-400">
              {conicType === 'Circle' && 'e = 0 (perfect symmetry)'}
              {conicType === 'Ellipse' && '0 < e < 1 (foci inside)'}
              {conicType === 'Parabola' && 'e = 1 (focus at y^2 = 4ax)'}
              {conicType === 'Hyperbola' && 'e > 1 (two symmetric branches)'}
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
