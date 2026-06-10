import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';

export function RippleTank() {
  const [sourceMode, setSourceMode] = useState<'single' | 'double'>('double');
  const [frequency, setFrequency] = useState(8); // Hz (cycles/sec)
  const [wavelength, setWavelength] = useState(30); // px
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plotRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const timeRef = useRef(0.0);

  // Run the 2D Wave Interference loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const plot = plotRef.current;
    const plotCtx = plot?.getContext('2d');

    const render = (timestamp: number) => {
      timeRef.current += 0.08; // Update wave phase
      const t = timeRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Draw Wave Grid (low resolution for CPU rendering limits)
      // Standard resolution: 80x80 grid cells
      const resX = 80;
      const resY = 80;
      const cellW = w / resX;
      const cellH = h / resY;

      // Coordinates of point sources
      const s1x = w * 0.35;
      const s1y = h * 0.5;
      const s2x = w * 0.65;
      const s2y = h * 0.5;

      const k = (2 * Math.PI) / wavelength; // wavenumber
      const omega = frequency * 0.15;

      // Amplitude buffer for graphing
      const intensities: number[] = [];

      for (let y = 0; y < resY; y++) {
        const py = y * cellH;
        // Keep track of cells at y = 140 (our detector line)
        const isDetectorRow = Math.abs(py - 140) < cellH;

        for (let x = 0; x < resX; x++) {
          const px = x * cellW;

          let amplitude = 0;

          if (sourceMode === 'single') {
            // Distance to single source center
            const cx = w / 2;
            const cy = h / 2;
            const r = Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
            amplitude = Math.sin(k * r - omega * t) / (r * 0.08 + 1);
          } else {
            // Double sources superposition
            const r1 = Math.sqrt((px - s1x) ** 2 + (py - s1y) ** 2);
            const r2 = Math.sqrt((px - s2x) ** 2 + (py - s2y) ** 2);
            amplitude = (Math.sin(k * r1 - omega * t) / (r1 * 0.08 + 1) + 
                         Math.sin(k * r2 - omega * t) / (r2 * 0.08 + 1)) * 0.5;
          }

          // Draw grid cell colored by wave amplitude
          // Crest (positive) -> Green/Cyan; Trough (negative) -> Dark Blue/Grey
          const ampNorm = Math.max(-1, Math.min(1, amplitude));
          let color = '';
          if (ampNorm >= 0) {
            color = `hsl(190, 85%, ${30 + ampNorm * 45}%)`; // cyan
          } else {
            color = `hsl(220, 85%, ${30 + ampNorm * 25}%)`; // deep blue
          }
          ctx.fillStyle = color;
          ctx.fillRect(px, py, cellW, cellH);

          if (isDetectorRow) {
            intensities.push(amplitude);
          }
        }
      }

      // Draw source indicators
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#ffffff';
      if (sourceMode === 'single') {
        ctx.beginPath(); ctx.arc(w / 2, h / 2, 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(s1x, s1y, 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s2x, s2y, 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      }

      // Draw Dotted Detector Line at Y = 140
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(0, 140);
      ctx.lineTo(w, 140);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 7px sans-serif';
      ctx.fillText('Detector Line', 5, 136);

      // Render Fringe Intensity Graph on right canvas
      if (plotCtx && plot) {
        plotCtx.clearRect(0, 0, plot.width, plot.height);
        
        // Draw axes
        plotCtx.strokeStyle = '#94a3b8';
        plotCtx.lineWidth = 1.2;
        plotCtx.beginPath();
        plotCtx.moveTo(25, 10); plotCtx.lineTo(25, plot.height - 25);
        plotCtx.lineTo(plot.width - 10, plot.height - 25);
        plotCtx.stroke();

        // Draw intensity plot
        if (intensities.length > 1) {
          plotCtx.strokeStyle = '#ec4899';
          plotCtx.lineWidth = 2;
          plotCtx.beginPath();
          const stepX = (plot.width - 35) / intensities.length;
          
          plotCtx.moveTo(25, plot.height - 25 - (Math.abs(intensities[0]) * 40));
          for (let i = 1; i < intensities.length; i++) {
            const x = 25 + i * stepX;
            // Graphing absolute magnitude (intensity ∝ A^2)
            const y = plot.height - 25 - (Math.abs(intensities[i]) * 45);
            plotCtx.lineTo(x, y);
          }
          plotCtx.stroke();
        }
        plotCtx.fillStyle = '#64748b';
        plotCtx.font = '8px sans-serif';
        plotCtx.fillText('Intensity', 2, 8);
        plotCtx.fillText('Detector Position X', plot.width / 3, plot.height - 12);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [sourceMode, frequency, wavelength]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Wave Chamber screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Ripple Tank Simulation</h2>
              <p className="text-gray-500 text-xs">Observe constructive and destructive wave superposition patterns.</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Class 11/12 Physics
            </span>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 p-4">
            <canvas
              ref={canvasRef}
              width={260}
              height={190}
              className="border rounded-2xl shadow-md bg-[#1e293b]"
            />
            {/* Intensity plot */}
            <div className="bg-white border rounded-2xl p-2 shadow-inner w-56 flex justify-center">
              <canvas
                ref={plotRef}
                width={200}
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
            <h3 className="text-sm font-bold text-gray-900">Waves Configuration</h3>
          </Card.Header>
          <Card.Body className="space-y-4 py-3 text-xs">
            {/* Mode selection */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Source Count</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSourceMode('single')}
                  className={`py-1.5 rounded-lg font-bold border transition-all ${
                    sourceMode === 'single' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Single Source
                </button>
                <button
                  onClick={() => setSourceMode('double')}
                  className={`py-1.5 rounded-lg font-bold border transition-all ${
                    sourceMode === 'double' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Dual Sources
                </button>
              </div>
            </div>

            {/* Frequency Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Frequency (Hz)</span>
                <span className="font-mono text-indigo-600">{frequency} Hz</span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="1"
                value={frequency}
                onChange={(e) => setFrequency(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Wavelength Slider */}
            <div>
              <div className="flex justify-between font-semibold text-gray-700 mb-1">
                <span>Wavelength (λ)</span>
                <span className="font-mono text-indigo-600">{wavelength} px</span>
              </div>
              <input
                type="range"
                min="18"
                max="45"
                step="1"
                value={wavelength}
                onChange={(e) => setWavelength(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </Card.Body>
        </Card>

        {/* Physics Wave Interference Reference */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-[10px]">
          <Card.Body className="space-y-2 py-3">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Physics Reference</span>
            <p className="text-slate-400 leading-normal">
              When crest meets crest, **constructive interference** occurs (bright spots). 
              When crest meets trough, **destructive interference** occurs (dark zero-intensity fringes).
            </p>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
