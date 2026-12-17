import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSeedRequirement,
  calculateFertilizerRequirement,
  calculateFarmingExpense,
  calculateIrrigationNeed,
  calculateCropProduction,
  calculateRainfallHarvest,
} from './calculators';

test('seed calculator handles Saurashtra vigha conversion and germination adjustment', () => {
  const res = calculateSeedRequirement({
    area: 5,
    unit: 'vigha', // 5 * 0.4 = 2 acres
    seedRateKgPerAcre: 45,
    germinationPercent: 85,
  });
  assert.equal(res.acres, 2);
  assert.equal(res.baseSeedKg, 90);
  assert.equal(res.adjustedSeedKg, 90);
  assert.equal(res.packets20Kg, 5);
});

test('seed calculator increases seed requirement when germination is lower than 85%', () => {
  const res = calculateSeedRequirement({
    area: 1,
    unit: 'acre',
    seedRateKgPerAcre: 40,
    germinationPercent: 68,
  });
  assert.equal(res.adjustedSeedKg, 50);
});

test('fertilizer calculator credits nitrogen from DAP before calculating Urea', () => {
  const res = calculateFertilizerRequirement({
    area: 1,
    unit: 'acre',
    targetNPerAcre: 48,
    targetPPerAcre: 24,
    targetKPerAcre: 16,
  });
  // DAP = 24 / 0.46 = 52.17 kg -> N from DAP = 9.39 kg -> remaining N = 38.61 kg -> Urea = 83.93 kg
  assert.equal(res.dapKg, 52.2);
  assert.equal(res.ureaKg, 83.9);
  assert.equal(res.mopKg, 26.7);
});

test('farming expense calculator computes totals and break-even yield', () => {
  const res = calculateFarmingExpense({
    area: 5,
    seedCost: 6000,
    fertilizerCost: 4500,
    irrigationCost: 2000,
    laborCost: 8000,
    pesticideCost: 2500,
    machineryCost: 3000,
    expectedPricePerMan20Kg: 1300,
  });
  assert.equal(res.totalExpenseInr, 26000);
  assert.equal(res.costPerUnitAreaInr, 5200);
  assert.equal(res.breakEvenMan20Kg, 20);
});

test('irrigation calculator converts depth and pump flow into hours', () => {
  const res = calculateIrrigationNeed({
    area: 1,
    unit: 'hectare', // 10,000 sq m
    waterDepthMm: 45, // 450,000 net liters
    method: 'drip', // 90% -> 500,000 gross liters
    pumpFlowLitersPerMin: 250, // 15,000 L/hr -> 33.3 hr
  });
  assert.equal(res.netWaterLiters, 450000);
  assert.equal(res.grossWaterLiters, 500000);
  assert.equal(res.pumpHours, 33.3);
});

test('crop production calculator handles Saurashtra Man (20kg) and net profit', () => {
  const res = calculateCropProduction({
    area: 4,
    yieldManPerUnitArea: 25,
    pricePerMan20Kg: 1200,
    totalExpenseInr: 30000,
  });
  assert.equal(res.totalMan20Kg, 100);
  assert.equal(res.totalKg, 2000);
  assert.equal(res.totalQuintals, 20);
  assert.equal(res.grossRevenueInr, 120000);
  assert.equal(res.netProfitInr, 90000);
});

test('rainfall calculator splits total rainwater into runoff and infiltrated soil moisture', () => {
  const res = calculateRainfallHarvest({
    area: 1,
    unit: 'hectare',
    rainfallMm: 50,
    soilType: 'black_cotton', // 35% runoff
  });
  assert.equal(res.totalRainLiters, 500000);
  assert.equal(res.totalCubicMeters, 500);
  assert.equal(res.runoffLiters, 175000);
  assert.equal(res.infiltratedSoilLiters, 325000);
});

test('calculators sanitize negative numbers safely', () => {
  const res = calculateSeedRequirement({
    area: -3,
    unit: 'acre',
    seedRateKgPerAcre: 45,
    germinationPercent: 85,
  });
  assert.equal(res.adjustedSeedKg, 0);
});
