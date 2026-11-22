export interface ZipValidationResult {
  isValid: boolean;
  isComplete: boolean;
  status: 'empty' | 'typing' | 'valid_florida' | 'invalid_prefix' | 'out_of_state' | 'invalid_format';
  region?: string;
  cityName?: string;
  suggestedCounty?: string;
  feedbackMessage: string;
  feedbackType: 'info' | 'success' | 'warning' | 'error';
}

export type ProductInterest =
  | 'medicare'
  | 'final-expense'
  | 'iul'
  | 'annuities'
  | 'dental-vision'
  | 'general';

export type ConsultationMode = 'in_person_scheduled' | 'phone' | 'video';

export const LOCAL_IN_PERSON_COUNTIES = new Set<string>([
  'Alachua',
  'Marion',
  'Lake',
  'Putnam',
]);

export const FLORIDA_COUNTIES: readonly string[] = [
  'Alachua',
  'Baker',
  'Bay',
  'Bradford',
  'Brevard',
  'Broward',
  'Calhoun',
  'Charlotte',
  'Citrus',
  'Clay',
  'Collier',
  'Columbia',
  'DeSoto',
  'Dixie',
  'Duval',
  'Escambia',
  'Flagler',
  'Franklin',
  'Gadsden',
  'Gilchrist',
  'Glades',
  'Gulf',
  'Hamilton',
  'Hardee',
  'Hendry',
  'Hernando',
  'Highlands',
  'Hillsborough',
  'Holmes',
  'Indian River',
  'Jackson',
  'Jefferson',
  'Lafayette',
  'Lake',
  'Lee',
  'Leon',
  'Levy',
  'Liberty',
  'Madison',
  'Manatee',
  'Marion',
  'Martin',
  'Miami-Dade',
  'Monroe',
  'Nassau',
  'Okaloosa',
  'Okeechobee',
  'Orange',
  'Osceola',
  'Palm Beach',
  'Pasco',
  'Pinellas',
  'Polk',
  'Putnam',
  'Santa Rosa',
  'Sarasota',
  'Seminole',
  'St. Johns',
  'St. Lucie',
  'Sumter',
  'Suwannee',
  'Taylor',
  'Union',
  'Volusia',
  'Wakulla',
  'Walton',
  'Washington',
];

export const PRODUCT_OPTIONS: ReadonlyArray<{
  id: ProductInterest;
  labelEn: string;
  labelEs: string;
}> = [
  { id: 'medicare', labelEn: 'Medicare (Medigap Plan G/N & Advantage)', labelEs: 'Medicare (Medigap Plan G/N y Advantage)' },
  { id: 'final-expense', labelEn: 'Final Expense / Burial Insurance', labelEs: 'Seguro de Gastos Finales / Entierro' },
  { id: 'iul', labelEn: 'Indexed Universal Life (IUL) Retirement', labelEs: 'Vida Universal Indexada (IUL) Jubilación' },
  { id: 'annuities', labelEn: 'Fixed & Indexed Annuities (MYGA / FIA)', labelEs: 'Anualidades Fijas e Indexadas (MYGA / FIA)' },
  { id: 'dental-vision', labelEn: 'Dental, Vision & Hearing', labelEs: 'Dental, Visión y Audición' },
  { id: 'general', labelEn: 'General / Bilingual Consultation', labelEs: 'Asesoría General Bilingüe' },
];

export const CONSULTATION_MODE_OPTIONS: ReadonlyArray<{
  id: ConsultationMode;
  labelEn: string;
  labelEs: string;
  noteEn: string;
  noteEs: string;
}> = [
  {
    id: 'phone',
    labelEn: 'Telephone Consultation',
    labelEs: 'Llamada Telefónica',
    noteEn: 'All 67 Florida counties',
    noteEs: 'Disponible en los 67 condados de FL',
  },
  {
    id: 'video',
    labelEn: 'Video Call (Zoom / Meet)',
    labelEs: 'Videollamada (Zoom / Meet)',
    noteEn: 'Screen-share comparison statewide',
    noteEs: 'Comparativa visual en toda Florida',
  },
  {
    id: 'in_person_scheduled',
    labelEn: 'Scheduled In-Person Visit',
    labelEs: 'Cita Presencial Programada',
    noteEn: 'Alachua, Marion, Lake & Putnam counties only',
    noteEs: 'Solo Alachua, Marion, Lake y Putnam',
  },
];

// 3-digit prefix mapping to Florida counties / metro regions
const FLORIDA_PREFIX_REGIONS: Record<string, { en: string; es: string; city: string; defaultCounty: string }> = {
  '320': { en: 'Jacksonville / Northeast FL (St. Johns, Clay, Nassau)', es: 'Jacksonville y Noreste de FL (St. Johns, Clay, Nassau)', city: 'Jacksonville Area', defaultCounty: 'St. Johns' },
  '321': { en: 'Daytona Beach / Volusia, Flagler & Putnam Area', es: 'Daytona Beach / Volusia, Flagler y Putnam', city: 'Daytona Beach', defaultCounty: 'Volusia' },
  '322': { en: 'Jacksonville / Duval County', es: 'Jacksonville / Condado de Duval', city: 'Jacksonville', defaultCounty: 'Duval' },
  '323': { en: 'Tallahassee / Leon County & Big Bend', es: 'Tallahassee / Condado de Leon', city: 'Tallahassee', defaultCounty: 'Leon' },
  '324': { en: 'Panama City / Bay County & Emerald Coast', es: 'Panama City / Costa Esmeralda', city: 'Panama City', defaultCounty: 'Bay' },
  '325': { en: 'Pensacola / Escambia & Northwest FL', es: 'Pensacola y Noroeste de FL', city: 'Pensacola', defaultCounty: 'Escambia' },
  '326': { en: 'Gainesville / Alachua & North Central FL', es: 'Gainesville / Condado de Alachua y Centro Norte', city: 'Gainesville', defaultCounty: 'Alachua' },
  '327': { en: 'Orlando North / Seminole, Volusia & Lake', es: 'Norte de Orlando / Seminole, Volusia y Lake', city: 'Orlando Metro', defaultCounty: 'Seminole' },
  '328': { en: 'Orlando / Orange County & Central FL', es: 'Orlando / Condado de Orange y Centro de FL', city: 'Orlando', defaultCounty: 'Orange' },
  '329': { en: 'Melbourne / Palm Bay & Space Coast', es: 'Melbourne / Palm Bay y Space Coast (Brevard)', city: 'Melbourne', defaultCounty: 'Brevard' },
  '330': { en: 'South Florida / Keys, Broward & Homestead', es: 'Sur de Florida / Cayos, Broward y Homestead', city: 'South Florida', defaultCounty: 'Miami-Dade' },
  '331': { en: 'Miami / Miami-Dade County', es: 'Miami / Condado de Miami-Dade', city: 'Miami', defaultCounty: 'Miami-Dade' },
  '332': { en: 'Miami / Miami-Dade Metro Area', es: 'Miami / Área Metropolitana', city: 'Miami', defaultCounty: 'Miami-Dade' },
  '333': { en: 'Fort Lauderdale / Broward County', es: 'Fort Lauderdale / Condado de Broward', city: 'Fort Lauderdale', defaultCounty: 'Broward' },
  '334': { en: 'West Palm Beach / Palm Beach & Boca Raton', es: 'West Palm Beach / Palm Beach y Boca Raton', city: 'West Palm Beach', defaultCounty: 'Palm Beach' },
  '335': { en: 'Tampa East / Hillsborough, Pasco & Brandon', es: 'Este de Tampa / Hillsborough y Brandon', city: 'Tampa East', defaultCounty: 'Hillsborough' },
  '336': { en: 'Tampa / Hillsborough County', es: 'Tampa / Condado de Hillsborough', city: 'Tampa', defaultCounty: 'Hillsborough' },
  '337': { en: 'St. Petersburg / Clearwater & Pinellas', es: 'St. Petersburg / Clearwater y Pinellas', city: 'St. Petersburg', defaultCounty: 'Pinellas' },
  '338': { en: 'Lakeland / Winter Haven & Polk County', es: 'Lakeland / Winter Haven y Condado de Polk', city: 'Lakeland', defaultCounty: 'Polk' },
  '339': { en: 'Fort Myers / Cape Coral & Lee County', es: 'Fort Myers / Cape Coral y Condado de Lee', city: 'Fort Myers', defaultCounty: 'Lee' },
  '341': { en: 'Naples / Marco Island & Collier County', es: 'Naples / Marco Island y Condado de Collier', city: 'Naples', defaultCounty: 'Collier' },
  '342': { en: 'Sarasota / Bradenton & Manatee County', es: 'Sarasota / Bradenton y Condado de Manatee', city: 'Sarasota', defaultCounty: 'Sarasota' },
  '344': { en: 'Ocala / Marion County & Nature Coast', es: 'Ocala / Condado de Marion', city: 'Ocala', defaultCounty: 'Marion' },
  '346': { en: 'New Port Richey / Spring Hill & Pasco', es: 'New Port Richey / Spring Hill y Pasco', city: 'New Port Richey', defaultCounty: 'Pasco' },
  '347': { en: 'Lake & Osceola Counties (Clermont, Leesburg, Kissimmee)', es: 'Condados de Lake y Osceola (Clermont, Leesburg, Kissimmee)', city: 'Lake / Osceola', defaultCounty: 'Lake' },
  '349': { en: 'Port St. Lucie / Stuart & Treasure Coast', es: 'Port St. Lucie / Stuart y Costa del Tesoro', city: 'Port St. Lucie', defaultCounty: 'St. Lucie' },
};

// Granular overrides for North Central FL local service area ZIPs (Alachua, Marion, Lake, Putnam)
const LOCAL_ZIP_COUNTY_OVERRIDES: Record<string, string> = {
  // Putnam County ZIPs (321xx & 320xx)
  '32177': 'Putnam',
  '32178': 'Putnam',
  '32131': 'Putnam',
  '32112': 'Putnam',
  '32138': 'Putnam',
  '32139': 'Putnam',
  '32140': 'Putnam',
  '32147': 'Putnam',
  '32148': 'Putnam',
  '32149': 'Putnam',
  '32157': 'Putnam',
  '32181': 'Putnam',
  '32185': 'Putnam',
  '32187': 'Putnam',
  '32189': 'Putnam',
  '32193': 'Putnam',
  '32640': 'Alachua',
  '32666': 'Putnam',
  // Lake County ZIPs (327xx & 347xx)
  '32726': 'Lake',
  '32727': 'Lake',
  '32735': 'Lake',
  '32736': 'Lake',
  '32757': 'Lake',
  '32776': 'Lake',
  '32778': 'Lake',
  '32784': 'Lake',
  '34705': 'Lake',
  '34711': 'Lake',
  '34712': 'Lake',
  '34713': 'Lake',
  '34714': 'Lake',
  '34715': 'Lake',
  '34729': 'Lake',
  '34731': 'Lake',
  '34736': 'Lake',
  '34737': 'Lake',
  '34748': 'Lake',
  '34749': 'Lake',
  '34753': 'Lake',
  '34755': 'Lake',
  '34756': 'Lake',
  '34762': 'Lake',
  '34788': 'Lake',
  '34789': 'Lake',
  '34797': 'Lake',
  // Osceola overrides under 347xx
  '34741': 'Osceola',
  '34742': 'Osceola',
  '34743': 'Osceola',
  '34744': 'Osceola',
  '34746': 'Osceola',
  '34747': 'Osceola',
  '34758': 'Osceola',
  '34759': 'Osceola',
  '34769': 'Osceola',
  '34771': 'Osceola',
  '34772': 'Osceola',
  // Marion County ZIPs (321xx & 344xx)
  '32113': 'Marion',
  '32134': 'Marion',
  '32162': 'Sumter',
  '32179': 'Marion',
  '32182': 'Marion',
  '32183': 'Marion',
  '32192': 'Marion',
  '32195': 'Marion',
  '34420': 'Marion',
  '34421': 'Marion',
  '34430': 'Marion',
  '34431': 'Marion',
  '34432': 'Marion',
  '34470': 'Marion',
  '34471': 'Marion',
  '34472': 'Marion',
  '34473': 'Marion',
  '34474': 'Marion',
  '34475': 'Marion',
  '34476': 'Marion',
  '34479': 'Marion',
  '34480': 'Marion',
  '34481': 'Marion',
  '34482': 'Marion',
  '34488': 'Marion',
  '34491': 'Marion',
};

export function suggestCountyFromZip(rawZip: string): string {
  const cleanZip = rawZip.replace(/\D/g, '').slice(0, 5);
  if (cleanZip.length !== 5) return '';
  if (LOCAL_ZIP_COUNTY_OVERRIDES[cleanZip]) {
    return LOCAL_ZIP_COUNTY_OVERRIDES[cleanZip];
  }
  const prefix3 = cleanZip.slice(0, 3);
  return FLORIDA_PREFIX_REGIONS[prefix3]?.defaultCounty || '';
}

export function isLocalInPersonCounty(county: string): boolean {
  return LOCAL_IN_PERSON_COUNTIES.has(county);
}

/**
 * Maps selectedService string from props to canonical ProductInterest enum.
 */
export function normalizeProductInterest(rawService?: string | null): ProductInterest {
  const s = (rawService || '').toLowerCase();
  if (!s) return 'medicare';
  if (s.includes('medicare') || s.includes('medigap')) return 'medicare';
  if (s.includes('final') || s.includes('gastos') || s.includes('burial') || s.includes('entierro')) return 'final-expense';
  if (s.includes('iul') || s.includes('universal')) return 'iul';
  if (s.includes('annuit') || s.includes('anualidad') || s.includes('jubilac') || s.includes('retirement income')) return 'annuities';
  if (s.includes('dental') || s.includes('vision') || s.includes('visión')) return 'dental-vision';
  return 'general';
}

/**
 * Validates a US ZIP code in real-time to check if it belongs to Florida.
 * Florida ZIP codes range from 32003 to 34997.
 */
export function validateFloridaZip(rawZip: string, isSpanish = false): ZipValidationResult {
  const cleanZip = rawZip.replace(/\D/g, '').slice(0, 5);

  if (!cleanZip) {
    return {
      isValid: false,
      isComplete: false,
      status: 'empty',
      feedbackMessage: isSpanish
        ? 'Ingrese su código postal de Florida de 5 dígitos (ej. 32607, 34471)'
        : 'Enter your 5-digit Florida ZIP code (e.g. 32607, 34471)',
      feedbackType: 'info',
    };
  }

  // Check prefix validity during typing (FL zip codes begin with 32, 33, or 34)
  const firstChar = cleanZip.charAt(0);
  const firstTwo = cleanZip.slice(0, 2);

  if (firstChar !== '3' || (cleanZip.length >= 2 && !['32', '33', '34'].includes(firstTwo))) {
    return {
      isValid: false,
      isComplete: cleanZip.length === 5,
      status: 'invalid_prefix',
      feedbackMessage: isSpanish
        ? `⚠️ El código "${cleanZip}" no parece ser de Florida. Los códigos postales de Florida inician con 32, 33 o 34.`
        : `⚠️ ZIP code "${cleanZip}" is outside Florida. Florida ZIP codes begin with 32, 33, or 34.`,
      feedbackType: cleanZip.length === 5 ? 'error' : 'warning',
    };
  }

  // Incomplete (1 to 4 digits matching Florida prefix)
  if (cleanZip.length < 5) {
    return {
      isValid: false,
      isComplete: false,
      status: 'typing',
      feedbackMessage: isSpanish
        ? `Detectando código postal de Florida (${cleanZip}... faltan ${5 - cleanZip.length} dígitos)`
        : `Entering Florida ZIP code (${cleanZip}... ${5 - cleanZip.length} more digits needed)`,
      feedbackType: 'info',
    };
  }

  // Exactly 5 digits: Check against valid Florida numeric range (32003 - 34997)
  const zipNum = parseInt(cleanZip, 10);
  const prefix3 = cleanZip.slice(0, 3);
  const regionInfo = FLORIDA_PREFIX_REGIONS[prefix3];

  const isFloridaNumericRange = zipNum >= 32003 && zipNum <= 34997 && !!regionInfo;

  if (isFloridaNumericRange) {
    const regionName = isSpanish ? regionInfo.es : regionInfo.en;
    const suggestedCounty = suggestCountyFromZip(cleanZip);
    return {
      isValid: true,
      isComplete: true,
      status: 'valid_florida',
      region: regionName,
      cityName: regionInfo.city,
      suggestedCounty,
      feedbackMessage: isSpanish
        ? `✓ Ubicación confirmada en Florida: ${suggestedCounty ? `Condado de ${suggestedCounty} · ` : ''}${regionName} (ZIP: ${cleanZip})`
        : `✓ Verified Florida Location: ${suggestedCounty ? `${suggestedCounty} County · ` : ''}${regionName} (ZIP: ${cleanZip})`,
      feedbackType: 'success',
    };
  }

  // 5 digits but not in Florida range
  return {
    isValid: false,
    isComplete: true,
    status: 'out_of_state',
    feedbackMessage: isSpanish
      ? `⚠️ AHB Insurance cuenta con licencia exclusiva para residentes de Florida (NPN 21228432). El código ${cleanZip} no está en Florida.`
      : `⚠️ AHB Insurance is licensed exclusively in Florida (NPN 21228432). ZIP code ${cleanZip} is outside our Florida service area.`,
    feedbackType: 'error',
  };
}

/**
 * Validates a 4-digit birth year and calculates age-based coverage eligibility
 */
export function validateBirthYear(rawYear: string, isSpanish = false): {
  isValid: boolean;
  age?: number;
  eligibilityText?: string;
  feedbackMessage: string;
  feedbackType: 'info' | 'success' | 'warning' | 'error';
} {
  const cleanYear = rawYear.replace(/\D/g, '').slice(0, 4);
  const currentYear = new Date().getFullYear();

  if (!cleanYear) {
    return {
      isValid: false,
      feedbackMessage: isSpanish
        ? 'Ingrese su año de nacimiento de 4 dígitos (ej. 1958)'
        : 'Enter your 4-digit birth year (e.g. 1958)',
      feedbackType: 'info',
    };
  }

  if (cleanYear.length < 4) {
    return {
      isValid: false,
      feedbackMessage: isSpanish
        ? `Ingrese el año completo de 4 dígitos (${cleanYear})`
        : `Enter complete 4-digit year (${cleanYear})`,
      feedbackType: 'info',
    };
  }

  const yearNum = parseInt(cleanYear, 10);
  if (yearNum < 1910 || yearNum > currentYear - 16) {
    return {
      isValid: false,
      feedbackMessage: isSpanish
        ? `Por favor ingrese un año de nacimiento válido entre 1910 y ${currentYear - 18}.`
        : `Please enter a valid birth year between 1910 and ${currentYear - 18}.`,
      feedbackType: 'error',
    };
  }

  const age = currentYear - yearNum;
  let eligibility: string;

  if (age >= 64) {
    eligibility = isSpanish
      ? `✓ Edad ~${age}: Elegible para Medicare Suplementario (Medigap Plan G/N) y Medicare Advantage`
      : `✓ Age ~${age}: Eligible for Medicare Supplement (Plan G/N) & Advantage Plans`;
  } else if (age >= 50) {
    eligibility = isSpanish
      ? `✓ Edad ~${age}: Elegible para Gastos Finales / Entierro y Crecimiento de Retiro IUL`
      : `✓ Age ~${age}: Eligible for Final Expense Burial Coverage & Tax-Free IUL Growth`;
  } else {
    eligibility = isSpanish
      ? `✓ Edad ~${age}: Elegible para Seguro de Vida IUL libre de impuestos y protección familiar`
      : `✓ Age ~${age}: Eligible for Tax-Free IUL Life Insurance & Family Wealth Protection`;
  }

  return {
    isValid: true,
    age,
    eligibilityText: eligibility,
    feedbackMessage: eligibility,
    feedbackType: 'success',
  };
}
