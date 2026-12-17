import { useMemo, useState } from 'react';
import { CalculatorId, Language } from '../types/agriculture';
import { CALCULATOR_LABELS, UI_TEXT } from '../i18n/translations';
import {
  AreaUnit,
  calculateCropProduction,
  calculateFarmingExpense,
  calculateFertilizerRequirement,
  calculateIrrigationNeed,
  calculateRainfallHarvest,
  calculateSeedRequirement,
  CropPreset,
  DEFAULT_NPK_KG_PER_ACRE,
  DEFAULT_SEED_RATES_KG_PER_ACRE,
  IrrigationMethod,
  SoilType,
} from '../utils/calculators';

interface FarmingCalculatorsProps {
  language: Language;
  searchQuery?: string;
}

const CALCULATOR_IDS: CalculatorId[] = [
  'seed',
  'fertilizer',
  'expense',
  'irrigation',
  'production',
  'rainfall',
];

export function FarmingCalculators({ language }: FarmingCalculatorsProps) {
  const t = UI_TEXT[language];
  const labels = CALCULATOR_LABELS[language];

  const [activeCalc, setActiveCalc] = useState<CalculatorId>('seed');

  // 1. Seed calculator state
  const [seedArea, setSeedArea] = useState<string>('5');
  const [seedUnit, setSeedUnit] = useState<AreaUnit>('vigha');
  const [seedCrop, setSeedCrop] = useState<CropPreset>('groundnut');
  const [customSeedRate, setCustomSeedRate] = useState<string>('45');
  const [germination, setGermination] = useState<string>('85');

  // 2. Fertilizer calculator state
  const [fertArea, setFertArea] = useState<string>('5');
  const [fertUnit, setFertUnit] = useState<AreaUnit>('vigha');
  const [fertCrop, setFertCrop] = useState<CropPreset>('cotton');
  const [targetN, setTargetN] = useState<string>('65');
  const [targetP, setTargetP] = useState<string>('25');
  const [targetK, setTargetK] = useState<string>('25');

  // 3. Expense calculator state
  const [expArea, setExpArea] = useState<string>('5');
  const [seedCost, setSeedCost] = useState<string>('7500');
  const [fertCost, setFertCost] = useState<string>('5500');
  const [irrigCost, setIrrigCost] = useState<string>('2500');
  const [laborCost, setLaborCost] = useState<string>('9000');
  const [pestCost, setPestCost] = useState<string>('3000');
  const [machineryCost, setMachineryCost] = useState<string>('4000');
  const [expPrice, setExpPrice] = useState<string>('1250');

  // 4. Irrigation calculator state
  const [irrigArea, setIrrigArea] = useState<string>('5');
  const [irrigUnit, setIrrigUnit] = useState<AreaUnit>('vigha');
  const [waterDepthMm, setWaterDepthMm] = useState<string>('40');
  const [irrigMethod, setIrrigMethod] = useState<IrrigationMethod>('drip');
  const [pumpFlow, setPumpFlow] = useState<string>('240');

  // 5. Production calculator state
  const [prodArea, setProdArea] = useState<string>('5');
  const [yieldMan, setYieldMan] = useState<string>('22');
  const [prodPrice, setProdPrice] = useState<string>('1250');
  const [prodExpense, setProdExpense] = useState<string>('31500');

  // 6. Rainfall calculator state
  const [rainArea, setRainArea] = useState<string>('5');
  const [rainUnit, setRainUnit] = useState<AreaUnit>('vigha');
  const [rainfallMm, setRainfallMm] = useState<string>('50');
  const [soilType, setSoilType] = useState<SoilType>('black_cotton');

  const handleSeedCropChange = (crop: CropPreset) => {
    setSeedCrop(crop);
    if (crop !== 'custom') {
      setCustomSeedRate(String(DEFAULT_SEED_RATES_KG_PER_ACRE[crop]));
    }
  };

  const handleFertCropChange = (crop: CropPreset) => {
    setFertCrop(crop);
    if (crop !== 'custom') {
      const preset = DEFAULT_NPK_KG_PER_ACRE[crop];
      setTargetN(String(preset.n));
      setTargetP(String(preset.p));
      setTargetK(String(preset.k));
    }
  };

  const seedResult = useMemo(
    () =>
      calculateSeedRequirement({
        area: Number(seedArea) || 0,
        unit: seedUnit,
        seedRateKgPerAcre: Number(customSeedRate) || 0,
        germinationPercent: Number(germination) || 85,
      }),
    [seedArea, seedUnit, customSeedRate, germination]
  );

  const fertResult = useMemo(
    () =>
      calculateFertilizerRequirement({
        area: Number(fertArea) || 0,
        unit: fertUnit,
        targetNPerAcre: Number(targetN) || 0,
        targetPPerAcre: Number(targetP) || 0,
        targetKPerAcre: Number(targetK) || 0,
      }),
    [fertArea, fertUnit, targetN, targetP, targetK]
  );

  const expenseResult = useMemo(
    () =>
      calculateFarmingExpense({
        area: Number(expArea) || 0,
        seedCost: Number(seedCost) || 0,
        fertilizerCost: Number(fertCost) || 0,
        irrigationCost: Number(irrigCost) || 0,
        laborCost: Number(laborCost) || 0,
        pesticideCost: Number(pestCost) || 0,
        machineryCost: Number(machineryCost) || 0,
        expectedPricePerMan20Kg: Number(expPrice) || 0,
      }),
    [expArea, seedCost, fertCost, irrigCost, laborCost, pestCost, machineryCost, expPrice]
  );

  const irrigationResult = useMemo(
    () =>
      calculateIrrigationNeed({
        area: Number(irrigArea) || 0,
        unit: irrigUnit,
        waterDepthMm: Number(waterDepthMm) || 0,
        method: irrigMethod,
        pumpFlowLitersPerMin: Number(pumpFlow) || 0,
      }),
    [irrigArea, irrigUnit, waterDepthMm, irrigMethod, pumpFlow]
  );

  const productionResult = useMemo(
    () =>
      calculateCropProduction({
        area: Number(prodArea) || 0,
        yieldManPerUnitArea: Number(yieldMan) || 0,
        pricePerMan20Kg: Number(prodPrice) || 0,
        totalExpenseInr: Number(prodExpense) || 0,
      }),
    [prodArea, yieldMan, prodPrice, prodExpense]
  );

  const rainfallResult = useMemo(
    () =>
      calculateRainfallHarvest({
        area: Number(rainArea) || 0,
        unit: rainUnit,
        rainfallMm: Number(rainfallMm) || 0,
        soilType,
      }),
    [rainArea, rainUnit, rainfallMm, soilType]
  );

  const unitLabel = (unit: AreaUnit) => {
    if (language === 'gu') {
      return unit === 'vigha' ? 'વીઘા (૧૬ ગુંઠા)' : unit === 'acre' ? 'એકર' : 'હેક્ટર';
    }
    return unit === 'vigha' ? 'Vigha (16 Guntha)' : unit === 'acre' ? 'Acre' : 'Hectare';
  };

  return (
    <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
      {/* Calculator Tabs */}
      <div
        role="tablist"
        aria-label={t.calcSectionTitle}
        className="flex flex-wrap gap-1.5 p-3 bg-[#F2F6F0] border-b border-[#DCE4D8]"
      >
        {CALCULATOR_IDS.map((calcId) => {
          const isActive = activeCalc === calcId;
          return (
            <button
              key={calcId}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCalc(calcId)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                isActive
                  ? 'bg-[#166534] text-white'
                  : 'bg-white text-[#2E4A36] border border-[#DCE4D8] hover:bg-[#FAFBF8]'
              }`}
            >
              {labels[calcId]}
            </button>
          );
        })}
      </div>

      {/* Calculator Panel */}
      <div className="p-5 sm:p-6">
        {activeCalc === 'seed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="seed-area" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'ખેતરનું ક્ષેત્રફળ' : 'Field Area'}
                </label>
                <input
                  id="seed-area"
                  type="number"
                  min="0"
                  step="0.5"
                  value={seedArea}
                  onChange={(e) => setSeedArea(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]"
                />
              </div>

              <div>
                <label htmlFor="seed-unit" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'જમીનનો એકમ' : 'Area Unit'}
                </label>
                <select
                  id="seed-unit"
                  value={seedUnit}
                  onChange={(e) => setSeedUnit(e.target.value as AreaUnit)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  <option value="vigha">{unitLabel('vigha')}</option>
                  <option value="acre">{unitLabel('acre')}</option>
                  <option value="hectare">{unitLabel('hectare')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="seed-crop" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'પાક પસંદ કરો' : 'Select Crop Preset'}
                </label>
                <select
                  id="seed-crop"
                  value={seedCrop}
                  onChange={(e) => handleSeedCropChange(e.target.value as CropPreset)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  <option value="groundnut">{language === 'gu' ? 'મગફળી (૪૫ કિગ્રા/એકર)' : 'Groundnut (45 kg/acre)'}</option>
                  <option value="cotton">{language === 'gu' ? 'કપાસ (૧.૮ કિગ્રા/એકર)' : 'Cotton (1.8 kg/acre)'}</option>
                  <option value="sesame">{language === 'gu' ? 'તલ (૧.૫ કિગ્રા/એકર)' : 'Sesame (1.5 kg/acre)'}</option>
                  <option value="wheat">{language === 'gu' ? 'ઘઉં (૪૮ કિગ્રા/એકર)' : 'Wheat (48 kg/acre)'}</option>
                  <option value="custom">{language === 'gu' ? 'કસ્ટમ દર' : 'Custom Rate'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="seed-rate" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'બિયારણ દર (કિગ્રા / એકર)' : 'Seed Rate (kg / acre)'}
                </label>
                <input
                  id="seed-rate"
                  type="number"
                  min="0"
                  step="0.5"
                  value={customSeedRate}
                  onChange={(e) => {
                    setSeedCrop('custom');
                    setCustomSeedRate(e.target.value);
                  }}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="seed-germ" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'અંકુરણ ક્ષમતા (%)' : 'Germination Percentage (%)'}
                </label>
                <input
                  id="seed-germ"
                  type="number"
                  min="40"
                  max="100"
                  value={germination}
                  onChange={(e) => setGermination(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'અંદાજિત બિયારણ જરૂરિયાત' : 'Estimated Seed Requirement'}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ બિયારણ' : 'Adjusted Seed'}</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-[#166534]" data-testid="seed-result-kg">
                      {seedResult.adjustedSeedKg} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? '૨૦ કિગ્રા થેલી' : '20 kg Bags'}</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
                      {seedResult.packets20Kg}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4B5E51] mt-2 font-mono tabular-nums">
                  {language === 'gu'
                    ? `કુલ એકર: ${seedResult.acres} · મૂળ જથ્થો: ${seedResult.baseSeedKg} કિગ્રા`
                    : `Area in acres: ${seedResult.acres} · Base seed: ${seedResult.baseSeedKg} kg`}
                </p>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  Seed (kg) = Acres × Rate × (85 / Germination%)
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: ૧ સૌરાષ્ટ્ર વીઘો (૧૬ ગુંઠા) = ૦.૪૦ એકર. ૮૫% પ્રમાણભૂત અંકુરણ મુજબ ગોઠવણ.'
                    : 'Assumptions: 1 Saurashtra Vigha (16 Guntha) = 0.40 Acre; baseline 85% germination.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'fertilizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fert-area" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'ખેતરનું ક્ષેત્રફળ' : 'Field Area'}
                </label>
                <input
                  id="fert-area"
                  type="number"
                  min="0"
                  step="0.5"
                  value={fertArea}
                  onChange={(e) => setFertArea(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]"
                />
              </div>

              <div>
                <label htmlFor="fert-unit" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'જમીનનો એકમ' : 'Area Unit'}
                </label>
                <select
                  id="fert-unit"
                  value={fertUnit}
                  onChange={(e) => setFertUnit(e.target.value as AreaUnit)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  <option value="vigha">{unitLabel('vigha')}</option>
                  <option value="acre">{unitLabel('acre')}</option>
                  <option value="hectare">{unitLabel('hectare')}</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="fert-crop" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'પાક NPK ભલામણ (એકર દીઠ)' : 'Crop NPK Preset (per acre)'}
                </label>
                <select
                  id="fert-crop"
                  value={fertCrop}
                  onChange={(e) => handleFertCropChange(e.target.value as CropPreset)}
                  className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  <option value="groundnut">{language === 'gu' ? 'મગફળી (૧૦-૨૦-૦)' : 'Groundnut (10-20-0)'}</option>
                  <option value="cotton">{language === 'gu' ? 'કપાસ (૬૫-૨૫-૨૫)' : 'Cotton (65-25-25)'}</option>
                  <option value="sesame">{language === 'gu' ? 'તલ (૨૦-૧૦-૦)' : 'Sesame (20-10-0)'}</option>
                  <option value="wheat">{language === 'gu' ? 'ઘઉં (૪૮-૨૪-૧૬)' : 'Wheat (48-24-16)'}</option>
                  <option value="custom">{language === 'gu' ? 'કસ્ટમ NPK' : 'Custom NPK'}</option>
                </select>
              </div>

              <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="fert-n" className="block text-xs font-medium text-[#2E4A36] mb-1">N (kg/ac)</label>
                  <input
                    id="fert-n"
                    type="number"
                    min="0"
                    value={targetN}
                    onChange={(e) => {
                      setFertCrop('custom');
                      setTargetN(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="fert-p" className="block text-xs font-medium text-[#2E4A36] mb-1">P₂O₅ (kg/ac)</label>
                  <input
                    id="fert-p"
                    type="number"
                    min="0"
                    value={targetP}
                    onChange={(e) => {
                      setFertCrop('custom');
                      setTargetP(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="fert-k" className="block text-xs font-medium text-[#2E4A36] mb-1">K₂O (kg/ac)</label>
                  <input
                    id="fert-k"
                    type="number"
                    min="0"
                    value={targetK}
                    onChange={(e) => {
                      setFertCrop('custom');
                      setTargetK(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'ખાતરની જરૂરી માત્રા' : 'Calculated Fertilizer Quantities'}
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-xs text-[#4B5E51]">DAP (18-46)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#166534]" data-testid="fert-dap">
                      {fertResult.dapKg} kg
                    </p>
                    <p className="text-[11px] text-[#4B5E51] font-mono tabular-nums">
                      {fertResult.dapBags50Kg} {language === 'gu' ? 'થેલી' : 'bags'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'યુરિયા' : 'Urea (46%)'}</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#132419]" data-testid="fert-urea">
                      {fertResult.ureaKg} kg
                    </p>
                    <p className="text-[11px] text-[#4B5E51] font-mono tabular-nums">
                      {fertResult.ureaBags45Kg} {language === 'gu' ? 'થેલી' : 'bags'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">MOP (60%)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#132419]">
                      {fertResult.mopKg} kg
                    </p>
                    <p className="text-[11px] text-[#4B5E51] font-mono tabular-nums">
                      {fertResult.mopBags50Kg} {language === 'gu' ? 'થેલી' : 'bags'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  DAP = P / 0.46; Urea = (N − 0.18×DAP) / 0.46; MOP = K / 0.60
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: DAP માંથી મળતો ૧૮% નાઇટ્રોજન બાદ કરીને યુરિયાની ગણતરી (યુરિયા થેલી = ૪૫ કિગ્રા).'
                    : 'Assumptions: DAP supplies 46% P₂O₅ + 18% N (credited before Urea); Urea bag = 45 kg, DAP/MOP = 50 kg.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'expense' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="exp-area" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'કુલ ક્ષેત્રફળ (વીઘા / એકર)' : 'Total Area (Vigha or Acre)'}
                </label>
                <input id="exp-area" type="number" min="0" value={expArea} onChange={(e) => setExpArea(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-price" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'અપેક્ષિત ભાવ (₹ / ૨૦ કિગ્રા મણ)' : 'Expected Price (₹ / 20 kg Man)'}
                </label>
                <input id="exp-price" type="number" min="0" value={expPrice} onChange={(e) => setExpPrice(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-seed" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'બિયારણ ખર્ચ (₹)' : 'Seed Cost (₹)'}
                </label>
                <input id="exp-seed" type="number" min="0" value={seedCost} onChange={(e) => setSeedCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-fert" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'ખાતર ખર્ચ (₹)' : 'Fertilizer Cost (₹)'}
                </label>
                <input id="exp-fert" type="number" min="0" value={fertCost} onChange={(e) => setFertCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-irrig" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'સિંચાઈ / વીજળી ખર્ચ (₹)' : 'Irrigation Cost (₹)'}
                </label>
                <input id="exp-irrig" type="number" min="0" value={irrigCost} onChange={(e) => setIrrigCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-labor" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'મજૂરી ખર્ચ (₹)' : 'Labor Cost (₹)'}
                </label>
                <input id="exp-labor" type="number" min="0" value={laborCost} onChange={(e) => setLaborCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-pest" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'દવા / નિંદામણ ખર્ચ (₹)' : 'Pesticide / Weedicide (₹)'}
                </label>
                <input id="exp-pest" type="number" min="0" value={pestCost} onChange={(e) => setPestCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="exp-mach" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'ખેડાણ / થ્રેશર ખર્ચ (₹)' : 'Machinery / Harvesting (₹)'}
                </label>
                <input id="exp-mach" type="number" min="0" value={machineryCost} onChange={(e) => setMachineryCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'ખર્ચ સારાંશ' : 'Expense Summary'}
                </p>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ ખેતી ખર્ચ' : 'Total Farming Expense'}</p>
                    <p className="text-2xl font-bold font-mono tabular-nums text-[#166534]" data-testid="expense-total">
                      ₹{expenseResult.totalExpenseInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'એકમ દીઠ ખર્ચ' : 'Cost / Unit Area'}</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-[#132419]">
                        ₹{expenseResult.costPerUnitAreaInr.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'ખર્ચ બરાબર ઉત્પાદન' : 'Break-even Yield'}</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-[#132419]">
                        {expenseResult.breakEvenMan20Kg} {language === 'gu' ? 'મણ' : 'Man'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  Total = Sum(Inputs); Break-even (Man) = Total / Price per 20kg
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: જમીન ભાડું અથવા મૂડી વ્યાજ સિવાયના પ્રત્યક્ષ ઇનપુટ ખર્ચનો સરવાળો.'
                    : 'Assumptions: Direct input costs summed without imputed land rent or interest.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'irrigation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="irrig-area" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'ખેતરનું ક્ષેત્રફળ' : 'Field Area'}
                </label>
                <input id="irrig-area" type="number" min="0" step="0.5" value={irrigArea} onChange={(e) => setIrrigArea(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="irrig-unit" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'એકમ' : 'Unit'}
                </label>
                <select id="irrig-unit" value={irrigUnit} onChange={(e) => setIrrigUnit(e.target.value as AreaUnit)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg">
                  <option value="vigha">{unitLabel('vigha')}</option>
                  <option value="acre">{unitLabel('acre')}</option>
                  <option value="hectare">{unitLabel('hectare')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="irrig-depth" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'પિયત ઊંડાઈ (મિમી)' : 'Water Depth Needed (mm)'}
                </label>
                <input id="irrig-depth" type="number" min="0" value={waterDepthMm} onChange={(e) => setWaterDepthMm(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="irrig-method" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'સિંચાઈ પદ્ધતિ' : 'Irrigation Method'}
                </label>
                <select id="irrig-method" value={irrigMethod} onChange={(e) => setIrrigMethod(e.target.value as IrrigationMethod)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg">
                  <option value="drip">{language === 'gu' ? 'ટપક સિંચાઈ (૯૦% ક્ષમતા)' : 'Drip Irrigation (90% eff.)'}</option>
                  <option value="sprinkler">{language === 'gu' ? 'ફુવારા પદ્ધતિ (૭૫% ક્ષમતા)' : 'Sprinkler (75% eff.)'}</option>
                  <option value="flood_furrow">{language === 'gu' ? 'પાળિયા / ધોરિયા (૫૫% ક્ષમતા)' : 'Furrow / Flood (55% eff.)'}</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="irrig-pump" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'પંપ / બોરનો પ્રવાહ (લિટર / મિનિટ)' : 'Pump Flow Rate (Liters / min)'}
                </label>
                <input id="irrig-pump" type="number" min="1" value={pumpFlow} onChange={(e) => setPumpFlow(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'પિયત પાણી અને સમય અંદાજ' : 'Water & Pump Time Estimate'}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ જરૂરી પાણી' : 'Gross Water'}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#166534]" data-testid="irrig-gross">
                      {irrigationResult.grossWaterLiters.toLocaleString('en-IN')} L
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'અંદાજિત પંપ કલાક' : 'Pump Run Time'}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#132419]">
                      {irrigationResult.pumpHours} hrs
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4B5E51] mt-2 font-mono tabular-nums">
                  Net: {irrigationResult.netWaterLiters.toLocaleString('en-IN')} L · Eff: {irrigationResult.efficiencyPercent}%
                </p>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  Gross (L) = (Area m² × Depth mm) / Efficiency; Hours = Gross / (LPM × 60)
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: ૧ ચો.મી. માં ૧ મિમી પાણી = ૧ લિટર. ટપક ૯૦%, ફુવારા ૭૫%, ધોરિયા ૫૫% ક્ષમતા.'
                    : 'Assumptions: 1 mm over 1 m² = 1 L; drip 90%, sprinkler 75%, furrow 55% efficiency.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'production' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prod-area" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'વાવેતર ક્ષેત્રફળ (વીઘા / એકર)' : 'Harvested Area (Vigha or Acre)'}
                </label>
                <input id="prod-area" type="number" min="0" step="0.5" value={prodArea} onChange={(e) => setProdArea(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="prod-yield" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'એકમ દીઠ ઉતારો (મણ = ૨૦ કિગ્રા)' : 'Yield per Unit (Man = 20 kg)'}
                </label>
                <input id="prod-yield" type="number" min="0" step="0.5" value={yieldMan} onChange={(e) => setYieldMan(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="prod-price" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'વેચાણ ભાવ (₹ / મણ)' : 'Selling Price (₹ / 20 kg Man)'}
                </label>
                <input id="prod-price" type="number" min="0" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="prod-exp" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'કુલ ખેતી ખર્ચ (₹)' : 'Total Input Expense (₹)'}
                </label>
                <input id="prod-exp" type="number" min="0" value={prodExpense} onChange={(e) => setProdExpense(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'ઉત્પાદન અને અંદાજિત આવક' : 'Yield & Estimated Return'}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ ઉત્પાદન' : 'Total Production'}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#166534]" data-testid="prod-man">
                      {productionResult.totalMan20Kg} {language === 'gu' ? 'મણ' : 'Man'}
                    </p>
                    <p className="text-xs text-[#4B5E51] font-mono tabular-nums">
                      {productionResult.totalQuintals} qtl ({productionResult.totalKg} kg)
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'ચોખ્ખો અંદાજ' : 'Estimated Net'}</p>
                    <p
                      className={`text-xl font-bold font-mono tabular-nums ${
                        productionResult.netProfitInr >= 0 ? 'text-[#166534]' : 'text-[#B91C1C]'
                      }`}
                    >
                      ₹{productionResult.netProfitInr.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#4B5E51] font-mono tabular-nums">
                      {language === 'gu' ? 'કુલ આવક' : 'Gross'}: ₹{productionResult.grossRevenueInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  Total Man = Area × Yield/Unit; Net = (Total Man × Price) − Expense
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: સૌરાષ્ટ્ર માપ મુજબ ૧ મણ = ૨૦ કિગ્રા, ૧ ક્વિન્ટલ = ૧૦૦ કિગ્રા (૫ મણ).'
                    : 'Assumptions: 1 Saurashtra Man = 20 kg; 1 Quintal = 100 kg (5 Man).'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'rainfall' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rain-area" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'ખેતર / કેચમેન્ટ ક્ષેત્રફળ' : 'Field / Catchment Area'}
                </label>
                <input id="rain-area" type="number" min="0" step="0.5" value={rainArea} onChange={(e) => setRainArea(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="rain-unit" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'એકમ' : 'Unit'}
                </label>
                <select id="rain-unit" value={rainUnit} onChange={(e) => setRainUnit(e.target.value as AreaUnit)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg">
                  <option value="vigha">{unitLabel('vigha')}</option>
                  <option value="acre">{unitLabel('acre')}</option>
                  <option value="hectare">{unitLabel('hectare')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="rain-mm" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'વરસાદ (મિમી)' : 'Rainfall Depth (mm)'}
                </label>
                <input id="rain-mm" type="number" min="0" value={rainfallMm} onChange={(e) => setRainfallMm(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
              </div>
              <div>
                <label htmlFor="rain-soil" className="block text-xs font-medium text-[#2E4A36] mb-1.5">
                  {language === 'gu' ? 'જમીનનો પ્રકાર' : 'Soil Type'}
                </label>
                <select id="rain-soil" value={soilType} onChange={(e) => setSoilType(e.target.value as SoilType)} className="w-full px-3 py-2.5 text-sm border border-[#CBD5C7] rounded-lg">
                  <option value="black_cotton">{language === 'gu' ? 'કાળી જમીન (૩૫% વહેણ)' : 'Black Cotton Soil (35% runoff)'}</option>
                  <option value="medium_loam">{language === 'gu' ? 'મધ્યમ ગોરાડુ (૨૫% વહેણ)' : 'Medium Loam (25% runoff)'}</option>
                  <option value="sandy_loam">{language === 'gu' ? 'રેતાળ ગોરાડુ (૧૫% વહેણ)' : 'Sandy Loam (15% runoff)'}</option>
                </select>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#F2F6F0] rounded-lg p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4B5E51] mb-3">
                  {language === 'gu' ? 'વરસાદી પાણીની ગણતરી' : 'Rainwater Volume Breakdown'}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ વરસાદી પાણી' : 'Total Rain Volume'}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#166534]" data-testid="rain-total">
                      {rainfallResult.totalRainLiters.toLocaleString('en-IN')} L
                    </p>
                    <p className="text-xs text-[#4B5E51] font-mono tabular-nums">
                      {rainfallResult.totalCubicMeters} m³
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'જમીનમાં ઉતરેલ ભેજ' : 'Soil Infiltration'}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#132419]">
                      {rainfallResult.infiltratedSoilLiters.toLocaleString('en-IN')} L
                    </p>
                    <p className="text-xs text-[#4B5E51] font-mono tabular-nums">
                      {language === 'gu' ? 'વહેણ' : 'Runoff'}: {rainfallResult.runoffLiters.toLocaleString('en-IN')} L
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#DCE4D8] text-xs text-[#4B5E51] space-y-1">
                <p className="font-semibold text-[#132419]">{t.formulaHeading}</p>
                <p className="font-mono text-[11px]">
                  Volume (L) = Area m² × Rainfall (mm); Runoff = Volume × Soil Factor
                </p>
                <p>
                  {language === 'gu'
                    ? 'ધારણા: ૧ ઇંચ ≈ ૨૫.૪ મિમી. ફાર્મ પોન્ડ / ખેત તલાવડી આયોજન માટે સપાટી વહેણ અંદાજ.'
                    : 'Assumptions: 1 inch ≈ 25.4 mm; surface runoff factor varies by soil permeability.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
