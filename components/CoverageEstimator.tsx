import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Language } from '../types';
import type { ProductInterest } from '../utils/floridaZipValidator';
import { ArrowRight, Calculator, ShieldCheck } from 'lucide-react';
import { trackEstimatorCta, trackEstimatorModeSwitch } from '../utils/analytics';
import { clearDraft, readDraft, writeDraft } from '../utils/draftStorage';

interface CoverageEstimatorProps {
    language: Language;
    initialMode?: 'medigap' | 'burial';
    onRequestComparison: (product: ProductInterest, summary: string) => void;
}

type AgeBandBurial = '50-59' | '60-64' | '65-69' | '70-74' | '75-79' | '80-85';
type BurialHealth = 'non-tobacco' | 'tobacco' | 'guaranteed';
type MedigapAgeBand = '65' | '66-69' | '70-74' | '75-79' | '80+';
type FloridaRegion = 'north' | 'central' | 'tampa' | 'south' | 'northeast';

const BURIAL_AMOUNTS = [5000, 10000, 15000, 20000, 25000, 35000] as const;

const BURIAL_BASE_PER_10K: Record<AgeBandBurial, [number, number]> = {
    '50-59': [28, 46],
    '60-64': [36, 58],
    '65-69': [45, 75],
    '70-74': [58, 95],
    '75-79': [72, 122],
    '80-85': [102, 168],
};

const MEDIGAP_CENTRAL_BASE: Record<'G' | 'N', [number, number]> = {
    G: [140, 185],
    N: [100, 145],
};

const MEDIGAP_AGE_MULT: Record<MedigapAgeBand, number> = {
    '65': 1.0,
    '66-69': 1.08,
    '70-74': 1.22,
    '75-79': 1.38,
    '80+': 1.56,
};

const MEDIGAP_REGION_MULT: Record<FloridaRegion, number> = {
    north: 0.94,
    northeast: 0.97,
    central: 1.0,
    tampa: 1.08,
    south: 1.32,
};

const PART_B_DEDUCTIBLE_2027 = 292;
const ESTIMATOR_DRAFT_KEY = 'ahb_draft_estimator_v1';

interface EstimatorDraft {
    mode: 'medigap' | 'burial';
    burialAge: AgeBandBurial;
    burialAmount: number;
    burialGender: 'female' | 'male';
    burialHealth: BurialHealth;
    medigapAge: MedigapAgeBand;
    region: FloridaRegion;
    householdDiscount: boolean;
    doctorVisits: number;
    erVisits: number;
}

const VALID_BURIAL_AGES: ReadonlySet<AgeBandBurial> = new Set([
    '50-59',
    '60-64',
    '65-69',
    '70-74',
    '75-79',
    '80-85',
]);
const VALID_BURIAL_HEALTH: ReadonlySet<BurialHealth> = new Set([
    'non-tobacco',
    'tobacco',
    'guaranteed',
]);
const VALID_MEDIGAP_AGES: ReadonlySet<MedigapAgeBand> = new Set([
    '65',
    '66-69',
    '70-74',
    '75-79',
    '80+',
]);
const VALID_REGIONS: ReadonlySet<FloridaRegion> = new Set([
    'north',
    'northeast',
    'central',
    'tampa',
    'south',
]);

export const CoverageEstimator: React.FC<CoverageEstimatorProps> = ({
    language,
    initialMode = 'medigap',
    onRequestComparison,
}) => {
    const isEs = language === 'es';
    const defaultDraft: EstimatorDraft = {
        mode: initialMode,
        burialAge: '65-69',
        burialAmount: 10000,
        burialGender: 'female',
        burialHealth: 'non-tobacco',
        medigapAge: '65',
        region: 'central',
        householdDiscount: false,
        doctorVisits: 4,
        erVisits: 0,
    };

    const [values, setValues] = useState<EstimatorDraft>(defaultDraft);
    const {
        mode,
        burialAge,
        burialAmount,
        burialGender,
        burialHealth,
        medigapAge,
        region,
        householdDiscount,
        doctorVisits,
        erVisits,
    } = values;

    const [hasSavedDraft, setHasSavedDraft] = useState(false);
    const userEditedRef = useRef(false);
    const latestValuesRef = useRef<EstimatorDraft>(defaultDraft);

    useEffect(() => {
        const saved = readDraft<Partial<EstimatorDraft>>(ESTIMATOR_DRAFT_KEY);
        if (!saved) return;

        const timerId = window.setTimeout(() => {
            if (userEditedRef.current) return;
            const onHome =
                window.location.pathname === '/' ||
                window.location.pathname === '/es' ||
                window.location.pathname === '/es/';

            const prev = latestValuesRef.current;
            const hydrated: EstimatorDraft = {
                mode:
                    onHome && (saved.mode === 'medigap' || saved.mode === 'burial')
                        ? saved.mode
                        : prev.mode,
                burialAge:
                    saved.burialAge && VALID_BURIAL_AGES.has(saved.burialAge)
                        ? saved.burialAge
                        : prev.burialAge,
                burialAmount:
                    typeof saved.burialAmount === 'number' &&
                    BURIAL_AMOUNTS.includes(saved.burialAmount as (typeof BURIAL_AMOUNTS)[number])
                        ? saved.burialAmount
                        : prev.burialAmount,
                burialGender:
                    saved.burialGender === 'female' || saved.burialGender === 'male'
                        ? saved.burialGender
                        : prev.burialGender,
                burialHealth:
                    saved.burialHealth && VALID_BURIAL_HEALTH.has(saved.burialHealth)
                        ? saved.burialHealth
                        : prev.burialHealth,
                medigapAge:
                    saved.medigapAge && VALID_MEDIGAP_AGES.has(saved.medigapAge)
                        ? saved.medigapAge
                        : prev.medigapAge,
                region:
                    saved.region && VALID_REGIONS.has(saved.region) ? saved.region : prev.region,
                householdDiscount:
                    typeof saved.householdDiscount === 'boolean'
                        ? saved.householdDiscount
                        : prev.householdDiscount,
                doctorVisits:
                    typeof saved.doctorVisits === 'number' &&
                    saved.doctorVisits >= 0 &&
                    saved.doctorVisits <= 15
                        ? Math.round(saved.doctorVisits)
                        : prev.doctorVisits,
                erVisits:
                    typeof saved.erVisits === 'number' && saved.erVisits >= 0 && saved.erVisits <= 3
                        ? Math.round(saved.erVisits)
                        : prev.erVisits,
            };
            latestValuesRef.current = hydrated;
            setValues(hydrated);
            setHasSavedDraft(true);
        }, 0);

        return () => window.clearTimeout(timerId);
    }, []);

    const updateDraft = (patch: Partial<EstimatorDraft>) => {
        userEditedRef.current = true;
        const next: EstimatorDraft = { ...latestValuesRef.current, ...patch };
        latestValuesRef.current = next;
        setValues(next);
        if (writeDraft<EstimatorDraft>(ESTIMATOR_DRAFT_KEY, next)) {
            setHasSavedDraft(true);
        }
    };

    const setMode = (v: 'medigap' | 'burial') => updateDraft({ mode: v });
    const setBurialAge = (v: AgeBandBurial) => updateDraft({ burialAge: v });
    const setBurialAmount = (v: number) => updateDraft({ burialAmount: v });
    const setBurialGender = (v: 'female' | 'male') => updateDraft({ burialGender: v });
    const setBurialHealth = (v: BurialHealth) => updateDraft({ burialHealth: v });
    const setMedigapAge = (v: MedigapAgeBand) => updateDraft({ medigapAge: v });
    const setRegion = (v: FloridaRegion) => updateDraft({ region: v });
    const setHouseholdDiscount = (v: boolean) => updateDraft({ householdDiscount: v });
    const setDoctorVisits = (v: number) => updateDraft({ doctorVisits: v });
    const setErVisits = (v: number) => updateDraft({ erVisits: v });

    const handleResetDraft = () => {
        userEditedRef.current = true;
        clearDraft(ESTIMATOR_DRAFT_KEY);
        const fresh: EstimatorDraft = {
            mode: initialMode,
            burialAge: '65-69',
            burialAmount: 10000,
            burialGender: 'female',
            burialHealth: 'non-tobacco',
            medigapAge: '65',
            region: 'central',
            householdDiscount: false,
            doctorVisits: 4,
            erVisits: 0,
        };
        latestValuesRef.current = fresh;
        setValues(fresh);
        setHasSavedDraft(false);
    };

    const burialResult = useMemo(() => {
        const [baseLow, baseHigh] = BURIAL_BASE_PER_10K[burialAge];
        const amountFactor = burialAmount / 10000;
        const genderFactor = burialGender === 'male' ? 1.18 : 1.0;
        const healthFactor =
            burialHealth === 'tobacco' ? 1.38 : burialHealth === 'guaranteed' ? 1.48 : 1.0;

        const low = Math.round(baseLow * amountFactor * genderFactor * healthFactor);
        const high = Math.round(baseHigh * amountFactor * genderFactor * healthFactor);
        const waitingNote =
            burialHealth === 'guaranteed'
                ? isEs
                    ? 'Período graduado típico de 2 años para muerte natural'
                    : 'Typical 2-year graded waiting period for natural causes'
                : isEs
                ? 'Elegible para cobertura nivelada desde el Día 1 si aprueba suscripción'
                : 'May qualify for Day-1 level coverage upon underwriting approval';

        return { low, high, waitingNote };
    }, [burialAge, burialAmount, burialGender, burialHealth, isEs]);

    const medigapResult = useMemo(() => {
        const ageMult = MEDIGAP_AGE_MULT[medigapAge];
        const regMult = MEDIGAP_REGION_MULT[region];
        const discMult = householdDiscount ? 0.93 : 1.0;

        const gLow = Math.round(MEDIGAP_CENTRAL_BASE.G[0] * ageMult * regMult * discMult);
        const gHigh = Math.round(MEDIGAP_CENTRAL_BASE.G[1] * ageMult * regMult * discMult);
        const nLow = Math.round(MEDIGAP_CENTRAL_BASE.N[0] * ageMult * regMult * discMult);
        const nHigh = Math.round(MEDIGAP_CENTRAL_BASE.N[1] * ageMult * regMult * discMult);

        const gMidMonthly = (gLow + gHigh) / 2;
        const nMidMonthly = (nLow + nHigh) / 2;

        const planNCopays = doctorVisits * 20 + erVisits * 50;
        const annualPlanGMid = Math.round(gMidMonthly * 12 + PART_B_DEDUCTIBLE_2027);
        const annualPlanNMid = Math.round(nMidMonthly * 12 + PART_B_DEDUCTIBLE_2027 + planNCopays);
        const estimatedDiff = annualPlanGMid - annualPlanNMid;

        return {
            gLow,
            gHigh,
            nLow,
            nHigh,
            planNCopays,
            annualPlanGMid,
            annualPlanNMid,
            estimatedDiff,
        };
    }, [medigapAge, region, householdDiscount, doctorVisits, erVisits]);

    const regionLabels: Record<FloridaRegion, string> = isEs
        ? {
              north: 'Norte de FL (Gainesville / Ocala)',
              northeast: 'Noreste de FL (Jacksonville)',
              central: 'Florida Central (Orlando / Clermont)',
              tampa: 'Tampa Bay',
              south: 'Sur de FL (Miami-Dade / Broward)',
          }
        : {
              north: 'North FL (Gainesville / Ocala)',
              northeast: 'Northeast FL (Jacksonville)',
              central: 'Central FL (Orlando / Clermont)',
              tampa: 'Tampa Bay',
              south: 'South FL (Miami-Dade / Broward)',
          };

    const handleSubmitEstimate = () => {
        if (mode === 'burial') {
            const profileLabel =
                burialHealth === 'non-tobacco'
                    ? 'Non-Tobacco'
                    : burialHealth === 'tobacco'
                    ? 'Tobacco'
                    : 'Guaranteed Issue';
            const summary = isEs
                ? `Estimador Gastos Finales: $${burialAmount.toLocaleString()} | Edad ${burialAge} | ${burialGender === 'female' ? 'Mujer' : 'Hombre'} | ${profileLabel} | Rango ilustrativo: $${burialResult.low}–$${burialResult.high}/mes.`
                : `Final Expense Estimator: $${burialAmount.toLocaleString()} | Age ${burialAge} | ${burialGender === 'female' ? 'Female' : 'Male'} | ${profileLabel} | Illustrative range: $${burialResult.low}–$${burialResult.high}/mo.`;
            trackEstimatorCta('burial', 'final-expense', language);
            onRequestComparison('final-expense', summary);
        } else {
            const summary = isEs
                ? `Estimador Medigap 2027: Edad ${medigapAge} | ${regionLabels[region]} | ${householdDiscount ? 'Descuento hogar' : 'Individual'} | ${doctorVisits} consultas/año, ${erVisits} emergencias/año | Plan G est. $${medigapResult.gLow}–$${medigapResult.gHigh}/mes vs Plan N est. $${medigapResult.nLow}–$${medigapResult.nHigh}/mes.`
                : `Medigap 2027 Estimator: Age ${medigapAge} | ${regionLabels[region]} | ${householdDiscount ? 'Household discount' : 'Individual'} | ${doctorVisits} doctor visits/yr, ${erVisits} ER/yr | Est. Plan G $${medigapResult.gLow}–$${medigapResult.gHigh}/mo vs Plan N $${medigapResult.nLow}–$${medigapResult.nHigh}/mo.`;
            trackEstimatorCta('medigap', 'medicare', language);
            onRequestComparison('medicare', summary);
        }
    };

    const suggestedPlan =
        medigapResult.estimatedDiff > 120
            ? 'N'
            : medigapResult.estimatedDiff < -60
            ? 'G'
            : 'both';

    return (
        <section
            id="estimator"
            className="py-6 md:py-8 lg:py-7 bg-slate-50 border-y border-slate-200 scroll-mt-16 lg:scroll-mt-[4.75rem]"
            aria-labelledby="estimator-heading"
        >
            <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 lg:mb-5">
                    <div>
                        <p className="text-xs font-semibold text-secondary mb-1 flex items-center gap-1.5">
                            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                                {isEs ? 'Herramienta Interactiva · Cifras 2027' : 'Interactive Tool · 2027 Figures'}
                            </span>
                        </p>
                        <h2
                            id="estimator-heading"
                            className="text-2xl lg:text-[1.625rem] font-black font-heading text-primary tracking-tight leading-tight"
                            style={{ textWrap: 'balance' }}
                        >
                            {isEs
                                ? 'Estimador de Medigap y Gastos Finales en Florida'
                                : 'Florida Medigap & Burial Cost Estimator'}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5 max-w-2xl">
                            {isEs
                                ? 'Compare rangos ilustrativos antes de hablar con un corredor. Sin ingresar teléfono ni correo.'
                                : 'Compare illustrative monthly ranges before requesting a quote. No phone or email required.'}
                        </p>
                    </div>

                    {/* Interactive Mode Switcher */}
                    <div
                        className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl shrink-0 self-start md:self-auto"
                        role="tablist"
                        aria-label={isEs ? 'Seleccionar estimador' : 'Select estimator'}
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'medigap'}
                            onClick={() => {
                                if (mode !== 'medigap') {
                                    setMode('medigap');
                                    trackEstimatorModeSwitch('medigap', language);
                                }
                            }}
                            className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                mode === 'medigap'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-slate-700 hover:text-primary'
                            }`}
                        >
                            {isEs ? 'Medigap G vs N' : 'Medigap G vs N'}
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'burial'}
                            onClick={() => {
                                if (mode !== 'burial') {
                                    setMode('burial');
                                    trackEstimatorModeSwitch('burial', language);
                                }
                            }}
                            className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                mode === 'burial'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-slate-700 hover:text-primary'
                            }`}
                        >
                            {isEs ? 'Gastos Finales' : 'Burial Insurance'}
                        </button>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 lg:p-6">
                    {mode === 'medigap' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
                            {/* Controls */}
                            <div className="lg:col-span-6 space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label
                                            htmlFor="est-medigap-age"
                                            className="block text-xs lg:text-sm font-bold text-slate-700 mb-1"
                                        >
                                            {isEs ? 'Rango de edad' : 'Age band'}
                                        </label>
                                        <select
                                            id="est-medigap-age"
                                            value={medigapAge}
                                            onChange={(e) => setMedigapAge(e.target.value as MedigapAgeBand)}
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm lg:text-base font-medium text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                        >
                                            <option value="65">65</option>
                                            <option value="66-69">66–69</option>
                                            <option value="70-74">70–74</option>
                                            <option value="75-79">75–79</option>
                                            <option value="80+">80+</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="est-medigap-region"
                                            className="block text-xs lg:text-sm font-bold text-slate-700 mb-1"
                                        >
                                            {isEs ? 'Región de Florida' : 'Florida region'}
                                        </label>
                                        <select
                                            id="est-medigap-region"
                                            value={region}
                                            onChange={(e) => setRegion(e.target.value as FloridaRegion)}
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm lg:text-base font-medium text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                        >
                                            {Object.entries(regionLabels).map(([key, label]) => (
                                                <option key={key} value={key}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label
                                            htmlFor="est-doctor-visits"
                                            className="text-xs lg:text-sm font-bold text-slate-700"
                                        >
                                            {isEs ? 'Consultas médicas al año' : 'Doctor visits per year'}
                                        </label>
                                        <span className="text-sm lg:text-base font-bold text-primary tabular-nums">
                                            {doctorVisits}
                                        </span>
                                    </div>
                                    <input
                                        id="est-doctor-visits"
                                        type="range"
                                        min={0}
                                        max={15}
                                        step={1}
                                        value={doctorVisits}
                                        onChange={(e) => setDoctorVisits(Number(e.target.value))}
                                        className="w-full accent-primary cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-slate-500 mt-0.5 tabular-nums">
                                        <span>0</span>
                                        <span>5</span>
                                        <span>10</span>
                                        <span>15</span>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                                    <div>
                                        <span className="block text-xs lg:text-sm font-bold text-slate-700 mb-1">
                                            {isEs ? 'Visitas a emergencias / año' : 'ER visits per year'}
                                        </span>
                                        <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden">
                                            {[0, 1, 2, 3].map((v) => (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    onClick={() => setErVisits(v)}
                                                    className={`px-3.5 py-1 text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                                                        erVisits === v
                                                            ? 'bg-primary text-white'
                                                            : 'bg-white text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {v}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <label className="inline-flex items-center gap-2 text-xs lg:text-sm font-medium text-slate-700 cursor-pointer pt-1">
                                        <input
                                            type="checkbox"
                                            checked={householdDiscount}
                                            onChange={(e) => setHouseholdDiscount(e.target.checked)}
                                            className="w-4 h-4 accent-primary rounded"
                                        />
                                        <span>
                                            {isEs ? 'Descuento de hogar (-7%)' : 'Household discount (-7%)'}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Results */}
                            <div className="lg:col-span-6 space-y-2.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div
                                        className={`rounded-xl p-3 border transition-colors ${
                                            suggestedPlan === 'G'
                                                ? 'border-primary bg-slate-50'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-baseline justify-between gap-2">
                                            <h3 className="text-base font-black text-primary">Plan G</h3>
                                            <span className="text-xs font-semibold text-slate-500">
                                                {isEs ? '0% exceso' : '100% excess'}
                                            </span>
                                        </div>
                                        <p className="text-xl lg:text-2xl font-black text-slate-900 mt-1 tabular-nums leading-tight">
                                            ${medigapResult.gLow}–${medigapResult.gHigh}
                                            <span className="text-xs lg:text-sm font-medium text-slate-500">
                                                {isEs ? '/mes' : '/mo'}
                                            </span>
                                        </p>
                                        <p className="text-xs text-slate-600 mt-1 tabular-nums leading-snug">
                                            {isEs
                                                ? `Anual est. + ded. Parte B ($${PART_B_DEDUCTIBLE_2027}): ~$${medigapResult.annualPlanGMid.toLocaleString()}`
                                                : `Est. yrly incl. $${PART_B_DEDUCTIBLE_2027} Part B ded.: ~$${medigapResult.annualPlanGMid.toLocaleString()}`}
                                        </p>
                                    </div>

                                    <div
                                        className={`rounded-xl p-3 border transition-colors ${
                                            suggestedPlan === 'N'
                                                ? 'border-primary bg-slate-50'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-baseline justify-between gap-2">
                                            <h3 className="text-base font-black text-primary">Plan N</h3>
                                            <span className="text-xs font-semibold text-slate-500">
                                                {isEs ? '$20 / $50 ER' : '$20 / $50 ER'}
                                            </span>
                                        </div>
                                        <p className="text-xl lg:text-2xl font-black text-slate-900 mt-1 tabular-nums leading-tight">
                                            ${medigapResult.nLow}–${medigapResult.nHigh}
                                            <span className="text-xs lg:text-sm font-medium text-slate-500">
                                                {isEs ? '/mes' : '/mo'}
                                            </span>
                                        </p>
                                        <p className="text-xs text-slate-600 mt-1 tabular-nums leading-snug">
                                            {isEs
                                                ? `Anual est. incl. $${medigapResult.planNCopays} copagos: ~$${medigapResult.annualPlanNMid.toLocaleString()}`
                                                : `Est. yrly incl. $${medigapResult.planNCopays} copays: ~$${medigapResult.annualPlanNMid.toLocaleString()}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl px-3.5 py-2.5 text-xs lg:text-sm text-slate-700 leading-snug">
                                    {suggestedPlan === 'N' ? (
                                        <p>
                                            {isEs ? (
                                                <>
                                                    Con {doctorVisits} consultas y {erVisits} visitas a emergencias, <strong>Plan N</strong> podría ahorrar{' '}
                                                    <span className="font-bold text-primary tabular-nums">
                                                        ~${medigapResult.estimatedDiff.toLocaleString()}/año
                                                    </span>{' '}
                                                    en prima media (sin cubrir cargos en exceso de Parte B).
                                                </>
                                            ) : (
                                                <>
                                                    At {doctorVisits} doctor and {erVisits} ER visits/yr, <strong>Plan N</strong> may save{' '}
                                                    <span className="font-bold text-primary tabular-nums">
                                                        ~${medigapResult.estimatedDiff.toLocaleString()}/yr
                                                    </span>{' '}
                                                    at midpoint (excludes Part B excess charges).
                                                </>
                                            )}
                                        </p>
                                    ) : (
                                        <p>
                                            {isEs ? (
                                                <>
                                                    Con su uso estimado, <strong>Plan G</strong> ofrece cobertura predecible sin copagos por consulta tras el deducible Parte B de $292.
                                                </>
                                            ) : (
                                                <>
                                                    At your visit count, <strong>Plan G</strong> gives predictable coverage with no office copays after the $292 Part B deductible.
                                                </>
                                            )}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSubmitEstimate}
                                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] bg-accent hover:bg-[#FFB81C] text-primary font-black text-sm lg:text-base px-5 py-2.5 rounded-xl shadow-sm transition-colors whitespace-normal sm:whitespace-nowrap cursor-pointer"
                                >
                                    <span>
                                        {isEs
                                            ? 'Solicitar Comparación Exacta por ZIP'
                                            : 'Get Exact Rates for My ZIP Code'}
                                    </span>
                                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
                            {/* Burial Controls */}
                            <div className="lg:col-span-6 space-y-3.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label
                                            htmlFor="est-burial-age"
                                            className="block text-xs lg:text-sm font-bold text-slate-700 mb-1"
                                        >
                                            {isEs ? 'Rango de edad' : 'Age band'}
                                        </label>
                                        <select
                                            id="est-burial-age"
                                            value={burialAge}
                                            onChange={(e) => setBurialAge(e.target.value as AgeBandBurial)}
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm lg:text-base font-medium text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                        >
                                            <option value="50-59">50–59</option>
                                            <option value="60-64">60–64</option>
                                            <option value="65-69">65–69</option>
                                            <option value="70-74">70–74</option>
                                            <option value="75-79">75–79</option>
                                            <option value="80-85">80–85</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="est-burial-gender"
                                            className="block text-xs lg:text-sm font-bold text-slate-700 mb-1"
                                        >
                                            {isEs ? 'Sexo biológico (tarifa)' : 'Rate class (sex)'}
                                        </label>
                                        <select
                                            id="est-burial-gender"
                                            value={burialGender}
                                            onChange={(e) =>
                                                setBurialGender(e.target.value as 'female' | 'male')
                                            }
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm lg:text-base font-medium text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                        >
                                            <option value="female">{isEs ? 'Mujer' : 'Female'}</option>
                                            <option value="male">{isEs ? 'Hombre' : 'Male'}</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-xs lg:text-sm font-bold text-slate-700 mb-1.5">
                                        {isEs ? 'Monto de cobertura deseada' : 'Target coverage amount'}
                                    </span>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                        {BURIAL_AMOUNTS.map((amt) => (
                                            <button
                                                key={amt}
                                                type="button"
                                                onClick={() => setBurialAmount(amt)}
                                                className={`py-1.5 px-2 rounded-lg text-xs sm:text-sm font-bold tabular-nums border transition-colors cursor-pointer ${
                                                    burialAmount === amt
                                                        ? 'bg-primary text-white border-primary'
                                                        : 'bg-white text-slate-700 border-slate-300 hover:border-primary/50'
                                                }`}
                                            >
                                                ${amt / 1000}K
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-xs lg:text-sm font-bold text-slate-700 mb-1.5">
                                        {isEs ? 'Perfil de salud / tabaco' : 'Health / tobacco profile'}
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        {(
                                            [
                                                {
                                                    id: 'non-tobacco',
                                                    label: isEs ? 'No fumador' : 'Non-Tobacco',
                                                },
                                                {
                                                    id: 'tobacco',
                                                    label: isEs ? 'Fumador' : 'Tobacco',
                                                },
                                                {
                                                    id: 'guaranteed',
                                                    label: isEs ? 'Emisión garantizada' : 'Guaranteed Issue',
                                                },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setBurialHealth(opt.id)}
                                                className={`py-2 px-2 rounded-lg text-xs lg:text-sm font-bold leading-tight border transition-colors cursor-pointer ${
                                                    burialHealth === opt.id
                                                        ? 'bg-primary text-white border-primary'
                                                        : 'bg-white text-slate-700 border-slate-300 hover:border-primary/50'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Burial Results */}
                            <div className="lg:col-span-6 space-y-2.5">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                    <p className="text-xs lg:text-sm font-semibold text-slate-600">
                                        {isEs
                                            ? `Rango mensual ilustrativo · $${burialAmount.toLocaleString()} de vida entera`
                                            : `Illustrative monthly range · $${burialAmount.toLocaleString()} whole life`}
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-black text-primary mt-0.5 tabular-nums leading-tight">
                                        ${burialResult.low}–${burialResult.high}
                                        <span className="text-sm lg:text-base font-medium text-slate-500">
                                            {isEs ? '/mes' : '/mo'}
                                        </span>
                                    </p>
                                    <p className="text-xs lg:text-sm text-slate-700 mt-1.5 flex items-start gap-1.5 leading-snug">
                                        <ShieldCheck className="w-4 h-4 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
                                        <span>{burialResult.waitingNote}</span>
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-xs lg:text-sm">
                                    <div className="rounded-xl border border-slate-200 px-3 py-2">
                                        <p className="font-semibold text-slate-500">
                                            {isEs ? 'Cremación prom. FL' : 'Avg. FL cremation'}
                                        </p>
                                        <p className="text-base font-black text-slate-900 mt-0.5 tabular-nums">
                                            $3,000–$5,000
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-slate-200 px-3 py-2">
                                        <p className="font-semibold text-slate-500">
                                            {isEs ? 'Funeral tradicional FL' : 'Avg. FL burial'}
                                        </p>
                                        <p className="text-base font-black text-slate-900 mt-0.5 tabular-nums">
                                            $8,500–$12,500
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSubmitEstimate}
                                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] bg-accent hover:bg-[#FFB81C] text-primary font-black text-sm lg:text-base px-5 py-2.5 rounded-xl shadow-sm transition-colors whitespace-normal sm:whitespace-nowrap cursor-pointer"
                                >
                                    <span>
                                        {isEs
                                            ? 'Solicitar Cotización Exacta de Entierro'
                                            : 'Request Exact Burial Quote'}
                                    </span>
                                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <p className="text-xs text-slate-500 leading-snug">
                            {isEs
                                ? 'Estimaciones estrictamente ilustrativas, no constituyen una cotización vinculante ni oferta de seguro. Las primas reales varían por código postal exacto, edad, sexo, historial médico, uso de tabaco, aseguradora y elegibilidad de suscripción en Florida.'
                                : 'Strictly illustrative estimates — not a binding quote or offer of insurance. Actual premiums vary by exact Florida ZIP code, age, sex, health history, tobacco use, issuing carrier, and underwriting eligibility.'}
                        </p>
                        {hasSavedDraft && (
                            <div className="flex items-center gap-2.5 shrink-0 text-xs text-slate-500 whitespace-nowrap">
                                <span className="text-emerald-700 font-semibold">
                                    {isEs ? 'Guardado' : 'Draft saved'}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleResetDraft}
                                    className="font-bold text-primary underline underline-offset-2 hover:text-secondary cursor-pointer"
                                >
                                    {isEs ? 'Reiniciar' : 'Reset'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CoverageEstimator;
