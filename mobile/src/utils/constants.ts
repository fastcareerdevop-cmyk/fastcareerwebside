import { State, City } from 'country-state-city';
import { uniqueCities } from './citySearch';

const indianStates = State.getStatesOfCountry('IN');
export const STATE_CITY_MAP: Record<string, string[]> = {};

indianStates.forEach(state => {
  const cities = City.getCitiesOfState('IN', state.isoCode);
  STATE_CITY_MAP[state.name] = cities.map(c => c.name);
  if (!STATE_CITY_MAP[state.name].includes('Other')) {
    STATE_CITY_MAP[state.name].push('Other');
  }
});

// Explicit Business Mappings
if (STATE_CITY_MAP['Punjab']) {
  STATE_CITY_MAP['Punjab'] = [...new Set([...STATE_CITY_MAP['Punjab'], 'Chandigarh'])].sort();
}
if (STATE_CITY_MAP['Haryana']) {
  STATE_CITY_MAP['Haryana'] = [...new Set([...STATE_CITY_MAP['Haryana'], 'Chandigarh'])].sort();
}

export const STATES = Object.keys(STATE_CITY_MAP);
export const ALL_CITIES = Array.from(new Set(Object.values(STATE_CITY_MAP).flat())).sort();
// Lists shown in city dropdowns: one entry per city. STATE_CITY_MAP keeps every name for saved profiles.
export const CITY_OPTIONS = uniqueCities(ALL_CITIES);
export const CITY_OPTIONS_BY_STATE: Record<string, string[]> = Object.fromEntries(
  Object.entries(STATE_CITY_MAP).map(([state, cities]) => [state, uniqueCities(cities)])
);

export const TOP_CA_CITIES = [
  'Mumbai',
  'Delhi',
  'New Delhi',
  'Bengaluru',
  'Gurugram',
  'Gurgaon',
  'Noida',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Chennai',
  'Hyderabad',
  'Jaipur',
  'Indore',
  'Chandigarh',
  'Surat',
  'Vadodara',
  'Nagpur',
  'Lucknow',
  'Kanpur',
  'Coimbatore',
  'Ludhiana',
  'Bhopal',
  'Rajkot',
  'Navi Mumbai',
  'Thane',
  'Kochi'
];

export const ARTICLESHIP_CITIES = uniqueCities([
  ...TOP_CA_CITIES,
  ...ALL_CITIES
]);
export const YEARS = Array.from({length: new Date().getFullYear() - 1940 + 1}, (_, i) => String(new Date().getFullYear() - i));
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const BOARDS = ['CBSE', 'ICSE', 'State Board', 'Other'];
export const ATTEMPT_YEARS = ['Sept\'25', 'Jan\'26', 'May\'25', 'Nov\'24', 'May\'24', 'Nov\'23', 'May\'23', 'Nov\'22', 'May\'22', 'Nov\'21', 'May\'21', 'Nov\'20', 'May\'20'];
export const ATTEMPTS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];
export const RANKER_OPTIONS = [
  'No Rank',
  ...Array.from({ length: 50 }, (_, i) => String(i + 1))
];
export const PARTNER_OPTIONS = [
  '1 to 10',
  '11 to 20',
  '21 to 50',
  'Above 50'
];
export const PARTNERS_OPTIONS = PARTNER_OPTIONS;
export const YEARS_1970 = Array.from({ length: new Date().getFullYear() - 1940 + 1 }, (_, i) => String(new Date().getFullYear() - i));
export const EXPERIENCE_YEARS_OPTIONS = [
  '0-1 Year',
  '1-2 Years',
  '2-3 Years',
  '3-5 Years',
  '5-7 Years',
  '7-10 Years',
  '10-15 Years',
  '15-20 Years',
  '20+ Years',
];
export const NOTICE_PERIOD_OPTIONS = [
  'Immediate / Serving Notice',
  '15 Days',
  '30 Days',
  '45 Days',
  '60 Days',
  '90 Days',
  'Other'
];
export const CTC_OPTIONS = [
  '1 to 5 LPA',
  '5 to 10 LPA',
  '10 to 15 LPA',
  '15 to 20 LPA',
  '20 to 25 LPA',
  '25 to 30 LPA',
  '30 to 35 LPA',
  '35 to 40 LPA',
  '40 to 45 LPA',
  '45 to 50 LPA',
  '50 to 55 LPA',
  '55 to 60 LPA',
  '60 to 65 LPA',
  '65 to 70 LPA',
  '70 to 75 LPA',
  '75 to 80 LPA',
  '80 to 85 LPA',
  '85 to 90 LPA',
  '90 to 95 LPA',
  '95 LPA to 1 Cr',
  'Above 1 Cr'
];
export const NATURE_OF_WORK = [
  'Statutory Audit',
  'Internal Audit',
  'Tax Audit',
  'Corporate Finance',
  'Transfer Pricing',
  'Mergers and Acquisitions (M&A)',
  'International Taxation',
  'GST Compliance & Advisory',
  'Due Diligence',
  'Forensic Audit & Investigation',
  'Valuation Services',
  'Bank Audit (Concurrent / Statutory)',
  'Risk Advisory Services',
  'Information Systems (IS) Audit',
  'FEMA & RBI Compliances',
  'Financial Reporting & Ind AS Advisory',
  'Income Tax Return Filing & Assessment',
  'Insolvency & Bankruptcy (IBC)',
  'Other'
];

export const COLLEGES = ['ICAI', 'Delhi University', 'Mumbai University', 'Pune University', 'IGNOU', 'Other'];
export const PREFERRED_CAMPUS_CITIES = ['Mumbai', 'Kolkata', 'Delhi', 'South india'];
export const ARTICLESHIP_TYPES = ['Articleship', 'I.T. Training', 'Other'];

export const CA_FIRMS = [
  'Deloitte',
  'PwC (PricewaterhouseCoopers)',
  'EY (Ernst & Young)',
  'KPMG',
  'BDO India',
  'Grant Thornton India',
  'RSM India',
  'SS Kothari Mehta & Co.',
  'Lodha & Co.',
  'Sahni Natarajan & Bhal (SNB)',
  'Luthra & Luthra',
  'TR Chadha & Co.',
  'SP Chopra & Co.',
  'Haribhakti & Co.',
  'SCV & Co.',
  'Singhi & Co.',
  'Neeraj Bhagat & Co.',
  'Nangia & Co.',
  'Dewan PN Chopra & Co.',
  'Kirtane & Pandit LLP',
  'A. BAFNA & COMPANY',
  'AIYAR & CO',
  'ANEJA ASSOCIATES',
  'B S R & COMPANY/ KPMG',
  'BANSI S. MEHTA & CO.',
  'BATLIBOI & PUROHIT',
  'BDO - MZSK & ASSOCIATES',
  'BHUTA SHAH & CO',
  'BORKAR & MUZUMDAR',
  'BRAHMYA & CO.',
  'C C CHOKSI & CO. / A.F FERGUSON & CO./ DELOITTE HASKINS & SELLS',
  'C C CHOKSI & CO. LLP',
  'CHATURVEDI & SHAH',
  'CONTRACTOR NAYAK & KISHNADWALA',
  'D B DESAI & ASSOCIATES',
  'DALAL & SHAH',
  'DELOITTE HASKINS & SELLS',
  'ERNST & YOUNG/ SR BATLIBOI & CO.',
  'FORD-RHODES-PARKS & CO',
  'G.M. KAPADIA & CO.',
  'G.P. KAPADIA & CO.',
  'GSA & ASSOCIATES',
  'HARIBHAKTI & CO./ BDO INTERNATIONAL',
  'J.C. BHALLA & CO.',
  'K S AIYAR & CO.',
  'K.G. SOMANI & CO.',
  'KALANI & COMPANY',
  'KALYANIWALLA & MISTRY',
  'KHANDELWAL JAIN & CO.',
  'KHANNA & ANNANDAM',
  'KHIMJI KUNVERJI & CO',
  'KIRTANE AND PANDIT',
  'LB JHA & CO.',
  'LOVELOCK & LEWES/ PRICE WATERHOUSE COOPERS (PWC)',
  'M G BHANDARI',
  'M M NISSIM',
  'M.P.CHITALE & CO.',
  'M/S SHARMA GOEL & CO.',
  'MAHAJAN & AIBARA',
  'MALPANI & CO.',
  'MEHRA GOEL & CO.',
  'N A SHAH & CO.',
  'N.C.RAJAGOPAL & CO.',
  'N.M.RAIJI & CO.',
  'P.R.MEHRA & CO.',
  'R BHUPATHY & CO.',
  'R G N PRICE & CO.',
  'RAY AND RAY',
  'RSM & CO.',
  'S R BATLIBOI & CO.',
  'S. BHANDARI & CO.',
  'S. R. DINODIA & COMPANY',
  'S. R. GOYAL & CO.',
  'S. RAMANAND AIYAR & CO.',
  'S.C VASUDEVA & CO.',
  'S.N.DHAWAN & CO./ MAZARS',
  'S.P NAGRATH & CO.',
  'S.R. BATLIBOI & COMPANY/ ERNST & YOUNG (E&Y)',
  'SAHNI NATARAJAN & BEHL/ SNB',
  'SHARP & TANNAN',
  'SRIDHAR & SANTHANAM/ PKF SHRISHAR SANTHANAM',
  'SS KOTHARI MEHTA & CO./ SSKM',
  'SUDIT K. PAREKH & CO',
  'SURESH SURANA & ASSOCIATES',
  'T.R. CHADDHA & CO.',
  'THAKUR VAIDYANATH AIYAR & CO.',
  'UBEROI SOOD & KAPOOR',
  'V. SANKAR AIYAR & CO.',
  'V.K.DHINGRA & CO.',
  'VED JAIN & ASSOCIATES',
  'VERMA&VERMA ASSOCIATES',
  'WALKER CHANDIOK & COMPANY/ GRANT THORNTON (GT)',
  'Other'
];

const MONTH_ORDER: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

export const getLaterExamSession = (
  month1?: string,
  year1?: string | number,
  month2?: string,
  year2?: string | number
): { month: string; year: string } => {
  const y1 = parseInt(String(year1 || '0'), 10) || 0;
  const y2 = parseInt(String(year2 || '0'), 10) || 0;
  const m1 = MONTH_ORDER[(month1 || '').toLowerCase().trim()] || 0;
  const m2 = MONTH_ORDER[(month2 || '').toLowerCase().trim()] || 0;

  if (!y1 && y2) return { month: month2 || '', year: String(year2 || '') };
  if (!y2 && y1) return { month: month1 || '', year: String(year1 || '') };

  if (y1 > y2) return { month: month1 || '', year: String(year1 || '') };
  if (y2 > y1) return { month: month2 || '', year: String(year2 || '') };

  if (m2 > m1) return { month: month2 || '', year: String(year2 || year1 || '') };
  if (m1 > m2) return { month: month1 || '', year: String(year1 || year2 || '') };

  return {
    month: month2 || month1 || '',
    year: String(year2 || year1 || '')
  };
};
