export function calculatePH(hydrogenIonConcentration: number): number {
  if (hydrogenIonConcentration <= 0) return 14;
  return -Math.log10(hydrogenIonConcentration);
}

export function calculateHydrogenIonConcentration(pH: number): number {
  return Math.pow(10, -pH);
}

export function calculatepOH(pH: number): number {
  return 14 - pH;
}

export function classifyAcidBase(
  pH: number
): 'strong_acid' | 'weak_acid' | 'neutral' | 'weak_base' | 'strong_base' {
  if (pH < 3) return 'strong_acid';
  if (pH < 6) return 'weak_acid';
  if (pH === 7) return 'neutral';
  if (pH < 11) return 'weak_base';
  return 'strong_base';
}

export function calculateNeutralizationPoint(
  acid_concentration: number,
  acid_volume: number,
  base_concentration: number
): number {
  return (acid_concentration * acid_volume) / base_concentration;
}

export function calculateMolarity(moles: number, volumeLiters: number): number {
  if (volumeLiters === 0) return 0;
  return moles / volumeLiters;
}

export function calculateMoles(molarity: number, volumeLiters: number): number {
  return molarity * volumeLiters;
}

export type ReactionType = 'combination' | 'decomposition' | 'displacement' | 'double_displacement';

export interface ReactionInfo {
  type: ReactionType;
  reactants: string[];
  products: string[];
  description: string;
  energyChange: 'exothermic' | 'endothermic';
}

const REACTIONS: Record<string, ReactionInfo> = {
  magnesium_oxygen: {
    type: 'combination',
    reactants: ['2Mg', 'O₂'],
    products: ['2MgO'],
    description: 'Magnesium burns in oxygen',
    energyChange: 'exothermic',
  },
};

export function getReactionInfo(reactionId: string): ReactionInfo | null {
  return REACTIONS[reactionId] || null;
}

export const METAL_REACTIVITY_SERIES = [
  { metal: 'K', label: 'Potassium', reactivity: 100 },
  { metal: 'Na', label: 'Sodium', reactivity: 90 },
  { metal: 'Ca', label: 'Calcium', reactivity: 80 },
  { metal: 'Mg', label: 'Magnesium', reactivity: 70 },
  { metal: 'Al', label: 'Aluminum', reactivity: 60 },
  { metal: 'Zn', label: 'Zinc', reactivity: 50 },
  { metal: 'Fe', label: 'Iron', reactivity: 40 },
  { metal: 'Ni', label: 'Nickel', reactivity: 30 },
  { metal: 'Sn', label: 'Tin', reactivity: 20 },
  { metal: 'Cu', label: 'Copper', reactivity: 10 },
];

export function getMetalReactivity(metal: string): number {
  const entry = METAL_REACTIVITY_SERIES.find((m) => m.metal === metal);
  return entry ? entry.reactivity : 0;
}

export function canMetalReactWith(
  metal: string,
  acid: 'HCl' | 'H2SO4'
): boolean {
  const reactivity = getMetalReactivity(metal);
  return reactivity > 10;
}

export function calculateTitrationConcentration(
  knownMolarity: number,
  knownVolume: number,
  unknownVolume: number
): number {
  return (knownMolarity * knownVolume) / unknownVolume;
}

export function isTitrationEndpoint(pH: number, indicator: string): boolean {
  if (indicator === 'phenolphthalein') return pH > 8 && pH < 10;
  if (indicator === 'methyl-orange') return pH > 3 && pH < 4.4;
  if (indicator === 'universal') return Math.abs(pH - 7) < 0.5;
  return false;
}
