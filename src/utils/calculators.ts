export type AreaUnit = 'vigha' | 'acre' | 'hectare';
export type CropPreset = 'groundnut' | 'cotton' | 'sesame' | 'wheat' | 'custom';
export type SoilType = 'black_cotton' | 'medium_loam' | 'sandy_loam';
export type IrrigationMethod = 'drip' | 'sprinkler' | 'flood_furrow';

// Standard Saurashtra (16-guntha) Vigha = 0.161874 hectares = 0.40 acres = 1618.74 sq meters
export const AREA_TO_ACRES: Record<AreaUnit, number> = {
  vigha: 0.4,
  acre: 1,
  hectare: 2.47105,
};

export const AREA_TO_SQ_METERS: Record<AreaUnit, number> = {
  vigha: 1618.74,
  acre: 4046.86,
  hectare: 10000,
};

export const DEFAULT_SEED_RATES_KG_PER_ACRE: Record<Exclude<CropPreset, 'custom'>, number> = {
  groundnut: 45,
  cotton: 1.8,
  sesame: 1.5,
  wheat: 48,
};

export const DEFAULT_NPK_KG_PER_ACRE: Record<Exclude<CropPreset, 'custom'>, { n: number; p: number; k: number }> = {
  groundnut: { n: 10, p: 20, k: 0 },
  cotton: { n: 65, p: 25, k: 25 },
  sesame: { n: 20, p: 10, k: 0 },
  wheat: { n: 48, p: 24, k: 16 },
};

export const IRRIGATION_EFFICIENCY: Record<IrrigationMethod, number> = {
  drip: 0.9,
  sprinkler: 0.75,
  flood_furrow: 0.55,
};

export const SOIL_RUNOFF_FACTOR: Record<SoilType, number> = {
  black_cotton: 0.35,
  medium_loam: 0.25,
  sandy_loam: 0.15,
};

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function convertToAcres(area: number, unit: AreaUnit): number {
  return sanitizeNonNegative(area) * AREA_TO_ACRES[unit];
}

export function convertToSqMeters(area: number, unit: AreaUnit): number {
  return sanitizeNonNegative(area) * AREA_TO_SQ_METERS[unit];
}

export interface SeedCalculationInput {
  area: number;
  unit: AreaUnit;
  seedRateKgPerAcre: number;
  germinationPercent: number;
}

export interface SeedCalculationResult {
  acres: number;
  baseSeedKg: number;
  adjustedSeedKg: number;
  packets20Kg: number;
}

export function calculateSeedRequirement(input: SeedCalculationInput): SeedCalculationResult {
  const acres = convertToAcres(input.area, input.unit);
  const rate = sanitizeNonNegative(input.seedRateKgPerAcre);
  const germ = Math.min(100, Math.max(40, Number.isFinite(input.germinationPercent) ? input.germinationPercent : 85));

  const baseSeedKg = acres * rate;
  // Standard agronomic adjustment relative to 85% baseline germination
  const adjustedSeedKg = baseSeedKg * (85 / germ);
  const packets20Kg = Math.ceil(adjustedSeedKg / 20);

  return {
    acres: Number(acres.toFixed(2)),
    baseSeedKg: Number(baseSeedKg.toFixed(2)),
    adjustedSeedKg: Number(adjustedSeedKg.toFixed(2)),
    packets20Kg,
  };
}

export interface FertilizerCalculationInput {
  area: number;
  unit: AreaUnit;
  targetNPerAcre: number;
  targetPPerAcre: number;
  targetKPerAcre: number;
}

export interface FertilizerCalculationResult {
  acres: number;
  dapKg: number;
  ureaKg: number;
  mopKg: number;
  dapBags50Kg: number;
  ureaBags45Kg: number;
  mopBags50Kg: number;
}

export function calculateFertilizerRequirement(
  input: FertilizerCalculationInput
): FertilizerCalculationResult {
  const acres = convertToAcres(input.area, input.unit);
  const totalN = acres * sanitizeNonNegative(input.targetNPerAcre);
  const totalP = acres * sanitizeNonNegative(input.targetPPerAcre);
  const totalK = acres * sanitizeNonNegative(input.targetKPerAcre);

  // DAP has 46% P2O5 and 18% N; satisfy P first, then subtract DAP-supplied N from Urea (46% N)
  const dapKg = totalP / 0.46;
  const nFromDap = dapKg * 0.18;
  const remainingN = Math.max(0, totalN - nFromDap);
  const ureaKg = remainingN / 0.46;
  // MOP has 60% K2O
  const mopKg = totalK / 0.6;

  return {
    acres: Number(acres.toFixed(2)),
    dapKg: Number(dapKg.toFixed(1)),
    ureaKg: Number(ureaKg.toFixed(1)),
    mopKg: Number(mopKg.toFixed(1)),
    dapBags50Kg: Number((dapKg / 50).toFixed(2)),
    ureaBags45Kg: Number((ureaKg / 45).toFixed(2)),
    mopBags50Kg: Number((mopKg / 50).toFixed(2)),
  };
}

export interface ExpenseCalculationInput {
  area: number;
  seedCost: number;
  fertilizerCost: number;
  irrigationCost: number;
  laborCost: number;
  pesticideCost: number;
  machineryCost: number;
  expectedPricePerMan20Kg: number;
}

export interface ExpenseCalculationResult {
  totalExpenseInr: number;
  costPerUnitAreaInr: number;
  breakEvenMan20Kg: number;
}

export function calculateFarmingExpense(input: ExpenseCalculationInput): ExpenseCalculationResult {
  const area = sanitizeNonNegative(input.area);
  const totalExpenseInr =
    sanitizeNonNegative(input.seedCost) +
    sanitizeNonNegative(input.fertilizerCost) +
    sanitizeNonNegative(input.irrigationCost) +
    sanitizeNonNegative(input.laborCost) +
    sanitizeNonNegative(input.pesticideCost) +
    sanitizeNonNegative(input.machineryCost);

  const costPerUnitAreaInr = area > 0 ? totalExpenseInr / area : 0;
  const price = sanitizeNonNegative(input.expectedPricePerMan20Kg);
  const breakEvenMan20Kg = price > 0 ? totalExpenseInr / price : 0;

  return {
    totalExpenseInr: Number(totalExpenseInr.toFixed(0)),
    costPerUnitAreaInr: Number(costPerUnitAreaInr.toFixed(0)),
    breakEvenMan20Kg: Number(breakEvenMan20Kg.toFixed(1)),
  };
}

export interface IrrigationCalculationInput {
  area: number;
  unit: AreaUnit;
  waterDepthMm: number;
  method: IrrigationMethod;
  pumpFlowLitersPerMin: number;
}

export interface IrrigationCalculationResult {
  sqMeters: number;
  netWaterLiters: number;
  grossWaterLiters: number;
  pumpHours: number;
  efficiencyPercent: number;
}

export function calculateIrrigationNeed(input: IrrigationCalculationInput): IrrigationCalculationResult {
  const sqMeters = convertToSqMeters(input.area, input.unit);
  const depthMm = sanitizeNonNegative(input.waterDepthMm);
  const efficiency = IRRIGATION_EFFICIENCY[input.method];
  const flowLpm = sanitizeNonNegative(input.pumpFlowLitersPerMin);

  // 1 mm depth over 1 sq. meter = 1 liter
  const netWaterLiters = sqMeters * depthMm;
  const grossWaterLiters = netWaterLiters / efficiency;
  const pumpHours = flowLpm > 0 ? grossWaterLiters / (flowLpm * 60) : 0;

  return {
    sqMeters: Number(sqMeters.toFixed(0)),
    netWaterLiters: Number(netWaterLiters.toFixed(0)),
    grossWaterLiters: Number(grossWaterLiters.toFixed(0)),
    pumpHours: Number(pumpHours.toFixed(1)),
    efficiencyPercent: Math.round(efficiency * 100),
  };
}

export interface ProductionCalculationInput {
  area: number;
  yieldManPerUnitArea: number;
  pricePerMan20Kg: number;
  totalExpenseInr: number;
}

export interface ProductionCalculationResult {
  totalMan20Kg: number;
  totalKg: number;
  totalQuintals: number;
  grossRevenueInr: number;
  netProfitInr: number;
}

export function calculateCropProduction(input: ProductionCalculationInput): ProductionCalculationResult {
  const area = sanitizeNonNegative(input.area);
  const yieldMan = sanitizeNonNegative(input.yieldManPerUnitArea);
  const price = sanitizeNonNegative(input.pricePerMan20Kg);
  const expense = sanitizeNonNegative(input.totalExpenseInr);

  const totalMan20Kg = area * yieldMan;
  const totalKg = totalMan20Kg * 20;
  const totalQuintals = totalKg / 100;
  const grossRevenueInr = totalMan20Kg * price;
  const netProfitInr = grossRevenueInr - expense;

  return {
    totalMan20Kg: Number(totalMan20Kg.toFixed(1)),
    totalKg: Number(totalKg.toFixed(0)),
    totalQuintals: Number(totalQuintals.toFixed(2)),
    grossRevenueInr: Number(grossRevenueInr.toFixed(0)),
    netProfitInr: Number(netProfitInr.toFixed(0)),
  };
}

export interface RainfallCalculationInput {
  area: number;
  unit: AreaUnit;
  rainfallMm: number;
  soilType: SoilType;
}

export interface RainfallCalculationResult {
  sqMeters: number;
  totalRainLiters: number;
  totalCubicMeters: number;
  runoffLiters: number;
  infiltratedSoilLiters: number;
  runoffPercent: number;
}

export function calculateRainfallHarvest(input: RainfallCalculationInput): RainfallCalculationResult {
  const sqMeters = convertToSqMeters(input.area, input.unit);
  const rainMm = sanitizeNonNegative(input.rainfallMm);
  const runoffFactor = SOIL_RUNOFF_FACTOR[input.soilType];

  const totalRainLiters = sqMeters * rainMm;
  const totalCubicMeters = totalRainLiters / 1000;
  const runoffLiters = totalRainLiters * runoffFactor;
  const infiltratedSoilLiters = totalRainLiters - runoffLiters;

  return {
    sqMeters: Number(sqMeters.toFixed(0)),
    totalRainLiters: Number(totalRainLiters.toFixed(0)),
    totalCubicMeters: Number(totalCubicMeters.toFixed(1)),
    runoffLiters: Number(runoffLiters.toFixed(0)),
    infiltratedSoilLiters: Number(infiltratedSoilLiters.toFixed(0)),
    runoffPercent: Math.round(runoffFactor * 100),
  };
}
