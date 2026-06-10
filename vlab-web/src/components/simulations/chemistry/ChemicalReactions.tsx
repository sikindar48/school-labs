import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type Chapter = 'ch1' | 'ch2' | 'ch3' | 'ch4';
type Activity = 
  | 'burning_mg' | 'heating_lead_nitrate' | 'precipitate_lead_iodide' // Ch 1
  | 'acid_metal_pop' | 'carbonate_limewater' | 'conductivity' | 'neutralization' // Ch 2
  | 'corrosion_nails' // Ch 3
  | 'combustion_carbon' | 'esterification'; // Ch 4

export function ChemicalReactions() {
  const [chapter, setChapter] = useState<Chapter>('ch1');
  const [activity, setActivity] = useState<Activity>('burning_mg');

  // Animation states
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [stateText, setStateText] = useState('Select an activity and click Start Experiment.');

  // Chapter 2 Activity 1 (Acids with Metals - Pop Test)
  const [popActive, setPopActive] = useState(false);

  // Chapter 2 Activity 3 (Conductivity)
  const [condSolution, setCondSolution] = useState<'HCl' | 'NaOH' | 'Glucose' | 'Alcohol'>('HCl');

  // Chapter 3 Activity 1 (Corrosion)
  const [corrosionDays, setCorrosionDays] = useState(0);

  // Chapter 4 Activity 1 (Combustion)
  const [combustionFuel, setCombustionFuel] = useState<'ethanol' | 'naphthalene'>('ethanol');

  // References
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  // Reset states on activity switch
  useEffect(() => {
    setIsPlaying(false);
    setProgress(0);
    setPopActive(false);
    setCorrosionDays(0);
    
    // Set initial descriptions
    switch (activity) {
      case 'burning_mg':
        setStateText('Clamp a magnesium ribbon with tongs and heat it over the burner flame.');
        break;
      case 'heating_lead_nitrate':
        setStateText('Heat dry lead nitrate powder in a boiling tube and watch for gas evolution.');
        break;
      case 'precipitate_lead_iodide':
        setStateText('Pour potassium iodide (KI) solution into lead nitrate [Pb(NO₃)₂] solution.');
        break;
      case 'acid_metal_pop':
        setStateText('Add zinc to dilute hydrochloric acid. Trap gas in soap water and pop it with a candle.');
        break;
      case 'carbonate_limewater':
        setStateText('Add sodium carbonate to HCl. Pass the evolved carbon dioxide gas into clear limewater.');
        break;
      case 'conductivity':
        setStateText('Connect the electrodes in the solution and turn on the switch to test electrical conductivity.');
        break;
      case 'neutralization':
        setStateText('Add phenolphthalein to NaOH (pink). Run acid (HCl) dropwise from the burette to neutralize.');
        break;
      case 'corrosion_nails':
        setStateText('Set up three tubes to observe rust under different combinations of air and moisture.');
        break;
      case 'combustion_carbon':
        setStateText('Burn ethanol and naphthalene on a spatula to compare saturated and unsaturated flame soot.');
        break;
      case 'esterification':
        setStateText('Warm ethanoic acid, ethanol, and concentrated acid catalyst in a water bath.');
        break;
    }
  }, [activity]);

  // Main canvas 60 FPS loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Core Draw Methods based on active Activity
      switch (activity) {
        case 'burning_mg':
          drawMgBurning(ctx, w, h, progress, frame);
          break;
        case 'heating_lead_nitrate':
          drawLeadNitrate(ctx, w, h, progress, frame);
          break;
        case 'precipitate_lead_iodide':
          drawPrecipitate(ctx, w, h, progress, frame);
          break;
        case 'acid_metal_pop':
          drawAcidMetal(ctx, w, h, progress, frame, popActive);
          break;
        case 'carbonate_limewater':
          drawCarbonateLimewater(ctx, w, h, progress, frame);
          break;
        case 'conductivity':
          drawConductivity(ctx, w, h, progress, condSolution);
          break;
        case 'neutralization':
          drawNeutralization(ctx, w, h, progress, frame);
          break;
        case 'corrosion_nails':
          drawCorrosion(ctx, w, h, corrosionDays);
          break;
        case 'combustion_carbon':
          drawCombustion(ctx, w, h, progress, frame, combustionFuel);
          break;
        case 'esterification':
          drawEsterification(ctx, w, h, progress, frame);
          break;
      }

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [activity, progress, popActive, condSolution, corrosionDays, combustionFuel]);

  // Handle Play Animation progress
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 1) {
            setIsPlaying(false);
            clearInterval(interval);
            handleFinishedExperiment();
            return 1;
          }
          return prev + 0.01;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleStart = () => {
    setProgress(0);
    setPopActive(false);
    setIsPlaying(true);
    setStateText('Reaction taking place... Observe carefully.');
  };

  const handleFinishedExperiment = () => {
    switch (activity) {
      case 'burning_mg':
        setStateText('Finished! Magnesium burns with a dazzling white flame to yield white Magnesium Oxide (MgO) powder.');
        break;
      case 'heating_lead_nitrate':
        setStateText('Finished! Thermal decomposition leaves yellow-brown Lead Oxide (PbO) and releases brown Nitrogen Dioxide (NO₂) fumes.');
        break;
      case 'precipitate_lead_iodide':
        setStateText('Finished! Mixing lead nitrate and potassium iodide yields a brilliant yellow precipitate of Lead Iodide (PbI₂).');
        break;
      case 'acid_metal_pop':
        setStateText('Evolved Hydrogen gas (H₂) is collected. Click "Trigger Pop Test" to test with a flame.');
        break;
      case 'carbonate_limewater':
        setStateText('Finished! Carbon dioxide (CO₂) gas turns the clear limewater milky white by forming Calcium Carbonate (CaCO₃) precipitate.');
        break;
      case 'neutralization':
        setStateText('Finished! The solution becomes colorless at pH ~7.0 as NaOH is neutralized by HCl to form salt and water.');
        break;
      case 'combustion_carbon':
        setStateText(combustionFuel === 'ethanol' 
          ? 'Finished! Saturated ethanol burns with a clean, hot blue flame.' 
          : 'Finished! Unsaturated naphthalene burns with a smoky yellow flame, releasing black carbon soot.');
        break;
      case 'esterification':
        setStateText('Finished! Warm acid esterification forms Ethyl Ethanoate, emitting a sweet, fruity ester aroma.');
        break;
    }
  };

  // Chapter 1 Activity 1: Burning Magnesium
  const drawMgBurning = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;
    // Draw Bunsen burner
    drawBurner(ctx, cx - 40, h - 35, p > 0.1);

    // Tongs holding Magnesium Ribbon
    const tx = cx - 20;
    const ty = h - 110;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx - 60, ty + 10);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Magnesium Ribbon
    ctx.strokeStyle = '#94a3b8'; // silver-grey ribbon
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx - 40, h - 85);
    ctx.stroke();

    // Watch glass at the bottom
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - 40, h - 25, 20, 0, Math.PI);
    ctx.stroke();

    if (p > 0.2 && p < 0.8) {
      // Dazzling white flame glow
      const radius = 25 + Math.sin(f * 0.4) * 8;
      const grad = ctx.createRadialGradient(cx - 40, h - 85, 2, cx - 40, h - 85, radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.8, 'rgba(253, 224, 71, 0.25)'); // yellow-white halo
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx - 40, h - 85, radius, 0, 2 * Math.PI);
      ctx.fill();
    }

    if (p >= 0.8) {
      // Magnesium ribbon turns black/burnt
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(cx - 40, h - 85);
      ctx.stroke();

      // Accumulating white powder in watch glass
      ctx.fillStyle = '#f8fafc'; // white MgO powder
      ctx.beginPath();
      ctx.arc(cx - 40, h - 22, 12, 0, Math.PI, true);
      ctx.fill();
    }
  };

  // Chapter 1 Activity 3: Heating Lead Nitrate
  const drawLeadNitrate = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;
    drawBurner(ctx, cx - 30, h - 35, p > 0.1);

    // Clamp holding test tube at an angle
    const tx = cx - 30;
    const ty = h - 90;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(-Math.PI / 6); // tilt test tube

    // Draw powder inside test tube
    // Powder changes from white to yellow-brown (PbO is yellow when hot)
    if (p < 0.4) ctx.fillStyle = '#ffffff'; // white Pb(NO3)2
    else ctx.fillStyle = `rgb(${217 - (p - 0.4) * 60}, ${119 - (p - 0.4) * 80}, 6)`; // yellow-brown PbO

    ctx.fillRect(-8, 30, 16, 12);

    // Test tube outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -30);
    ctx.lineTo(-10, 40);
    ctx.arc(0, 40, 10, Math.PI, 0, true);
    ctx.lineTo(10, -30);
    ctx.stroke();

    ctx.restore();

    // Clamp arm
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(tx - 70, ty);
    ctx.lineTo(tx - 15, ty);
    ctx.stroke();

    // Animate brown NO2 gas fumes rising from test tube mouth
    if (p > 0.3) {
      ctx.fillStyle = `rgba(120, 53, 4, ${Math.min(0.7, (p - 0.3) * 1.5)})`; // brown gas
      for (let i = 0; i < 6; i++) {
        const gasX = tx + 10 + Math.sin(f * 0.05 + i) * 15;
        const gasY = ty - 40 - (i * 12 + (f * 0.8) % 15);
        ctx.beginPath();
        ctx.arc(gasX, gasY, 6 + i * 1.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  };

  // Chapter 1 Activity 4: Precipitation of Lead Iodide
  const drawPrecipitate = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;

    // Mixing Beaker (Lead Nitrate initially)
    const bx = cx - 40;
    const by = h - 110;
    const bw = 80;
    const bh = 90;

    // Liquid in beaker (Lead Nitrate - clear colorless)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.4)';
    ctx.fillRect(bx + 3, by + 40, bw - 6, bh - 43);

    // Precipitate animation (PbI2 yellow precipitate)
    if (p > 0.4) {
      // Swirling precipitate falling down
      const precipH = Math.min(bh - 43, (p - 0.4) * 1.8 * (bh - 43));
      ctx.fillStyle = '#f59e0b'; // bright yellow PbI2
      ctx.fillRect(bx + 3, by + bh - 3 - precipH, bw - 6, precipH);

      // Yellow swirl particles falling down
      if (p < 0.9) {
        ctx.fillStyle = '#fbbf24';
        for (let i = 0; i < 15; i++) {
          const px = bx + 10 + ((f * 0.4 + i * 20) % (bw - 20));
          const py = by + 40 + ((f * 0.8 + i * 15) % (precipH || 1));
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }

    // Beaker outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw, by);
    ctx.stroke();

    // Pouring Beaker (Potassium Iodide - pouring at angle)
    const px = cx + 55 - p * 60;
    const py = by - 30;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-p * (Math.PI / 3)); // tilt to pour

    // Pouring beaker outline
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, -30);
    ctx.lineTo(-20, 20);
    ctx.lineTo(20, 20);
    ctx.lineTo(20, -30);
    ctx.stroke();

    ctx.restore();

    // Draw falling stream of pouring liquid
    if (p > 0.3 && p < 0.8) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 15, py + 10);
      ctx.lineTo(bx + bw / 2, by + 40);
      ctx.stroke();
    }
  };

  // Chapter 2 Activity 1: Acids with Metals + Pop test
  const drawAcidMetal = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number, popped: boolean) => {
    const cx = w / 2;

    // Reacting flask with Zinc + HCl
    const fx = cx - 70;
    const fy = h - 120;
    const fw = 70;
    const fh = 95;

    // Draw acid liquid
    ctx.fillStyle = 'rgba(239, 246, 255, 0.6)';
    ctx.fillRect(fx + 5, fy + 40, fw - 10, fh - 43);

    // Zinc granules at bottom
    ctx.fillStyle = '#64748b';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(fx + 10 + i * 6, fy + fh - 12, 5, 5);
    }

    // Hydrogen bubbles rising
    if (p > 0.1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 15; i++) {
        const bubbleX = fx + 8 + (Math.sin(f * 0.1 + i) * 20 + 20);
        const bubbleY = fy + fh - 15 - ((f * 0.6 + i * 15) % 50);
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Flask glass outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx + fw / 2 - 10, fy);
    ctx.lineTo(fx + fw / 2 - 10, fy + 20);
    ctx.lineTo(fx, fy + fh);
    ctx.lineTo(fx + fw, fy + fh);
    ctx.lineTo(fx + fw / 2 + 10, fy + 20);
    ctx.lineTo(fx + fw / 2 + 10, fy);
    ctx.closePath();
    ctx.stroke();

    // Delivery glass tube from flask to soap solution beaker
    const bx = cx + 40;
    const by = h - 90;
    const bw = 60;
    const bh = 65;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx + fw / 2, fy + 10);
    ctx.lineTo(fx + fw / 2, fy - 15);
    ctx.lineTo(bx + bw / 2 - 10, fy - 15);
    ctx.lineTo(bx + bw / 2 - 10, by + bh - 10);
    ctx.stroke();

    // Soap Beaker
    ctx.fillStyle = 'rgba(219, 234, 254, 0.5)';
    ctx.fillRect(bx + 2, by + 25, bw - 4, bh - 28);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, bw, bh);

    // Soap bubbles floating out
    if (p > 0.3) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
      ctx.lineWidth = 1;

      for (let i = 0; i < 4; i++) {
        const bubbleY = by - 10 - ((f * 0.4 + i * 20) % 50);
        const bubbleX = bx + bw / 2 + Math.sin(f * 0.05 + i) * 15;
        const radius = 6 + i * 1.5;

        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Triggering the Candle Pop
    if (popped) {
      // Draw candle
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + bw / 2 + 20, by - 60, 8, 30);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx + bw / 2 + 24, by - 65, 4, 0, 2 * Math.PI);
      ctx.fill();

      // Dazzling pop explosion starburst
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const popX = bx + bw / 2 + 5;
      const popY = by - 35;
      for (let i = 0; i < 10; i++) {
        const angle = (i * 2 * Math.PI) / 10;
        const len = i % 2 === 0 ? 18 : 8;
        ctx.lineTo(popX + Math.cos(angle) * len, popY + Math.sin(angle) * len);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pop Text
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('POP!', popX - 12, popY - 22);
    }
  };

  // Chapter 2 Activity 2: Carbonates + Acid (Limewater test)
  const drawCarbonateLimewater = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;

    // Reacting Flask (Na2CO3 + HCl)
    const fx = cx - 70;
    const fy = h - 120;
    const fw = 75;
    const fh = 95;

    ctx.fillStyle = 'rgba(239, 246, 255, 0.6)';
    ctx.fillRect(fx + 5, fy + 40, fw - 10, fh - 43);

    // Carbonate powder reaction fizz
    if (p > 0.1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let i = 0; i < 20; i++) {
        const bubbleX = fx + 10 + Math.random() * (fw - 20);
        const bubbleY = fy + 45 + Math.random() * (fh - 50);
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 1.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Flask outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx + fw / 2 - 10, fy);
    ctx.lineTo(fx + fw / 2 - 10, fy + 20);
    ctx.lineTo(fx, fy + fh);
    ctx.lineTo(fx + fw, fy + fh);
    ctx.lineTo(fx + fw / 2 + 10, fy + 20);
    ctx.lineTo(fx + fw / 2 + 10, fy);
    ctx.closePath();
    ctx.stroke();

    // Delivery tube to limewater tube
    const lx = cx + 45;
    const ly = h - 110;
    const lw = 35;
    const lh = 85;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx + fw / 2, fy + 10);
    ctx.lineTo(fx + fw / 2, fy - 15);
    ctx.lineTo(lx + lw / 2, fy - 15);
    ctx.lineTo(lx + lw / 2, ly + lh - 15);
    ctx.stroke();

    // Limewater boiling tube (opaque white CaCO3 suspension if carbon dioxide bubbles through)
    let limeColor = 'rgba(224, 242, 254, 0.45)'; // initially clear
    if (p > 0.3) {
      const alpha = Math.min(0.85, (p - 0.3) * 1.5);
      limeColor = `rgba(255, 255, 255, ${alpha})`; // turning milky white
    }

    ctx.fillStyle = limeColor;
    ctx.beginPath();
    ctx.roundRect(lx + 2, ly + 20, lw - 4, lh - 22, [0, 0, 10, 10]);
    ctx.fill();

    // Bubbles escaping delivery tube inside limewater
    if (p > 0.2 && p < 0.95) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      for (let i = 0; i < 8; i++) {
        const bubbleX = lx + lw / 2 + (Math.sin(f * 0.2 + i) * 3);
        const bubbleY = ly + lh - 20 - ((f * 0.7 + i * 10) % 55);
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Limewater tube glass outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, ly + lh - 10);
    ctx.arc(lx + lw / 2, ly + lh - 10, lw / 2, Math.PI, 0, true);
    ctx.lineTo(lx + lw, ly);
    ctx.stroke();
  };

  // Chapter 2 Activity 3: Electrical Conductivity
  const drawConductivity = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, solution: typeof condSolution) => {
    const cx = w / 2;

    // Beaker with solution
    const bx = cx - 60;
    const by = h - 105;
    const bw = 120;
    const bh = 80;

    let liquidColor = 'rgba(224, 242, 254, 0.5)'; // default clear
    if (solution === 'HCl') liquidColor = 'rgba(219, 234, 254, 0.55)';
    else if (solution === 'NaOH') liquidColor = 'rgba(236, 253, 245, 0.55)';

    ctx.fillStyle = liquidColor;
    ctx.fillRect(bx + 3, by + 20, bw - 6, bh - 23);

    // Carbon / graphite rods
    ctx.fillStyle = '#334155'; // Dark grey rods
    ctx.fillRect(cx - 25, by - 20, 8, 70);
    ctx.fillRect(cx + 17, by - 20, 8, 70);

    // Beaker glass outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);

    // Circuit wires, battery, and bulb
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Left wire
    ctx.moveTo(cx - 21, by - 20);
    ctx.lineTo(cx - 21, by - 60);
    ctx.lineTo(cx - 50, by - 60); // battery connection

    // Right wire
    ctx.moveTo(cx + 21, by - 20);
    ctx.lineTo(cx + 21, by - 60);
    ctx.lineTo(cx + 30, by - 60); // bulb connection
    ctx.stroke();

    // Draw battery box
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - 85, by - 70, 30, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('9V', cx - 77, by - 58);

    // Draw Bulb
    const bulbX = cx + 50;
    const bulbY = by - 60;

    const conducts = solution === 'HCl' || solution === 'NaOH';

    if (p > 0.2 && conducts) {
      // Glow radial gradient
      const glowGrad = ctx.createRadialGradient(bulbX, bulbY - 10, 2, bulbX, bulbY - 10, 22);
      glowGrad.addColorStop(0, '#ffffff');
      glowGrad.addColorStop(0.3, '#fef08a');
      glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY - 10, 22, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Glass bulb outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY - 10, 8, 0, 2 * Math.PI);
    ctx.stroke();

    // Metal socket
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bulbX - 4, bulbY - 2, 8, 5);

    // Connect socket to right side of loop
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(bulbX + 4, bulbY);
    ctx.lineTo(cx + 90, bulbY);
    ctx.lineTo(cx + 90, by - 90);
    ctx.lineTo(cx - 70, by - 90);
    ctx.lineTo(cx - 70, by - 70);
    ctx.stroke();
  };

  // Chapter 2 Activity 4: Neutralization
  const drawNeutralization = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;

    // Beaker at bottom with NaOH + phenolphthalein
    const bx = cx - 50;
    const by = h - 90;
    const bw = 100;
    const bh = 65;

    // Pink fading to clear as neutralization occurs (pH drops below 8.2)
    // p goes from 0 to 1, equivalent to adding acid
    const pinkAlpha = Math.max(0, 0.65 - p * 0.9);
    ctx.fillStyle = `rgba(236, 72, 153, ${pinkAlpha})`;
    ctx.fillRect(bx + 3, by + 15, bw - 6, bh - 18);

    // Beaker glass outline
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, bw, bh);

    // Burette standing above beaker
    const burX = cx - 10;
    const burY = by - 120;
    const burW = 20;
    const burH = 100;

    ctx.fillStyle = 'rgba(239, 246, 255, 0.45)'; // clear acid inside burette
    ctx.fillRect(burX + 3, burY + 5 + p * 60, burW - 6, 70 - p * 60);

    // Burette outline
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(burX, burY, burW, burH);

    // Stand rod
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(burX - 25, by + bh);
    ctx.lineTo(burX - 25, burY - 10);
    ctx.stroke();
    // Clamps holding burette
    ctx.strokeRect(burX - 25, burY + 30, 25, 4);

    // Falling drops from burette tip
    if (p > 0.05 && p < 0.95) {
      ctx.fillStyle = 'rgba(59, 130, 246, 0.55)';
      const dropY = burY + burH + 5 + ((f * 1.5) % 20);
      ctx.beginPath();
      ctx.arc(cx, dropY, 2.5, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  // Chapter 3 Activity 1: Corrosion of Nails
  const drawCorrosion = (ctx: CanvasRenderingContext2D, w: number, h: number, days: number) => {
    const cx = w / 2;

    const tubeW = 40;
    const tubeH = 110;
    const tubeY = h - 130;

    const positions = [cx - 85, cx, cx + 85];
    const labels = ['Tube A', 'Tube B', 'Tube C'];

    positions.forEach((tx, idx) => {
      // 1. Draw Liquid / Contents based on tube type
      if (idx === 0) {
        // Tube A: Tap water (submerged halfway)
        ctx.fillStyle = 'rgba(186, 230, 253, 0.5)';
        ctx.fillRect(tx - tubeW / 2 + 2, tubeY + 55, tubeW - 4, tubeH - 57);
      } else if (idx === 1) {
        // Tube B: Boiled water + Oil
        ctx.fillStyle = 'rgba(186, 230, 253, 0.4)'; // water
        ctx.fillRect(tx - tubeW / 2 + 2, tubeY + 55, tubeW - 4, tubeH - 57);
        ctx.fillStyle = 'rgba(234, 179, 8, 0.35)'; // oil layer
        ctx.fillRect(tx - tubeW / 2 + 2, tubeY + 45, tubeW - 4, 10);
      } else if (idx === 2) {
        // Tube C: Dry air + CaCl2 pellets
        ctx.fillStyle = '#f8fafc'; // white CaCl2 balls at bottom
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc(tx - 12 + (i % 4) * 7, tubeY + tubeH - 8, 3, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      // 2. Draw Nail
      ctx.save();
      ctx.translate(tx, tubeY + 50);
      ctx.rotate(Math.PI / 12); // tilted nail

      // Nail head and shank
      // Color rustiness progresses with days only in Tube A (index 0)
      if (idx === 0 && days > 0) {
        // Rust color blending: from grey (#94a3b8) to rust-brown (#9a3412)
        const rustIntensity = days / 5;
        ctx.fillStyle = `rgb(${148 + rustIntensity * (154 - 148)}, ${163 + rustIntensity * (52 - 163)}, ${184 + rustIntensity * (18 - 184)})`;
      } else {
        ctx.fillStyle = '#94a3b8'; // clean steel nail
      }

      ctx.fillRect(-3, -30, 6, 60); // shank
      ctx.fillRect(-8, -34, 16, 4);  // head
      ctx.restore();

      // 3. Tube glass outline
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - tubeW / 2, tubeY);
      ctx.lineTo(tx - tubeW / 2, tubeY + tubeH - 10);
      ctx.arc(tx, tubeY + tubeH - 10, tubeW / 2, Math.PI, 0, true);
      ctx.lineTo(tx + tubeW / 2, tubeY);
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(labels[idx], tx - 14, tubeY + tubeH + 15);
    });
  };

  // Chapter 4 Activity 1: Combustion of Carbon Compounds
  const drawCombustion = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number, fuel: 'ethanol' | 'naphthalene') => {
    const cx = w / 2;

    // Spatula holding fuel
    const sx = cx - 80;
    const sy = h - 60;

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx - 50, sy);
    ctx.lineTo(sx + 30, sy - 15);
    ctx.stroke();

    // Spatula spoon tip
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(sx + 30, sy - 15, 12, 5, 0.1, 0, 2 * Math.PI);
    ctx.fill();

    // Solid/liquid fuel on spatula
    ctx.fillStyle = fuel === 'ethanol' ? 'rgba(219, 234, 254, 0.7)' : '#ffffff'; // clear ethanol liquid vs white naphthalene balls
    ctx.beginPath();
    ctx.arc(sx + 30, sy - 16, 4, 0, 2 * Math.PI);
    ctx.fill();

    if (p > 0.15) {
      // Dynamic Flame
      const flameH = 45 + Math.sin(f * 0.4) * 8;
      const fx = sx + 30;
      const fy = sy - 16;

      if (fuel === 'ethanol') {
        // Clean blue flame
        const grad = ctx.createLinearGradient(fx, fy, fx, fy - flameH);
        grad.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
        grad.addColorStop(0.6, 'rgba(147, 197, 253, 0.5)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
      } else {
        // Smoky yellow flame
        const grad = ctx.createLinearGradient(fx, fy, fx, fy - flameH);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.8)'); // red bottom
        grad.addColorStop(0.4, 'rgba(245, 158, 11, 0.85)'); // orange-yellow
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;

        // Draw rising black soot/smoke particles
        ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
        for (let i = 0; i < 4; i++) {
          const sootY = fy - 25 - ((f * 0.7 + i * 15) % 40);
          const sootX = fx + Math.sin(f * 0.1 + i) * 6;
          ctx.beginPath();
          ctx.arc(sootX, sootY, 2.5, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      ctx.beginPath();
      ctx.moveTo(fx - 8, fy);
      ctx.quadraticCurveTo(fx - 12, fy - flameH / 2, fx, fy - flameH);
      ctx.quadraticCurveTo(fx + 12, fy - flameH / 2, fx + 8, fy);
      ctx.closePath();
      ctx.fill();
    }
  };

  // Chapter 4 Activity 2: Esterification
  const drawEsterification = (ctx: CanvasRenderingContext2D, w: number, h: number, p: number, f: number) => {
    const cx = w / 2;

    // Draw Bunsen burner and water bath beaker
    drawBurner(ctx, cx - 40, h - 35, p > 0.1);

    // Beaker (Water bath)
    const bx = cx - 40;
    const by = h - 100;
    const bw = 80;
    const bh = 65;

    ctx.fillStyle = 'rgba(224, 242, 254, 0.45)'; // water bath liquid
    ctx.fillRect(bx + 3, by + 15, bw - 6, bh - 18);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, bw, bh);

    // Water bath bubbles (if boiling)
    if (p > 0.3) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let i = 0; i < 6; i++) {
        const bubbleX = bx + 10 + (Math.sin(f * 0.1 + i) * 25 + 30);
        const bubbleY = by + bh - 10 - ((f * 0.4 + i * 12) % 40);
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 1.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Boiling Tube suspended inside water bath beaker
    const tx = cx - 15;
    const ty = by - 25;
    const tw = 25;
    const th = 75;

    ctx.fillStyle = 'rgba(236, 72, 153, 0.25)'; // reaction mixture inside boiling tube
    ctx.fillRect(tx + 2, ty + 25, tw - 4, th - 27);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx, ty + th - 8);
    ctx.arc(tx + tw / 2, ty + th - 8, tw / 2, Math.PI, 0, true);
    ctx.lineTo(tx + tw, ty);
    ctx.stroke();

    // Sweet Fruity Smell indicator rays
    if (p > 0.5) {
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.45)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const rayX = tx + tw / 2 + Math.sin(f * 0.04 + i) * 12;
        const rayY = ty - 8 - i * 10;
        ctx.beginPath();
        ctx.arc(rayX, rayY, 2, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  };

  // Helper: Draw standard Bunsen Burner
  const drawBurner = (ctx: CanvasRenderingContext2D, bx: number, by: number, lit: boolean) => {
    // Base
    ctx.fillStyle = '#475569';
    ctx.fillRect(bx - 15, by, 30, 10);
    // Stem
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(bx - 4, by - 25, 8, 25);

    if (lit) {
      // Burner flame
      ctx.fillStyle = 'rgba(59, 130, 246, 0.75)'; // blue flame
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 25);
      ctx.quadraticCurveTo(bx - 10, by - 45, bx, by - 55);
      ctx.quadraticCurveTo(bx + 10, by - 45, bx + 6, by - 25);
      ctx.closePath();
      ctx.fill();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[580px] overflow-hidden">
      {/* Simulation Screen */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="border-0 shadow-lg">
          <Card.Header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 py-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">AP / CBSE Class 10 Chemistry Lab</h2>
              <p className="text-gray-500 text-xs">Observe chemical transformations, gas tests, and corrosion in real-time.</p>
            </div>
            {/* Chapter Selection tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl border text-[10px]">
              {(['ch1', 'ch2', 'ch3', 'ch4'] as const).map((ch) => (
                <button
                  key={ch}
                  onClick={() => {
                    setChapter(ch);
                    if (ch === 'ch1') setActivity('burning_mg');
                    else if (ch === 'ch2') setActivity('acid_metal_pop');
                    else if (ch === 'ch3') setActivity('corrosion_nails');
                    else if (ch === 'ch4') setActivity('combustion_carbon');
                  }}
                  className={`px-2 py-1 rounded font-bold uppercase transition-all ${
                    chapter === ch ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {ch === 'ch1' ? 'Ch 1' : ch === 'ch2' ? 'Ch 2' : ch === 'ch3' ? 'Ch 3' : 'Ch 4'}
                </button>
              ))}
            </div>
          </Card.Header>
          <Card.Body className="bg-gray-50 flex flex-col items-center justify-center py-4 px-4">
            <canvas
              ref={canvasRef}
              width={320}
              height={200}
              className="bg-white border rounded-2xl shadow-inner w-full max-w-[420px]"
            />
            {/* Observation Alert */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-2.5 text-center text-xs font-bold text-blue-900 w-full max-w-[420px] mt-4">
              {stateText}
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Control Panel Shelf */}
      <div className="space-y-4">
        <Card className="border-0 shadow-lg text-xs">
          <Card.Header className="py-2">
            <h3 className="text-xs font-bold text-gray-900">Select Activity</h3>
          </Card.Header>
          <Card.Body className="space-y-3 py-2">
            
            {/* Activity List dropdown / grid */}
            <div>
              <label className="font-semibold text-gray-700 block mb-1">Choose Lab Experiment:</label>
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value as Activity)}
                className="w-full bg-white border border-gray-300 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                {chapter === 'ch1' && (
                  <>
                    <option value="burning_mg">Activity 1: Burning Magnesium Ribbon</option>
                    <option value="heating_lead_nitrate">Activity 3: Heating Lead Nitrate</option>
                    <option value="precipitate_lead_iodide">Activity 4: Precipitation of Lead Iodide</option>
                  </>
                )}
                {chapter === 'ch2' && (
                  <>
                    <option value="acid_metal_pop">Activity 2: Acids reacting with Metals (Pop Test)</option>
                    <option value="carbonate_limewater">Activity 3: Carbonates + Acids (CO₂ Limewater)</option>
                    <option value="conductivity">Activity 4: Electrical Conductivity</option>
                    <option value="neutralization">Activity 5: Neutralization (NaOH + HCl)</option>
                  </>
                )}
                {chapter === 'ch3' && (
                  <option value="corrosion_nails">Activity 1: Conditions for Nail Rusting</option>
                )}
                {chapter === 'ch4' && (
                  <>
                    <option value="combustion_carbon">Activity 1: Combustion of Fuels</option>
                    <option value="esterification">Activity 2: Esterification Reaction</option>
                  </>
                )}
              </select>
            </div>

            {/* Custom Interactive controls based on selected activity */}
            {activity === 'conductivity' && (
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Select Liquid Electrolyte:</label>
                <div className="grid grid-cols-2 gap-1 text-[10px]">
                  {(['HCl', 'NaOH', 'Glucose', 'Alcohol'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setCondSolution(s)}
                      className={`py-1 rounded border transition-all ${
                        condSolution === s ? 'bg-purple-100 border-purple-500 text-purple-700 font-bold' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {s === 'HCl' ? 'HCl Acid' : s === 'NaOH' ? 'NaOH Base' : s === 'Glucose' ? 'Glucose' : 'Ethanol Alcohol'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activity === 'corrosion_nails' && (
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Time Controls:</label>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((d) => (
                    <button
                      key={d}
                      onClick={() => setCorrosionDays(d)}
                      className={`w-7 h-7 rounded border transition-all font-bold ${
                        corrosionDays === d ? 'bg-orange-500 text-white border-orange-500' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activity === 'combustion_carbon' && (
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Select Compound Fuel:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setCombustionFuel('ethanol')}
                    className={`py-1 rounded border transition-all ${
                      combustionFuel === 'ethanol' ? 'bg-blue-100 border-blue-500 text-blue-700 font-bold' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    Ethanol (Saturated)
                  </button>
                  <button
                    onClick={() => setCombustionFuel('naphthalene')}
                    className={`py-1 rounded border transition-all ${
                      combustionFuel === 'naphthalene' ? 'bg-yellow-100 border-yellow-500 text-yellow-700 font-bold' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    Naphthalene (Unsat)
                  </button>
                </div>
              </div>
            )}

            {/* Start Button */}
            {activity !== 'corrosion_nails' && (
              <div className="flex gap-2 pt-1">
                <Button variant="primary" onClick={handleStart} disabled={isPlaying} size="sm" className="w-full">
                  ⚡ Start Reaction
                </Button>
                {activity === 'acid_metal_pop' && progress >= 0.9 && (
                  <Button variant="secondary" onClick={() => setPopActive(true)} size="sm" className="bg-orange-500 hover:bg-orange-600 text-white">
                    🔥 Trigger Pop Test
                  </Button>
                )}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Chemical Equation Reference Card */}
        <Card className="bg-slate-900 text-white border-0 shadow-lg text-[10px]">
          <Card.Body className="space-y-2 py-3">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Chemical Reference & Equation</span>
            <div className="bg-slate-800 p-2.5 rounded font-mono font-bold text-center leading-normal text-blue-400">
              {activity === 'burning_mg' && '2Mg (s) + O₂ (g) → 2MgO (s)'}
              {activity === 'heating_lead_nitrate' && '2Pb(NO₃)₂ (s) → 2PbO (s) + 4NO₂ (g)↑ + O₂ (g)'}
              {activity === 'precipitate_lead_iodide' && 'Pb(NO₃)₂ (aq) + 2KI (aq) → PbI₂ (s)↓ + 2KNO₃ (aq)'}
              {activity === 'acid_metal_pop' && 'Zn (s) + 2HCl (aq) → ZnCl₂ (aq) + H₂ (g)↑'}
              {activity === 'carbonate_limewater' && 'Na₂CO₃ (s) + 2HCl (aq) → 2NaCl + H₂O + CO₂↑\nCa(OH)₂ (aq) + CO₂ → CaCO₃↓ (Milky) + H₂O'}
              {activity === 'conductivity' && (condSolution === 'HCl' || condSolution === 'NaOH' ? 'Electrolyte (conducts current via free ions)' : 'Non-electrolyte (does not form free ions)')}
              {activity === 'neutralization' && 'HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l)'}
              {activity === 'corrosion_nails' && '4Fe (s) + 3O₂ (g) + 2xH₂O (l) → 2Fe₂O₃·xH₂O (Rust)'}
              {activity === 'combustion_carbon' && (combustionFuel === 'ethanol' ? 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O + Heat' : 'C₁₀H₈ + 12O₂ → 10CO₂ + 4H₂O (Unsaturated soot)')}
              {activity === 'esterification' && 'CH₃COOH (Ethanoic Acid) + C₂H₅OH (Ethanol) ⇌ CH₃COOC₂H₅ (Ester) + H₂O'}
            </div>
            <p className="text-slate-400 leading-relaxed">
              {activity === 'burning_mg' && 'Magnesium reacts with atmospheric oxygen when ignited to form basic magnesium oxide.'}
              {activity === 'heating_lead_nitrate' && 'Thermal decomposition of lead nitrate yields nitrogen dioxide (brown choking gas) and lead oxide.'}
              {activity === 'precipitate_lead_iodide' && 'A double displacement reaction producing a bright yellow lead iodide precipitate.'}
              {activity === 'acid_metal_pop' && 'Metals displace hydrogen from acids. Hydrogen gas is highly inflammable and explodes with a characteristic pop.'}
              {activity === 'carbonate_limewater' && 'CO₂ gas reacts with calcium hydroxide (limewater) to form insoluble calcium carbonate, causing milkiness.'}
              {activity === 'conductivity' && 'Free ions are required to carry electric charge through a solution.'}
              {activity === 'neutralization' && 'Acids and bases neutralize each other at equivalence point, returning the indicator back to colorless.'}
              {activity === 'corrosion_nails' && 'Corrosion requires the simultaneous presence of both oxygen and moisture.'}
              {activity === 'combustion_carbon' && 'Saturated compounds burn cleanly. Unsaturated compounds burn with a smoky soot flame due to higher carbon content.'}
              {activity === 'esterification' && 'Carboxylic acids react with alcohols in the presence of an acid catalyst to yield sweet-smelling esters.'}
            </p>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}
