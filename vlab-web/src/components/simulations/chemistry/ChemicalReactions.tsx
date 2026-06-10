import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function ChemicalReactions() {
  const [labMode, setLabMode] = useState<'reactivity' | 'flame'>('reactivity');

  // Reactivity Lab state
  const [selectedMetal, setSelectedMetal] = useState<'K' | 'Mg' | 'Zn' | 'Fe' | 'Cu'>('Zn');
  const [selectedSolution, setSelectedSolution] = useState<'Water' | 'HCl' | 'CuSO4'>('CuSO4');
  const [reacting, setReacting] = useState(false);
  const [beakerColor, setBeakerColor] = useState('rgba(59, 130, 246, 0.6)'); // Blue CuSO4 default
  const [reactionText, setReactionText] = useState('Select reagents and click Mix.');
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const [deposits, setDeposits] = useState(false);

  // Flame Lab state
  const [selectedSalt, setSelectedSalt] = useState<'NaCl' | 'KCl' | 'CaCl2' | 'CuCl2'>('NaCl');
  const [flameColor, setFlameColor] = useState('rgba(59, 130, 246, 0.4)'); // Default Bunsen burner blue
  const [isLoopInFlame, setIsLoopInFlame] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flameCanvasRef = useRef<HTMLCanvasElement>(null);
  const bubbleIntervalRef = useRef<any | null>(null);

  // Reactivity Logic
  const handleMix = () => {
    setReacting(true);
    setDeposits(false);
    setBubbles([]);

    let reactionSpeed = 0;
    let description = '';
    let targetColor = '';

    if (selectedSolution === 'CuSO4') {
      // Metal displacement of Copper
      if (selectedMetal === 'K') {
        reactionSpeed = 15;
        description = '💥 Violent displacement! Potassium reacts explosively with water component first, igniting hydrogen.';
        targetColor = 'rgba(244, 63, 94, 0.15)'; // pale pink/clear after reaction
      } else if (selectedMetal === 'Mg') {
        reactionSpeed = 8;
        description = '⚡ Vigorous displacement! Magnesium replaces copper quickly. Solution turns clear, brown copper deposits.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Zn') {
        reactionSpeed = 4;
        description = '⚡ Active displacement! Zinc slowly replaces copper. Blue CuSO₄ fades to colorless ZnSO₄, brown copper forms.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Fe') {
        reactionSpeed = 2;
        description = '✔️ Moderate displacement! Iron displaces copper. Solution turns light green (FeSO₄), brown copper forms on iron.';
        targetColor = 'rgba(187, 247, 208, 0.6)'; // light green
      } else {
        // Copper does not displace itself
        reactionSpeed = 0;
        description = '❌ No reaction! Copper cannot displace copper ions.';
        targetColor = 'rgba(59, 130, 246, 0.6)';
      }
    } else if (selectedSolution === 'HCl') {
      // Acid reactions
      if (selectedMetal === 'K') {
        reactionSpeed = 20;
        description = '💥 Extremely violent! Potassium reacts instantly with HCl, releasing hydrogen gas and heat explosively.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Mg') {
        reactionSpeed = 10;
        description = '⚡ Vigorous reaction! Magnesium reacts rapidly with acid, producing lots of H₂ bubbles and heat.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Zn') {
        reactionSpeed = 5;
        description = '✔️ Active reaction! Zinc reacts to produce hydrogen gas bubbles at a steady rate.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Fe') {
        reactionSpeed = 2;
        description = '✔️ Slow reaction! Iron slowly produces hydrogen bubbles in dilute acid.';
        targetColor = 'rgba(187, 247, 208, 0.4)';
      } else {
        reactionSpeed = 0;
        description = '❌ No reaction! Copper is below Hydrogen in the reactivity series and does not react with HCl.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      }
    } else {
      // Water reactions
      if (selectedMetal === 'K') {
        reactionSpeed = 18;
        description = '💥 Violent reaction! Potassium floats on water, fizzes violently, and ignites with a lilac flame.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else if (selectedMetal === 'Mg') {
        reactionSpeed = 1;
        description = '⚠️ Very slow! Magnesium reacts barely with cold water, but fizzes in hot steam (Mg + H₂O -> MgO + H₂).';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      } else {
        reactionSpeed = 0;
        description = '❌ No reaction! These metals do not react with cold water.';
        targetColor = 'rgba(243, 244, 246, 0.9)';
      }
    }

    setReactionText(description);

    // Color transition animation
    let progress = 0;
    const startColor = selectedSolution === 'CuSO4' ? 'rgba(59, 130, 246, 0.6)' : 'rgba(243, 244, 246, 0.9)';

    const interval = setInterval(() => {
      progress += 0.05;
      if (progress >= 1) {
        clearInterval(interval);
        setReacting(false);
      }
      // Lerp color
      if (reactionSpeed > 0) {
        setBeakerColor(targetColor);
        if (selectedSolution === 'CuSO4') {
          setDeposits(true);
        }
      }
    }, 100);

    // Generate bubbles
    if (reactionSpeed > 0 && selectedSolution !== 'Water' || selectedMetal === 'K') {
      let bCount = 0;
      if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
      bubbleIntervalRef.current = setInterval(() => {
        bCount++;
        if (bCount > 30) {
          if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
        }
        setBubbles((prev) => [
          ...prev.map((x) => ({ ...x, y: x.y - 2, size: x.size * 0.97 })),
          {
            id: Math.random(),
            x: 20 + Math.random() * 60,
            y: 110,
            size: 3 + Math.random() * reactionSpeed * 0.4,
          },
        ].filter((x) => x.y > 40));
      }, 80);
    }
  };

  const handleResetReactivity = () => {
    setReacting(false);
    setDeposits(false);
    setBubbles([]);
    setBeakerColor(selectedSolution === 'CuSO4' ? 'rgba(59, 130, 246, 0.6)' : 'rgba(243, 244, 246, 0.9)');
    setReactionText('Select reagents and click Mix.');
  };

  // Sync default colors on solution switch
  useEffect(() => {
    handleResetReactivity();
  }, [selectedSolution, selectedMetal]);

  // Reactivity Canvas Draw
  useEffect(() => {
    if (labMode !== 'reactivity') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bx = 40;
    const by = 20;
    const bw = 100;
    const bh = 120;

    // Liquid background fill
    ctx.fillStyle = beakerColor;
    ctx.beginPath();
    ctx.roundRect(bx + 4, by + 40, bw - 8, bh - 44, [0, 0, 15, 15]);
    ctx.fill();

    // Draw bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    bubbles.forEach((b) => {
      ctx.beginPath();
      ctx.arc(bx + b.x, by + b.y, b.size, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw solid deposits if displacement occurred
    if (deposits) {
      ctx.fillStyle = '#78350f'; // brown copper solid
      ctx.beginPath();
      ctx.ellipse(bx + bw / 2, by + bh - 10, bw / 2.5, 8, 0, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Glass beaker outline
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw, by);
    ctx.stroke();

    // Beaker Lip
    ctx.beginPath();
    ctx.ellipse(bx + bw / 2, by, bw / 2 + 3, 4, 0, 0, 2 * Math.PI);
    ctx.stroke();

    // Metal solid dropping inside
    if (reacting) {
      ctx.fillStyle = '#4b5563'; // Grey metal block
      ctx.fillRect(bx + bw / 2 - 8, by + 70, 16, 16);
      ctx.strokeStyle = '#374151';
      ctx.strokeRect(bx + bw / 2 - 8, by + 70, 16, 16);
    }
  }, [beakerColor, bubbles, deposits, reacting, labMode]);

  // Flame test emitter colors
  useEffect(() => {
    let color = 'rgba(59, 130, 246, 0.45)'; // standard Bunsen burner blue
    if (isLoopInFlame) {
      switch (selectedSalt) {
        case 'NaCl': color = 'rgba(245, 158, 11, 0.95)'; break; // golden yellow
        case 'KCl': color = 'rgba(167, 139, 250, 0.95)'; break; // lilac/violet
        case 'CaCl2': color = 'rgba(239, 68, 68, 0.95)'; break; // brick red
        case 'CuCl2': color = 'rgba(16, 185, 129, 0.95)'; break; // green-blue
      }
    }
    setFlameColor(color);
  }, [selectedSalt, isLoopInFlame]);

  // Flame Test Bunsen burner rendering
  useEffect(() => {
    if (labMode !== 'flame') return;
    const canvas = flameCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bx = canvas.width / 2;
    const by = canvas.height - 40;

    // Burner base
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(bx - 20, by, 40, 20);
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(bx - 4, by - 40, 8, 40); // stem

    // Flame (Dynamic gradient)
    const flameH = 60;
    const flameGrad = ctx.createLinearGradient(bx, by - 40, bx, by - 40 - flameH);
    flameGrad.addColorStop(0, 'rgba(59, 130, 246, 0.8)'); // blue bottom
    flameGrad.addColorStop(0.5, flameColor);
    flameGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by - 40);
    ctx.quadraticCurveTo(bx - 18, by - 40 - flameH / 2, bx, by - 40 - flameH);
    ctx.quadraticCurveTo(bx + 18, by - 40 - flameH / 2, bx + 12, by - 40);
    ctx.closePath();
    ctx.fill();

    // Wire Loop Tool
    const wireX = isLoopInFlame ? bx : bx - 60;
    const wireY = by - 70;

    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wireX - 60, wireY + 20);
    ctx.lineTo(wireX, wireY); // rod
    ctx.stroke();

    // Loop at end
    ctx.strokeStyle = isLoopInFlame ? '#f59e0b' : '#d1d5db';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wireX, wireY, 6, 0, 2 * Math.PI);
    ctx.stroke();
  }, [flameColor, isLoopInFlame, labMode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex justify-between items-center py-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">CBSE Class 10 Reactivity & Magic Flame Lab</h2>
              <p className="text-gray-500 text-xs">Examine chemical reactions, reactivity series, and atomic flame emissions.</p>
            </div>
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl border">
              <button
                onClick={() => setLabMode('reactivity')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  labMode === 'reactivity' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                }`}
              >
                Reactivity Series
              </button>
              <button
                onClick={() => setLabMode('flame')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  labMode === 'flame' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                }`}
              >
                Emission Flame Test
              </button>
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center py-6 px-4">
            {labMode === 'reactivity' ? (
              <div className="flex flex-col items-center gap-4 w-full">
                <canvas
                  ref={canvasRef}
                  width={180}
                  height={160}
                  className="bg-white border rounded-2xl shadow-md"
                />
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-center text-xs font-bold text-blue-900 w-full max-w-md">
                  {reactionText}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 w-full">
                <canvas
                  ref={flameCanvasRef}
                  width={240}
                  height={160}
                  className="bg-white border rounded-2xl shadow-md"
                />
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onMouseDown={() => setIsLoopInFlame(true)}
                    onMouseUp={() => setIsLoopInFlame(false)}
                    onTouchStart={() => setIsLoopInFlame(true)}
                    onTouchEnd={() => setIsLoopInFlame(false)}
                  >
                    🔥 Hold Loop in Flame
                  </Button>
                </div>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Reaction Info / Concept Card */}
        <Card className="h-32 border-0 shadow-lg">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Active Equation / Concept</h3>
          </Card.Header>
          <Card.Body className="py-2 text-xs text-gray-600">
            {labMode === 'reactivity' ? (
              <div className="space-y-2">
                <p className="font-semibold text-gray-800">Reaction Equation:</p>
                {selectedSolution === 'CuSO4' && selectedMetal !== 'Cu' ? (
                  <p className="font-mono text-purple-700 font-bold">{selectedMetal} (s) + CuSO₄ (aq) &rarr; {selectedMetal}SO₄ (aq) + Cu (s)</p>
                ) : selectedSolution === 'HCl' && selectedMetal !== 'Cu' ? (
                  <p className="font-mono text-purple-700 font-bold">{selectedMetal} (s) + 2HCl (aq) &rarr; {selectedMetal}Cl₂ (aq) + H₂ (g) &uarr;</p>
                ) : (
                  <p className="text-gray-500 italic">No reaction equation active.</p>
                )}
                <p>Displacement reaction occurs when a more reactive metal displaces a less reactive one from its salt solution.</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="font-semibold text-gray-800">Characteristic Emission Colors:</p>
                <ul className="grid grid-cols-2 gap-1 text-[11px]">
                  <li>NaCl (Sodium): <span className="text-amber-500 font-bold">Golden Yellow</span></li>
                  <li>KCl (Potassium): <span className="text-purple-400 font-bold">Lilac / Light Violet</span></li>
                  <li>CaCl₂ (Calcium): <span className="text-red-500 font-bold">Brick Red</span></li>
                  <li>CuCl₂ (Copper): <span className="text-emerald-500 font-bold">Blue-Green</span></li>
                </ul>
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        {labMode === 'reactivity' ? (
          <Card className="border-0 shadow-lg">
            <Card.Header className="py-3">
              <h3 className="text-sm font-bold text-gray-900">Reagents Shelf</h3>
            </Card.Header>
            <Card.Body className="space-y-4 py-3">
              {/* Select Metal */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Select Metal</label>
                <div className="grid grid-cols-5 gap-1 text-xs">
                  {(['K', 'Mg', 'Zn', 'Fe', 'Cu'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setSelectedMetal(m)}
                      className={`py-1.5 rounded font-bold border transition-all ${
                        selectedMetal === m ? 'bg-purple-600 text-white border-purple-600' : 'bg-white hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Liquid */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Select Solution</label>
                <select
                  value={selectedSolution}
                  onChange={(e: any) => setSelectedSolution(e.target.value)}
                  className="w-full bg-white px-2.5 py-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 text-xs"
                >
                  <option value="CuSO4">Copper Sulfate (CuSO₄ - Blue)</option>
                  <option value="HCl">Hydrochloric Acid (HCl - Clear)</option>
                  <option value="Water">Water (H₂O - Neutral)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="primary" onClick={handleMix} disabled={reacting} size="sm" className="flex-1">
                   Mix Reagents
                </Button>
                <Button variant="outline" onClick={handleResetReactivity} size="sm">
                  Reset
                </Button>
              </div>
            </Card.Body>
          </Card>
        ) : (
          <Card className="border-0 shadow-lg">
            <Card.Header className="py-3">
              <h3 className="text-sm font-bold text-gray-900">Salt Shelf</h3>
            </Card.Header>
            <Card.Body className="space-y-4 py-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Select Chemical Salt</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(['NaCl', 'KCl', 'CaCl2', 'CuCl2'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSalt(s)}
                      className={`py-1 rounded-lg border transition-all flex flex-col items-center justify-center ${
                        selectedSalt === s ? 'bg-purple-100 border-purple-500 text-purple-700 font-bold' : 'bg-white hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      <span className="text-[11px] font-bold">
                        {s === 'NaCl' ? 'NaCl' : s === 'KCl' ? 'KCl' : s === 'CaCl2' ? 'CaCl₂' : 'CuCl₂'}
                      </span>
                      <span className="text-[9px] opacity-80 leading-none">
                        {s === 'NaCl' ? 'Sodium' : s === 'KCl' ? 'Potassium' : s === 'CaCl2' ? 'Calcium' : 'Copper'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        )}

        {/* Reactivity series reference */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-[10px]">
          <Card.Body className="space-y-2 py-3">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Reactivity Series Reference</span>
            <div className="bg-slate-800 p-2.5 rounded font-mono font-bold text-center leading-relaxed text-blue-400">
              K &gt; Na &gt; Ca &gt; Mg &gt; Al &gt; Zn &gt; Fe &gt; Pb &gt; [H] &gt; Cu &gt; Ag &gt; Au
            </div>
            <p className="text-slate-400 leading-normal">
              Metals higher up are more reactive and easily displace lower metals from their solutions.
            </p>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
