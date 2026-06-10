import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface DataPoint {
  volumeAdded: number;
  pH: number;
}

interface ObservationRow {
  id: number;
  acid: string;
  base: string;
  indicator: string;
  endpointVolume: number;
  calculatedMolarity: number;
}

export function AcidBase() {
  // Mode selection: 'explore' (indicators) or 'titrate' (quantitative)
  const [mode, setMode] = useState<'explore' | 'titrate'>('explore');

  // EXPLORE MODE STATE
  const [selectedLiquid, setSelectedLiquid] = useState<'HCl' | 'CH3COOH' | 'Water' | 'NaHCO3' | 'NaOH' | 'Lemon'>('Water');
  const [indicator, setIndicator] = useState<'none' | 'universal' | 'litmus' | 'phenolphthalein' | 'methylOrange'>('universal');
  const [explorepH, setExplorepH] = useState(7.0);
  const [concentration, setConcentration] = useState(0.1); // Molar
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const [temperature, setTemperature] = useState(25.0); // °C

  // TITRATION MODE STATE
  const [titrationAcid, setTitrationAcid] = useState<'HCl' | 'CH3COOH'>('HCl');
  const [titrationBase, setTitrationBase] = useState<'NaOH' | 'KOH'>('NaOH');
  const [titrationIndicator, setTitrationIndicator] = useState<'universal' | 'phenolphthalein' | 'litmus'>('phenolphthalein');
  const [baseVolumeAdded, setBaseVolumeAdded] = useState(0.0); // ml
  const [titrationpH, setTitrationpH] = useState(1.0);
  const [dripRate, setDripRate] = useState<'off' | 'slow' | 'fast'>('off');
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [conicalColor, setConicalColor] = useState('rgba(255, 255, 255, 0.9)');
  const [titrationTemp, setTitrationTemp] = useState(25.0);

  // Constants for titration
  const acidVolume = 25.0; // ml
  const acidMolarity = 0.1; // M (assumed unknown to student, they need to solve it)
  const baseMolarity = 0.1; // M

  // Observation Sheet
  const [observations, setObservations] = useState<ObservationRow[]>([
    { id: 1, acid: 'HCl', base: 'NaOH', indicator: 'phenolphthalein', endpointVolume: 25.0, calculatedMolarity: 0.1 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);
  const dripIntervalRef = useRef<any | null>(null);

  // Helper: Indicator colors based on pH
  const getIndicatorColor = (ind: typeof indicator, ph: number, opacity: number = 0.85): string => {
    if (ind === 'none') {
      return `rgba(240, 249, 255, ${opacity * 0.4})`; // clear/watery
    }
    if (ind === 'universal') {
      // Smooth interpolation for universal indicator (Red -> Green -> Blue -> Purple)
      // pH: 0 (Red), 4 (Orange/Yellow), 7 (Green), 10 (Blue), 14 (Purple)
      let h = 120;
      let s = 80;
      let l = 45;
      if (ph < 7) {
        h = (ph / 7) * 120; // 0 to 120 (Red to Green)
      } else {
        h = 120 + ((ph - 7) / 7) * 160; // 120 to 280 (Green to Blue to Purple)
      }
      return `hsla(${h}, ${s}%, ${l}%, ${opacity})`;
    }
    if (ind === 'litmus') {
      if (ph < 5.0) return `rgba(239, 68, 68, ${opacity})`; // Red
      if (ph > 8.0) return `rgba(59, 130, 246, ${opacity})`; // Blue
      // neutral purple transition
      return `rgba(139, 92, 246, ${opacity})`;
    }
    if (ind === 'phenolphthalein') {
      if (ph < 8.2) return `rgba(255, 255, 255, ${opacity * 0.2})`; // Colorless
      if (ph > 10.0) return `rgba(236, 72, 153, ${opacity})`; // Deep Pink/Magenta
      // Gradient transition in pink zone
      const ratio = (ph - 8.2) / 1.8;
      return `rgba(236, 72, 153, ${opacity * ratio})`;
    }
    if (ind === 'methylOrange') {
      if (ph < 3.1) return `rgba(239, 68, 68, ${opacity})`; // Red
      if (ph > 4.4) return `rgba(245, 158, 11, ${opacity})`; // Yellow/Orange
      // orange transition
      return `rgba(249, 115, 22, ${opacity})`;
    }
    return `rgba(240, 249, 255, ${opacity})`;
  };

  // EXPLORE MODE: Calculate pH of chosen solution
  useEffect(() => {
    if (mode !== 'explore') return;

    let pH = 7.0;
    let tempTarget = 25.0;

    switch (selectedLiquid) {
      case 'HCl':
        // Strong acid: pH = -log10[H+]
        pH = -Math.log10(concentration);
        tempTarget = 25.0 + concentration * 12; // Slight temperature rise
        break;
      case 'CH3COOH':
        // Weak acid: pH = 0.5 * (pKa - log10[c]) -> pKa = 4.76
        pH = 0.5 * (4.76 - Math.log10(concentration));
        tempTarget = 25.0 + concentration * 4;
        break;
      case 'Lemon':
        // Natural lemon juice pH is around 2.2
        pH = 2.2;
        tempTarget = 24.8;
        break;
      case 'Water':
        pH = 7.0;
        tempTarget = 25.0;
        break;
      case 'NaHCO3':
        // Baking soda pH is around 8.3
        pH = 8.3;
        tempTarget = 25.2;
        break;
      case 'NaOH':
        // Strong base: pOH = -log10[OH-], pH = 14 - pOH
        const pOH = -Math.log10(concentration);
        pH = 14 - pOH;
        tempTarget = 25.0 + concentration * 14;
        break;
    }

    setExplorepH(parseFloat(pH.toFixed(2)));
    setTemperature(parseFloat(tempTarget.toFixed(1)));
  }, [selectedLiquid, concentration, mode]);

  // EXPLORE MODE: Bubbles and Particle Effect for Carbonate reactions
  useEffect(() => {
    if (selectedLiquid === 'NaHCO3' && (indicator === 'universal' || indicator === 'litmus')) {
      // Vinegar/ Lemon + baking soda simulation - trigger CO2 bubbles
      const interval = setInterval(() => {
        setBubbles((b) => [
          ...b.map((x) => ({ ...x, y: x.y - 1.5, size: x.size * 0.98 })),
          {
            id: Math.random(),
            x: 40 + Math.random() * 80,
            y: 130,
            size: 4 + Math.random() * 6,
          },
        ].filter((x) => x.y > 60));
      }, 100);
      return () => clearInterval(interval);
    } else {
      setBubbles([]);
    }
  }, [selectedLiquid, indicator]);

  // TITRATION MODE: Calculate pH dynamically based on base added
  useEffect(() => {
    if (mode !== 'titrate') return;

    // Conical contains 25ml of acid at 0.1M (approx. 0.0025 moles H+)
    // Burette contains 0.1M base (NaOH or KOH)
    const molesAcid = acidMolarity * (acidVolume / 1000);
    const molesBase = baseMolarity * (baseVolumeAdded / 1000);

    let currentpH = 7.0;
    let tempTarget = 25.0;

    if (titrationAcid === 'HCl') {
      if (molesAcid > molesBase) {
        // Excess strong acid
        const remainingH = molesAcid - molesBase;
        const totalV = acidVolume + baseVolumeAdded; // ml
        const concH = remainingH / (totalV / 1000);
        currentpH = -Math.log10(concH);
        tempTarget = 25.0 + (molesBase * 50000) / totalV; // Neutralization enthalpy
      } else if (molesAcid === molesBase) {
        currentpH = 7.0;
        tempTarget = 25.0 + (molesBase * 50000) / (acidVolume + baseVolumeAdded);
      } else {
        // Excess strong base
        const remainingOH = molesBase - molesAcid;
        const totalV = acidVolume + baseVolumeAdded;
        const concOH = remainingOH / (totalV / 1000);
        const pOH = -Math.log10(concOH);
        currentpH = 14 - pOH;
        tempTarget = 25.0 + (molesAcid * 50000) / totalV;
      }
    } else {
      // Weak acid CH3COOH + strong base
      if (molesAcid > molesBase) {
        // Buffer region: pH = pKa + log10([salt]/[acid]) -> pKa = 4.76
        const salt = molesBase;
        const remainingAcid = molesAcid - molesBase;
        if (molesBase === 0) {
          currentpH = 0.5 * (4.76 - Math.log10(acidMolarity));
        } else {
          currentpH = 4.76 + Math.log10(salt / remainingAcid);
        }
        tempTarget = 25.0 + (molesBase * 35000) / (acidVolume + baseVolumeAdded);
      } else if (molesAcid === molesBase) {
        // Basic salt hydrolysis: pH = 7 + 0.5 * pKa + 0.5 * log10(c)
        const saltConc = molesAcid / ((acidVolume + baseVolumeAdded) / 1000);
        currentpH = 7 + 0.5 * 4.76 + 0.5 * Math.log10(saltConc);
        tempTarget = 25.0 + (molesAcid * 35000) / (acidVolume + baseVolumeAdded);
      } else {
        // Excess base determines pH
        const remainingOH = molesBase - molesAcid;
        const totalV = acidVolume + baseVolumeAdded;
        const concOH = remainingOH / (totalV / 1000);
        currentpH = 14 - (-Math.log10(concOH));
        tempTarget = 25.0 + (molesAcid * 35000) / totalV;
      }
    }

    // Limit pH strictly between 0 and 14
    currentpH = Math.max(0, Math.min(14, currentpH));

    setTitrationpH(parseFloat(currentpH.toFixed(2)));
    setTitrationTemp(parseFloat(tempTarget.toFixed(1)));
    setConicalColor(getIndicatorColor(titrationIndicator, currentpH));

    // Update curve plot data
    if (baseVolumeAdded === 0.0) {
      setChartData([{ volumeAdded: 0.0, pH: currentpH }]);
    } else {
      // Avoid duplication
      setChartData((prev) => {
        if (prev.some((p) => p.volumeAdded === baseVolumeAdded)) return prev;
        return [...prev, { volumeAdded: baseVolumeAdded, pH: currentpH }].sort(
          (a, b) => a.volumeAdded - b.volumeAdded
        );
      });
    }
  }, [baseVolumeAdded, titrationAcid, titrationBase, titrationIndicator, mode]);

  // TITRATION MODE: Automatic Drip Interval
  useEffect(() => {
    if (dripRate === 'off') {
      if (dripIntervalRef.current) clearInterval(dripIntervalRef.current);
      return;
    }

    const intervalMs = dripRate === 'slow' ? 300 : 80;
    dripIntervalRef.current = setInterval(() => {
      setBaseVolumeAdded((v) => {
        const next = v + 0.1;
        if (next >= 50.0) {
          setDripRate('off');
          return 50.0;
        }
        return parseFloat(next.toFixed(1));
      });
    }, intervalMs);

    return () => {
      if (dripIntervalRef.current) clearInterval(dripIntervalRef.current);
    };
  }, [dripRate]);

  // RENDER EXPLORE MODE BEAKER CANVAS
  useEffect(() => {
    if (mode !== 'explore') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw beaker
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid background
    ctx.strokeStyle = '#f3f4f6';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }

    const beakerX = 35;
    const beakerY = 40;
    const beakerW = 90;
    const beakerH = 110;

    // Liquid fill
    ctx.fillStyle = getIndicatorColor(indicator, explorepH);
    ctx.beginPath();
    ctx.roundRect(beakerX + 4, beakerY + 45, beakerW - 8, beakerH - 48, [0, 0, 10, 10]);
    ctx.fill();

    // Draw bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    bubbles.forEach((b) => {
      ctx.beginPath();
      ctx.arc(beakerX + b.x - 20, beakerY + b.y - 15, b.size, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Glass outline of beaker
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(beakerX, beakerY);
    ctx.lineTo(beakerX, beakerY + beakerH);
    ctx.lineTo(beakerX + beakerW, beakerY + beakerH);
    ctx.lineTo(beakerX + beakerW, beakerY);
    ctx.stroke();

    // Lip of beaker
    ctx.beginPath();
    ctx.ellipse(beakerX + beakerW / 2, beakerY, beakerW / 2 + 3, 4, 0, 0, 2 * Math.PI);
    ctx.stroke();

    // Beaker markings (ml)
    ctx.fillStyle = '#6b7280';
    ctx.font = '7px monospace';
    ctx.fillText('100ml', beakerX + beakerW - 28, beakerY + 30);
    ctx.fillText('50ml', beakerX + beakerW - 24, beakerY + 70);

  }, [explorepH, indicator, selectedLiquid, bubbles, mode]);

  // RENDER TITRATION GRAPH CANVAS
  useEffect(() => {
    if (mode !== 'titrate') return;
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Padding
    const p = 35;
    const w = canvas.width - p * 2;
    const h = canvas.height - p * 2;

    // Draw Axes
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p, p);
    ctx.lineTo(p, h + p);
    ctx.lineTo(w + p, h + p);
    ctx.stroke();

    // Labels & Grid
    ctx.fillStyle = '#6b7280';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Volume NaOH Added (ml)', w / 2 + p, h + p + 22);

    ctx.save();
    ctx.translate(p - 22, h / 2 + p);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('pH Value', 0, 0);
    ctx.restore();

    // Draw pH gridlines
    for (let ph = 0; ph <= 14; ph += 2) {
      const y = h + p - (ph / 14) * h;
      ctx.strokeStyle = '#f3f4f6';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(p, y);
      ctx.lineTo(w + p, y);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.textAlign = 'right';
      ctx.fillText(ph.toString(), p - 5, y + 3);
    }

    // Draw Volume ticks
    for (let vol = 0; vol <= 50; vol += 10) {
      const x = p + (vol / 50) * w;
      ctx.fillStyle = '#9ca3af';
      ctx.textAlign = 'center';
      ctx.fillText(vol.toString(), x, h + p + 11);
    }

    // Plot Curve
    if (chartData.length > 1) {
      ctx.strokeStyle = '#ec4899'; // pink color
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p + (chartData[0].volumeAdded / 50) * w, h + p - (chartData[0].pH / 14) * h);
      for (let i = 1; i < chartData.length; i++) {
        const cx = p + (chartData[i].volumeAdded / 50) * w;
        const cy = h + p - (chartData[i].pH / 14) * h;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Draw current coordinate dot
    if (chartData.length > 0) {
      const last = chartData[chartData.length - 1];
      const cx = p + (last.volumeAdded / 50) * w;
      const cy = h + p - (last.pH / 14) * h;
      ctx.fillStyle = '#db2777';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
      ctx.fill();
    }

  }, [chartData, mode]);

  const handleAddObservation = () => {
    // Determine equivalence point volume (calculated from M1V1 = M2V2)
    // For HCl (0.1M, 25ml) + NaOH (0.1M): endpoint is 25ml.
    const endpoint = titrationAcid === 'HCl' ? 25.0 : 25.0; // matching molarities
    const newObs: ObservationRow = {
      id: Date.now(),
      acid: titrationAcid,
      base: titrationBase,
      indicator: titrationIndicator,
      endpointVolume: baseVolumeAdded,
      calculatedMolarity: parseFloat(((baseMolarity * baseVolumeAdded) / acidVolume).toFixed(3)),
    };
    setObservations([...observations, newObs]);
  };

  const handleResetTitration = () => {
    setBaseVolumeAdded(0.0);
    setDripRate('off');
    setChartData([]);
    setTitrationpH(1.0);
    setTitrationTemp(25.0);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <Card>
        <Card.Header className="flex flex-wrap justify-between items-center py-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🧪 Quantitative Chemistry Lab</h2>
            <p className="text-gray-500 text-sm">Study indicators, pH changes, and quantitative acid-base titrations.</p>
          </div>
          <div className="flex gap-2 bg-gray-100 p-1.5 rounded-xl border mt-2 sm:mt-0">
            <button
              onClick={() => setMode('explore')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === 'explore' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              pH Exploration
            </button>
            <button
              onClick={() => setMode('titrate')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mode === 'titrate' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Titration Lab
            </button>
          </div>
        </Card.Header>
      </Card>

      {mode === 'explore' ? (
        /* EXPLORE MODE LAYOUT */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-lg font-bold text-gray-900">pH Color Exploration</h3>
              </Card.Header>
              <Card.Body className="bg-gray-50 flex flex-col md:flex-row items-center justify-around gap-6 py-10">
                <canvas
                  ref={canvasRef}
                  width={160}
                  height={190}
                  className="bg-white border rounded-2xl shadow-md"
                />

                <div className="space-y-4 w-56">
                  {/* Digital pH Display */}
                  <div className="bg-white p-4 rounded-xl border text-center shadow-sm">
                    <p className="text-xs text-gray-500 font-semibold mb-1 uppercase tracking-wider">pH Meter</p>
                    <p className="text-4xl font-black text-purple-700 font-mono">{explorepH.toFixed(2)}</p>
                    <span className="text-[10px] bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full mt-2 inline-block">
                      {explorepH < 7 ? 'Acidic' : explorepH > 7 ? 'Basic' : 'Neutral'}
                    </span>
                  </div>

                  {/* Temperature sensor */}
                  <div className="bg-white p-4 rounded-xl border text-center shadow-sm">
                    <p className="text-xs text-gray-500 font-semibold mb-1">Thermometer (°C)</p>
                    <p className="text-2xl font-mono font-bold text-red-600">{temperature.toFixed(1)} °C</p>
                  </div>
                </div>
              </Card.Body>
            </Card>

            {/* Indicator pH Color Reference Charts */}
            <Card>
              <Card.Header>
                <h3 className="text-base font-bold text-gray-900">Indicator Reference Spectrum</h3>
              </Card.Header>
              <Card.Body className="space-y-4 text-xs">
                <div>
                  <p className="font-semibold text-gray-700 mb-1.5">Universal Indicator color spectrum:</p>
                  <div className="grid grid-cols-7 text-center font-semibold text-white rounded-lg overflow-hidden shadow">
                    <div className="bg-[#ef4444] py-1.5">pH 1-2</div>
                    <div className="bg-[#f97316] py-1.5">pH 3-4</div>
                    <div className="bg-[#eab308] py-1.5">pH 5-6</div>
                    <div className="bg-[#22c55e] py-1.5">pH 7</div>
                    <div className="bg-[#3b82f6] py-1.5">pH 8-9</div>
                    <div className="bg-[#6366f1] py-1.5">pH 10-11</div>
                    <div className="bg-[#a855f7] py-1.5">pH 12-14</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-2 text-gray-600">
                  <div className="p-3 bg-red-50 rounded-lg border">
                    <p className="font-bold text-red-800">Litmus</p>
                    <p className="mt-1">Red in acid (pH &lt; 4.5)</p>
                    <p>Blue in base (pH &gt; 8.3)</p>
                  </div>
                  <div className="p-3 bg-pink-50 rounded-lg border">
                    <p className="font-bold text-pink-800">Phenolphthalein</p>
                    <p className="mt-1">Colorless in acid (pH &lt; 8.2)</p>
                    <p>Pink/Magenta in base (pH &gt; 10.0)</p>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-lg border">
                    <p className="font-bold text-amber-800">Methyl Orange</p>
                    <p className="mt-1">Red in acid (pH &lt; 3.1)</p>
                    <p>Yellow in base (pH &gt; 4.4)</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>

          {/* Explore Config Panel */}
          <div className="space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-lg font-bold text-gray-900">Chemical Shelf</h3>
              </Card.Header>
              <Card.Body className="space-y-5">
                {/* select chemical */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Solution</label>
                  <select
                    value={selectedLiquid}
                    onChange={(e: any) => setSelectedLiquid(e.target.value)}
                    className="w-full bg-white px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="HCl">Hydrochloric Acid (HCl - Strong)</option>
                    <option value="CH3COOH">Acetic Acid (CH3COOH - Weak)</option>
                    <option value="Water">Pure Water (H2O - Neutral)</option>
                    <option value="NaHCO3">Baking Soda + Lemon (NaHCO3 - Bubbling)</option>
                    <option value="NaOH">Sodium Hydroxide (NaOH - Strong Base)</option>
                  </select>
                </div>

                {/* adjust concentration for acids/bases */}
                {(selectedLiquid === 'HCl' || selectedLiquid === 'CH3COOH' || selectedLiquid === 'NaOH') && (
                  <div>
                    <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                      <span>Concentration (M)</span>
                      <span className="font-mono text-purple-700">{concentration} M</span>
                    </div>
                    <input
                      type="range"
                      min="0.001"
                      max="1.0"
                      step="0.05"
                      value={concentration}
                      onChange={(e) => setConcentration(Math.max(0.001, parseFloat(e.target.value)))}
                      className="w-full accent-purple-600"
                    />
                  </div>
                )}

                {/* select indicator */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Indicator Dye</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(['none', 'universal', 'litmus', 'phenolphthalein', 'methylOrange'] as const).map((ind) => (
                      <button
                        key={ind}
                        onClick={() => setIndicator(ind)}
                        className={`px-3 py-2 rounded-lg font-semibold border text-center transition-all ${
                          indicator === ind
                            ? 'bg-purple-100 border-purple-500 text-purple-700'
                            : 'bg-white hover:bg-gray-50 text-gray-600'
                        }`}
                      >
                        {ind === 'none' ? 'No Dye' : ind.charAt(0).toUpperCase() + ind.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      ) : (
        /* TITRATION MODE LAYOUT */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Virtual Titration Apparatus */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <Card.Header className="flex justify-between items-center py-4">
                <h3 className="text-lg font-bold text-gray-900">Virtual Titration Setup</h3>
                <span className="text-xs bg-pink-100 text-pink-700 font-bold px-2 py-0.5 rounded">
                  n₁V₁ = n₂V₂ Analysis
                </span>
              </Card.Header>
              <Card.Body className="bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center p-6">
                {/* Visual Flask & Burette */}
                <div className="flex justify-center items-center h-64 border bg-white rounded-2xl relative shadow-inner overflow-hidden">
                  {/* Burette Graphic */}
                  <div className="absolute left-16 top-4 flex flex-col items-center">
                    <span className="text-[9px] text-gray-400 font-mono mb-0.5">Burette</span>
                    <div className="w-4 h-32 border-2 border-gray-400 bg-blue-50/30 rounded-b relative flex flex-col justify-end">
                      {/* Fluid inside burette */}
                      <div className="w-full bg-blue-100/60 transition-all" style={{ height: `${Math.max(0, 100 - (baseVolumeAdded / 50) * 100)}%` }} />
                      {/* Volume markings */}
                      <div className="absolute right-0.5 top-2 text-[6px] text-gray-400 font-mono leading-none">
                        <div>0</div>
                        <div className="mt-4">10</div>
                        <div className="mt-4">20</div>
                        <div className="mt-4">30</div>
                        <div className="mt-4">40</div>
                        <div className="mt-4">50</div>
                      </div>
                    </div>
                    {/* Burette tip / stopcock */}
                    <div className="w-2 h-4 bg-gray-500" />
                    <div className="w-6 h-1 bg-red-600 rounded cursor-pointer" title="Stopcock" />
                    <div className="w-1 h-3 bg-gray-400" />

                    {/* Drip droplet */}
                    {dripRate !== 'off' && (
                      <div className="w-1.5 h-3 bg-blue-200 rounded-full animate-bounce mt-1" />
                    )}
                  </div>

                  {/* Conical Flask Graphic */}
                  <div className="absolute right-16 bottom-6 flex flex-col items-center">
                    <div className="relative w-28 h-32 flex flex-col justify-end items-center">
                      {/* Flask body silhouette using SVG mask or drawing inside beaker */}
                      <div className="absolute inset-0 border-2 border-gray-400 rounded-b-3xl bg-transparent flex flex-col justify-end items-center overflow-hidden" style={{ clipPath: 'polygon(35% 0%, 65% 0%, 90% 100%, 10% 100%)' }}>
                        {/* Fluid inside flask */}
                        <div className="w-full transition-colors duration-200" style={{ height: '35%', backgroundColor: conicalColor }} />
                      </div>
                      {/* Flask neck */}
                      <div className="absolute top-0 w-8 h-8 border-x-2 border-t-2 border-gray-400 bg-transparent" />
                    </div>
                    <span className="text-[9px] text-gray-400 font-mono mt-1">Conical Flask</span>
                  </div>
                </div>

                {/* Live telemetry & Plot */}
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Titration Readout</p>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <p className="text-[10px] text-gray-400">Total Base Added</p>
                        <p className="text-xl font-bold font-mono text-pink-600">{baseVolumeAdded.toFixed(1)} ml</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400">Current pH</p>
                        <p className="text-xl font-bold font-mono text-pink-600">{titrationpH.toFixed(2)}</p>
                      </div>
                      <div className="col-span-2 border-t pt-2">
                        <p className="text-[10px] text-gray-400">Temperature</p>
                        <p className="text-lg font-mono font-bold text-red-600">{titrationTemp.toFixed(1)} °C</p>
                      </div>
                    </div>
                  </div>

                  {/* Micro titration curve canvas */}
                  <div className="bg-white p-2 rounded-xl border shadow-sm">
                    <canvas
                      ref={chartCanvasRef}
                      width={220}
                      height={130}
                      className="w-full"
                    />
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setBaseVolumeAdded((v) => {
                        const next = v + 0.1;
                        return next > 50.0 ? 50.0 : parseFloat(next.toFixed(1));
                      });
                    }}
                  >
                    💧 +0.1 ml Drop
                  </Button>
                  <Button variant="secondary" onClick={handleAddObservation}>
                    📝 Record Endpoint
                  </Button>
                  <Button variant="outline" onClick={handleResetTitration}>
                    🔁 Reset
                  </Button>
                </div>

                {/* Drip rate controller */}
                <div className="flex items-center gap-2 border bg-white px-2.5 py-1 rounded-lg">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Drip:</span>
                  {(['off', 'slow', 'fast'] as const).map((rate) => (
                    <button
                      key={rate}
                      onClick={() => setDripRate(rate)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                        dripRate === rate ? 'bg-pink-100 text-pink-700' : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {rate}
                    </button>
                  ))}
                </div>
              </Card.Footer>
            </Card>

            {/* Observations Table */}
            <Card>
              <Card.Header className="py-4">
                <h3 className="text-base font-bold text-gray-900">Observations & Equivalence Points</h3>
              </Card.Header>
              <Card.Body className="p-0 overflow-auto">
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3">Acid (25 ml)</th>
                      <th className="px-4 py-3">Base (0.1M)</th>
                      <th className="px-4 py-3">Indicator Dye</th>
                      <th className="px-4 py-3">Endpoint Vol (ml)</th>
                      <th className="px-4 py-3">Solved Molarity M₁ (M)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {observations.map((o) => (
                      <tr key={o.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono">{o.acid} (unknown)</td>
                        <td className="px-4 py-3 font-mono">{o.base} (known)</td>
                        <td className="px-4 py-3 font-mono capitalize">{o.indicator}</td>
                        <td className="px-4 py-3 font-mono text-pink-600 font-bold">{o.endpointVolume.toFixed(1)} ml</td>
                        <td className="px-4 py-3 font-mono text-purple-700 font-bold">
                          {o.calculatedMolarity.toFixed(3)} M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card.Body>
            </Card>
          </div>

          {/* Titration Configuration */}
          <div className="space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-lg font-bold text-gray-900">Apparatus Cabinet</h3>
              </Card.Header>
              <Card.Body className="space-y-4">
                {/* Select Acid */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Conical Flask (Acid)</label>
                  <select
                    value={titrationAcid}
                    onChange={(e: any) => {
                      setTitrationAcid(e.target.value);
                      handleResetTitration();
                    }}
                    className="w-full bg-white px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600 text-sm"
                  >
                    <option value="HCl">Hydrochloric Acid (HCl - Strong)</option>
                    <option value="CH3COOH">Acetic Acid (CH3COOH - Weak)</option>
                  </select>
                </div>

                {/* Select Base */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Burette Reagent (Base)</label>
                  <select
                    value={titrationBase}
                    onChange={(e: any) => {
                      setTitrationBase(e.target.value);
                      handleResetTitration();
                    }}
                    className="w-full bg-white px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600 text-sm"
                  >
                    <option value="NaOH">Sodium Hydroxide (NaOH - 0.1M)</option>
                    <option value="KOH">Potassium Hydroxide (KOH - 0.1M)</option>
                  </select>
                </div>

                {/* Select Indicator */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Indicator Indicator</label>
                  <select
                    value={titrationIndicator}
                    onChange={(e: any) => {
                      setTitrationIndicator(e.target.value as any);
                    }}
                    className="w-full bg-white px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600 text-sm"
                  >
                    <option value="phenolphthalein">Phenolphthalein (colorless &rarr; pink)</option>
                    <option value="universal">Universal indicator (rainbow scale)</option>
                    <option value="litmus">Litmus indicator (red &rarr; blue)</option>
                  </select>
                </div>
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <h3 className="text-base font-bold text-gray-900">Titration Math</h3>
              </Card.Header>
              <Card.Body className="text-xs text-gray-600 space-y-2 font-mono">
                <p className="font-bold text-gray-700 mb-1">Formula:</p>
                <p>M₁ × V₁ = M₂ × V₂</p>
                <p className="mt-2 text-gray-500">where:</p>
                <p>M₁: Molarity of Acid (unknown)</p>
                <p>V₁: Volume of Acid (25.0 ml)</p>
                <p>M₂: Molarity of Base (0.1M)</p>
                <p>V₂: Volume at Equivalence Point</p>
              </Card.Body>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}


