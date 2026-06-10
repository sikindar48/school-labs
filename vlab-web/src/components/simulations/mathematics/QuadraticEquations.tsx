import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function QuadraticEquations() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(6);
  const [solverTab, setSolverTab] = useState<'formula' | 'factor' | 'square'>('formula');

  // Math calculations
  const discriminant = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;

  let rootsType: 'distinct' | 'repeated' | 'complex' = 'distinct';
  let root1: number | null = null;
  let root2: number | null = null;

  if (discriminant > 0) {
    rootsType = 'distinct';
    root1 = (-b - Math.sqrt(discriminant)) / (2 * a);
    root2 = (-b + Math.sqrt(discriminant)) / (2 * a);
  } else if (discriminant === 0) {
    rootsType = 'repeated';
    root1 = -b / (2 * a);
    root2 = -b / (2 * a);
  } else {
    rootsType = 'complex';
  }

  // SVG grid coordinate conversions
  // Map physics coordinates [-10, 10] to screen coordinates [30, 370]
  const viewWidth = 400;
  const viewHeight = 300;
  const marginX = 40;
  const marginY = 40;
  
  // Dynamic scale adjustment based on vertex height
  const scaleYFactor = Math.abs(vertexY) > 8 ? Math.abs(vertexY) / 6 : 1;

  const toScreenX = (px: number) => marginX + ((px + 10) / 20) * (viewWidth - marginX * 2);
  const toScreenY = (py: number) => {
    // Math Y is inverted compared to screen Y
    const pyScaled = py / scaleYFactor;
    return viewHeight - marginY - ((pyScaled + 10) / 20) * (viewHeight - marginY * 2);
  };

  // Generate graph points for the parabola
  const getParabolaPointsPath = () => {
    let path = '';
    const step = 0.25;
    for (let x = -10; x <= 10; x += step) {
      const y = a * x * x + b * x + c;
      const sx = toScreenX(x);
      const sy = toScreenY(y);
      if (sy >= 0 && sy <= viewHeight) {
        if (path === '') {
          path = `M ${sx} ${sy}`;
        } else {
          path += ` L ${sx} ${sy}`;
        }
      }
    }
    return path;
  };

  // Discriminant styling color
  const getCurveColor = () => {
    if (rootsType === 'distinct') return '#10b981'; // Green
    if (rootsType === 'repeated') return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  // Check if root is integer
  const formatRoot = (val: number | null) => {
    if (val === null) return 'N/A';
    return Number.isInteger(val) ? val.toString() : val.toFixed(3);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Visual Graph Section */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <Card.Header className="flex justify-between items-center py-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Quadratic Graph Visualizer</h2>
              <p className="text-gray-500 text-xs">y = ax² + bx + c</p>
            </div>
            <div className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-semibold">
              Class 10 Algebra
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center p-6">
            <div className="relative bg-white border border-gray-200 rounded-2xl p-2 shadow-inner w-full flex justify-center">
              <svg width={viewWidth} height={viewHeight} className="overflow-visible">
                {/* Gridlines */}
                {Array.from({ length: 21 }).map((_, i) => {
                  const val = i - 10;
                  return (
                    <g key={i}>
                      {/* Vertical line */}
                      <line
                        x1={toScreenX(val)}
                        y1={marginY}
                        x2={toScreenX(val)}
                        y2={viewHeight - marginY}
                        stroke="#f3f4f6"
                        strokeWidth="1"
                      />
                      {/* Horizontal line */}
                      <line
                        x1={marginX}
                        y1={toScreenY(val * scaleYFactor)}
                        x2={viewWidth - marginX}
                        y2={toScreenY(val * scaleYFactor)}
                        stroke="#f3f4f6"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}

                {/* X and Y Axes */}
                <line
                  x1={marginX}
                  y1={toScreenY(0)}
                  x2={viewWidth - marginX}
                  y2={toScreenY(0)}
                  stroke="#4b5563"
                  strokeWidth="2"
                />
                <line
                  x1={toScreenX(0)}
                  y1={marginY}
                  x2={toScreenX(0)}
                  y2={viewHeight - marginY}
                  stroke="#4b5563"
                  strokeWidth="2"
                />

                {/* Axis Labels */}
                <text x={viewWidth - marginX + 10} y={toScreenY(0) + 4} className="text-[10px] fill-gray-500 font-bold">X</text>
                <text x={toScreenX(0) - 4} y={marginY - 10} className="text-[10px] fill-gray-500 font-bold text-center">Y</text>

                {/* ticks */}
                <text x={toScreenX(5)} y={toScreenY(0) + 12} className="text-[8px] fill-gray-400 text-center font-mono">5</text>
                <text x={toScreenX(-5)} y={toScreenY(0) + 12} className="text-[8px] fill-gray-400 text-center font-mono">-5</text>
                <text x={toScreenX(0) - 12} y={toScreenY(5)} className="text-[8px] fill-gray-400 font-mono">5</text>
                <text x={toScreenX(0) - 15} y={toScreenY(-5)} className="text-[8px] fill-gray-400 font-mono">-5</text>

                {/* Parabola Curve */}
                <path
                  d={getParabolaPointsPath()}
                  fill="none"
                  stroke={getCurveColor()}
                  strokeWidth="3"
                  className="transition-all duration-200"
                />

                {/* Vertex Point (Red) */}
                <circle
                  cx={toScreenX(vertexX)}
                  cy={toScreenY(vertexY)}
                  r="5"
                  fill="#ef4444"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={toScreenX(vertexX) + 8}
                  y={toScreenY(vertexY) - 8}
                  className="text-[9px] fill-gray-700 bg-white font-mono font-bold"
                >
                  V({vertexX.toFixed(1)}, {vertexY.toFixed(1)})
                </text>

                {/* Real Roots Plot (Cyan/Green) */}
                {rootsType !== 'complex' && root1 !== null && root2 !== null && (
                  <>
                    <circle
                      cx={toScreenX(root1)}
                      cy={toScreenY(0)}
                      r="5"
                      fill="#06b6d4"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    {root1 !== root2 && (
                      <circle
                        cx={toScreenX(root2)}
                        cy={toScreenY(0)}
                        r="5"
                        fill="#06b6d4"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                  </>
                )}
              </svg>
            </div>
          </Card.Body>
        </Card>

        {/* Step-by-Step Solver Panel */}
        <Card>
          <Card.Header className="flex justify-between items-center py-3">
            <h3 className="text-base font-bold text-gray-900">Step-by-Step Solution</h3>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-lg border">
              {(['formula', 'factor', 'square'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSolverTab(tab)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                    solverTab === tab ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {tab === 'formula' ? 'Quadratic Formula' : tab === 'factor' ? 'Factorization' : 'Complete Square'}
                </button>
              ))}
            </div>
          </Card.Header>
          <Card.Body className="text-sm space-y-4">
            {solverTab === 'formula' && (
              <div className="space-y-3 font-sans text-gray-700">
                <p className="font-semibold text-gray-800">1. Identify coefficients:</p>
                <div className="bg-gray-50 p-2.5 rounded border font-mono text-xs">
                  a = {a}, b = {b}, c = {c}
                </div>

                <p className="font-semibold text-gray-800">2. Calculate Discriminant (Δ):</p>
                <div className="bg-gray-50 p-2.5 rounded border font-mono text-xs space-y-1">
                  <p>Δ = b² - 4ac</p>
                  <p>Δ = ({b})² - 4 × ({a}) × ({c})</p>
                  <p>Δ = {b * b} - {4 * a * c} = <span className="font-bold text-blue-700">{discriminant}</span></p>
                </div>

                <p className="font-semibold text-gray-800">3. Apply Quadratic Formula:</p>
                <div className="bg-gray-50 p-2.5 rounded border font-mono text-xs space-y-2">
                  <p>x = (-b ± √Δ) / 2a</p>
                  <p>x = (-({b}) ± √{discriminant}) / (2 × {a})</p>
                  {rootsType === 'complex' ? (
                    <p className="text-red-600 font-semibold">Since Δ &lt; 0, there are no real roots. Roots are imaginary.</p>
                  ) : (
                    <>
                      <p>x = ({ -b } ± { Math.sqrt(discriminant).toFixed(3) }) / { 2 * a }</p>
                      <p>x₁ = {(( -b - Math.sqrt(discriminant) ) / (2 * a)).toFixed(3)}</p>
                      <p>x₂ = {(( -b + Math.sqrt(discriminant) ) / (2 * a)).toFixed(3)}</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {solverTab === 'factor' && (
              <div className="space-y-3 font-sans text-gray-700">
                <p className="font-semibold text-gray-800">Split the middle term:</p>
                {rootsType === 'complex' ? (
                  <p className="text-red-600 font-semibold bg-red-50 p-3 rounded border">
                    This quadratic has imaginary roots and cannot be factored using real numbers.
                  </p>
                ) : Number.isInteger(root1) && Number.isInteger(root2) && root1 !== null && root2 !== null ? (
                  <div className="bg-gray-50 p-3 rounded border font-mono text-xs space-y-2">
                    <p>Find two numbers that multiply to a × c = {a * c} and add to b = {b}.</p>
                    <p>The numbers are {-root1} and {-root2}.</p>
                    <p>Rewrite the equation: {a}x² - {-root1 * a}x - {-root2 * a}x + {c} = 0</p>
                    <p>Factor by grouping: x(x - {root2}) - {root1}(x - {root2}) = 0</p>
                    <p className="font-bold text-emerald-600">(x - {root1})(x - {root2}) = 0</p>
                    <p>Roots: x = {root1} or x = {root2}</p>
                  </div>
                ) : (
                  <p className="text-amber-600 font-semibold bg-amber-50 p-3 rounded border">
                    Roots are irrational. Factorization using simple integers is not possible. Please use the Quadratic Formula tab.
                  </p>
                )}
              </div>
            )}

            {solverTab === 'square' && (
              <div className="space-y-3 font-sans text-gray-700">
                <p className="font-semibold text-gray-800">Completing the Square steps:</p>
                <div className="bg-gray-50 p-3 rounded border font-mono text-xs space-y-2">
                  <p>1. Divide by a (if a &ne; 1): x² + ({b}/{a})x + {c}/{a} = 0</p>
                  <p>2. Move constant to right: x² + ({b/a})x = {-c/a}</p>
                  <p>3. Add (b/2a)² to both sides: add {Math.pow(b/(2*a), 2).toFixed(3)}</p>
                  <p>x² + ({b/a})x + {Math.pow(b/(2*a), 2).toFixed(3)} = {-c/a + Math.pow(b/(2*a), 2)}</p>
                  <p>(x + { (b/(2*a)).toFixed(2) })² = { (-c/a + Math.pow(b/(2*a), 2)).toFixed(3) }</p>
                  {rootsType === 'complex' ? (
                    <p className="text-red-600">Right side is negative, so there are no real square roots.</p>
                  ) : (
                    <p>x + { (b/(2*a)).toFixed(2) } = &plusmn;{ Math.sqrt(-c/a + Math.pow(b/(2*a), 2)).toFixed(3) }</p>
                  )}
                </div>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Panel */}
      <div className="space-y-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-bold text-gray-900">Coefficient Sliders</h3>
          </Card.Header>
          <Card.Body className="space-y-5">
            {/* Slider a */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Coefficient a (Quadratic term)</span>
                <span className="font-mono text-blue-700">{a}</span>
              </div>
              <input
                type="range"
                min="-5"
                max="5"
                step="1"
                value={a}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setA(val === 0 ? 1 : val); // Avoid a = 0
                }}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Slider b */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Coefficient b (Linear term)</span>
                <span className="font-mono text-blue-700">{b}</span>
              </div>
              <input
                type="range"
                min="-15"
                max="15"
                step="1"
                value={b}
                onChange={(e) => setB(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Slider c */}
            <div>
              <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                <span>Constant c</span>
                <span className="font-mono text-blue-700">{c}</span>
              </div>
              <input
                type="range"
                min="-15"
                max="15"
                step="1"
                value={c}
                onChange={(e) => setC(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Dynamic Formula Display */}
            <div className="border-t pt-3 text-center">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">Active Equation</span>
              <span className="text-lg font-mono font-bold text-purple-700">
                y = {a === 1 ? '' : a === -1 ? '-' : a}x² {b > 0 ? `+ ${b}` : b < 0 ? `- ${Math.abs(b)}` : ''}x {c > 0 ? `+ ${c}` : c < 0 ? `- ${Math.abs(c)}` : ''}
              </span>
            </div>
          </Card.Body>
        </Card>

        {/* Live Telemetry / Math Summary Card */}
        <Card className="bg-slate-900 text-white border-0">
          <Card.Body className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Equation Telemetry HUD</span>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <p className="text-[10px] text-slate-400">Discriminant (Δ = b² - 4ac)</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-2xl font-mono font-bold" style={{ color: getCurveColor() }}>{discriminant}</p>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: getCurveColor() + '20', color: getCurveColor() }}>
                    {rootsType === 'distinct' ? 'Δ > 0 (Two Roots)' : rootsType === 'repeated' ? 'Δ = 0 (One Root)' : 'Δ < 0 (Complex)'}
                  </span>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-3">
                <p className="text-[10px] text-slate-400">Root x₁</p>
                <p className="text-lg font-mono font-bold text-emerald-400">{formatRoot(root1)}</p>
              </div>
              <div className="border-t border-slate-800 pt-3">
                <p className="text-[10px] text-slate-400">Root x₂</p>
                <p className="text-lg font-mono font-bold text-emerald-400">{formatRoot(root2)}</p>
              </div>
              <div className="col-span-2 border-t border-slate-800 pt-3">
                <p className="text-[10px] text-slate-400">Vertex Coordinate (Turning Point)</p>
                <p className="text-lg font-mono font-bold text-amber-400">({vertexX.toFixed(2)}, {vertexY.toFixed(2)})</p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}

