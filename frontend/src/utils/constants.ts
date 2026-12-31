import { STATE_CITY_MAP } from './indianCitiesData';
import { uniqueCities } from './citySearch';

export { STATE_CITY_MAP };
export const STATES = Object.keys(STATE_CITY_MAP);
export const ALL_CITIES = Array.from(new Set(Object.values(STATE_CITY_MAP).flat())).sort();
// Lists shown in city dropdowns: one entry per city. STATE_CITY_MAP keeps every name for saved profiles.
export const CITY_OPTIONS = uniqueCities(ALL_CITIES);
export const CITY_OPTIONS_BY_STATE: Record<string, string[]> = Object.fromEntries(
  Object.entries(STATE_CITY_MAP).map(([state, cities]) => [state, uniqueCities(cities)])
);

export const TOP_CA_CITIES_BY_STATE: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
  'Delhi': ['Delhi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur', 'Ujjain'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Noida', 'Prayagraj', 'Varanasi'],
  'Karnataka': ['Bengaluru', 'Mangaluru', 'Mysuru', 'Hubballi', 'Belagavi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Nellore'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Karnal', 'Ambala'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kottayam'],
  'Bihar': ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur'],
  'Chhattisgarh': ['Raipur', 'Bilaspur', 'Bhilai', 'Durg', 'Korba'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Haldwani', 'Roorkee', 'Rishikesh'],
  'Assam': ['Guwahati', 'Dibrugarh', 'Silchar', 'Jorhat', 'Tezpur'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Baddi'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda'],
  'Jammu and Kashmir': ['Jammu', 'Srinagar', 'Udhampur', 'Anantnag', 'Baramulla'],
  'Chandigarh': ['Chandigarh', 'Mohali', 'Panchkula', 'Zirakpur', 'Kharar'],
  'Tripura': ['Agartala', 'Dharmanagar', 'Udaipur', 'Kailashahar', 'Belonia'],
  'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongpoh', 'Williamnagar'],
  'Manipur': ['Imphal', 'Churachandpur', 'Thoubal', 'Kakching', 'Ukhrul'],
  'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib'],
  'Sikkim': ['Gangtok', 'Namchi', 'Geyzing', 'Mangan', 'Rangpo'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro'],
  'Puducherry': ['Puducherry', 'Karaikal', 'Ozhukarai', 'Mahe', 'Yanam'],
  'Andaman and Nicobar Islands': ['Port Blair', 'Bamboo Flat', 'Garacharma', 'Prothrapur', 'Dollygunj']
};

export const TOP_CA_CITIES = Array.from(new Set([
  ...Object.values(TOP_CA_CITIES_BY_STATE).flat(),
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
]));

export const ARTICLESHIP_CITIES = uniqueCities([
  ...TOP_CA_CITIES,
  ...ALL_CITIES
]);
export const YEARS = Array.from({length: new Date().getFullYear() - 1940 + 1}, (_, i) => String(new Date().getFullYear() - i));
export const YEARS_1970 = Array.from({length: new Date().getFullYear() - 1940 + 1}, (_, i) => String(new Date().getFullYear() - i));
export const EXPERIENCE_YEARS_OPTIONS = [
  '0-1 Year',
  '1-2 Years',
  '2-3 Years',
  '3-5 Years',
  '5-7 Years',
  '7-10 Years',
  '10-15 Years',
  '15-20 Years',
  '20+ Years'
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
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const BOARDS = ['CBSE', 'ICSE', 'State Board'];
export const ATTEMPT_YEARS = ['Sept\'25', 'Jan\'26', 'May\'25', 'Nov\'24', 'May\'24', 'Nov\'23', 'May\'23', 'Nov\'22', 'May\'22', 'Nov\'21', 'May\'21', 'Nov\'20', 'May\'20'];
export const ATTEMPTS = Array.from({ length: 50 }, (_, i) => String(i + 1));
export const CA_EXAM_MONTHS = ['Jan', 'May', 'Sep', 'Nov'];
export const RANKER_OPTIONS = [
  'No Rank',
  ...Array.from({ length: 50 }, (_, i) => String(i + 1))
];
export const PARTNER_OPTIONS = [
  '1',
  '2-5',
  '5-10',
  '10-15',
  '15-20',
  'Greater than 20'
];
export const PARTNERS_OPTIONS = PARTNER_OPTIONS;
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

export const COLLEGES = [
  'ICAI',
  'IGNOU',
  'Delhi University',
  'Mumbai University',
  'Pune University',
  'Shri Ram College of Commerce (SRCC) — Delhi',
  'Hindu College — Delhi',
  'Lady Shri Ram College for Women — Delhi',
  'Hansraj College — Delhi',
  'Ramjas College — Delhi',
  'Sri Venkateswara College — Delhi',
  'Kirori Mal College — Delhi',
  'Shaheed Bhagat Singh College — Delhi',
  'Deen Dayal Upadhyaya College — Delhi',
  'Sri Guru Gobind Singh College of Commerce — Delhi',
  'Gargi College — Delhi',
  'Jesus and Mary College — Delhi',
  'Maitreyi College — Delhi',
  'Delhi College of Arts and Commerce — Delhi',
  'Atma Ram Sanatan Dharma College — Delhi',
  'Maharaja Agrasen College — Delhi',
  'College of Vocational Studies — Delhi',
  'Indraprastha College for Women — Delhi',
  'Janki Devi Memorial College — Delhi',
  'Amity University — Noida',
  'Narsee Monjee College of Commerce and Economics — Mumbai',
  'H.R. College of Commerce and Economics — Mumbai',
  'R.A. Podar College of Commerce and Economics — Mumbai',
  'St. Xavier\'s College — Mumbai',
  'Mithibai College — Mumbai',
  'Jai Hind College — Mumbai',
  'K.P.B. Hinduja College of Commerce — Mumbai',
  'Sydenham College of Commerce and Economics — Mumbai',
  'SIES College of Commerce and Economics — Mumbai',
  'Wilson College — Mumbai',
  'Symbiosis College of Arts and Commerce — Pune',
  'Brihan Maharashtra College of Commerce — Pune',
  'Ness Wadia College of Commerce — Pune',
  'Modern College of Arts Science and Commerce — Pune',
  'Fergusson College — Pune',
  'Loyola College — Chennai',
  'Madras Christian College — Chennai',
  'Stella Maris College — Chennai',
  'Ethiraj College for Women — Chennai',
  'Women\'s Christian College — Chennai',
  'Presidency College — Chennai',
  'DG Vaishnav College — Chennai',
  'PSG College of Arts and Science — Coimbatore',
  'Sri Krishna Arts and Science College — Coimbatore',
  'Hindusthan College of Arts and Science — Coimbatore',
  'Christ University — Bengaluru',
  'St. Joseph\'s College of Commerce — Bengaluru',
  'Mount Carmel College — Bengaluru',
  'M.S. Ramaiah College of Arts, Science and Commerce — Bengaluru',
  'Jyoti Nivas College — Bengaluru',
  'Kristu Jayanti College — Bengaluru',
  'Jain University — Bengaluru',
  'NMAM Institute of Technology — Nitte',
  'KLE Society\'s S. Nijalingappa College — Bengaluru',
  'SDM College of Business Management — Mangaluru',
  'St. Xavier\'s College — Kolkata',
  'Goenka College of Commerce and Business Administration — Kolkata',
  'The Bhawanipur Education Society College — Kolkata',
  'Heramba Chandra College — Kolkata',
  'Scottish Church College — Kolkata',
  'Asutosh College — Kolkata',
  'Seth Anandram Jaipuria College — Kolkata',
  'Maulana Azad College — Kolkata',
  'Dinabandhu Andrews College — Kolkata',
  'Surendranath College — Kolkata',
  'H.L. College of Commerce — Ahmedabad',
  'St. Xavier\'s College — Ahmedabad',
  'M.S. University of Baroda — Vadodara',
  'Sardar Patel University — Vallabh Vidyanagar',
  'Nirma University — Ahmedabad',
  'HL Institute of Commerce — Ahmedabad',
  'Saurashtra University — Rajkot',
  'The Maharaja Sayajirao University Faculty of Commerce — Vadodara',
  'Veer Narmad South Gujarat University — Surat',
  'Ahmedabad University — Ahmedabad',
  'St. Paul\'s Institute of Professional Studies — Indore',
  'Shri Vaishnav Institute of Management — Indore',
  'Prestige Institute of Management and Research — Indore',
  'Devi Ahilya Vishwavidyalaya — Indore',
  'Institute of Management Studies, DAVV — Indore',
  'The Bhopal School of Social Sciences — Bhopal',
  'Career College — Bhopal',
  'Jai Narain Vyas University — Jodhpur',
  'University Commerce College, University of Rajasthan — Jaipur',
  'St. Xavier\'s College — Jaipur',
  'Nizam College — Hyderabad',
  'Bhavan\'s Vivekananda College — Secunderabad',
  'St. Joseph\'s Degree and PG College — Hyderabad',
  'Loyola Academy — Secunderabad',
  'AV College of Arts, Science and Commerce — Hyderabad',
  'Banaras Hindu University — Varanasi',
  'University of Lucknow — Lucknow',
  'Isabella Thoburn College — Lucknow',
  'Christ Church College — Kanpur',
  'Goswami Ganesh Dutta Sanatan Dharma College — Chandigarh',
  'MCM DAV College for Women — Chandigarh',
  'St. Bede\'s College — Shimla',
  'St. Joseph\'s College — Tiruchirappalli',
  'Madras School of Economics — Chennai',
  'St. Aloysius (Deemed to be University) — Mangaluru',
  'Other'
];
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

export const EMPTY_CA_EXAM = {
  bothGroups1stAttempt: false,
  group1Attempts: '',
  group1Month: '',
  group1Year: '',
  group2Attempts: '',
  group2Month: '',
  group2Year: '',
  ranker: '',
  completionSessionMonth: '',
  completionSessionYear: '',
};

/**
 * Keeps Group II in step with "Both Groups - 1st Attempt" and sets completion to the later group.
 * Completion stays empty until the month and year of both groups are known. Older records that
 * hold only a completion session keep it.
 */
export const withDerivedExamFields = <T extends typeof EMPTY_CA_EXAM>(exam: T): T => {
  const next = { ...exam };
  if (next.bothGroups1stAttempt) {
    next.group1Attempts = '1';
    next.group2Attempts = '1';
    next.group2Month = next.group1Month;
    next.group2Year = next.group1Year;
  }
  const groupDates = [next.group1Month, next.group1Year, next.group2Month, next.group2Year];
  if (!groupDates.some(Boolean)) return next;

  const later = groupDates.every(Boolean)
    ? getLaterExamSession(next.group1Month, next.group1Year, next.group2Month, next.group2Year)
    : { month: '', year: '' };
  next.completionSessionMonth = later.month;
  next.completionSessionYear = later.year;
  return next;
};

interface ExamSessions {
  group1Month: string;
  group1Year: string;
  group2Month: string;
  group2Year: string;
}

const sessionOrder = (month: string, year: string) =>
  (parseInt(year, 10) || 0) * 12 + (MONTH_ORDER[month.toLowerCase()] || 0);

/** Checks the order Class 12th -> CA Inter -> CA Final. Unselected values are skipped. */
export const getCaExamOrderErrors = (class12Year: string, inter: ExamSessions, final: ExamSessions) => {
  const errors: { caInterOrder?: string; caFinalOrder?: string } = {};
  const interDone = getLaterExamSession(inter.group1Month, inter.group1Year, inter.group2Month, inter.group2Year);
  const finalDone = getLaterExamSession(final.group1Month, final.group1Year, final.group2Month, final.group2Year);

  if (class12Year && [inter.group1Year, inter.group2Year].some(y => y && Number(y) <= Number(class12Year))) {
    errors.caInterOrder = `CA Inter year must be after your Class 12th passing year (${class12Year}).`;
  }

  if (interDone.month && interDone.year) {
    const interOrder = sessionOrder(interDone.month, interDone.year);
    const early = [
      { name: 'Group I', month: final.group1Month, year: final.group1Year },
      { name: 'Group II', month: final.group2Month, year: final.group2Year },
    ].filter(g => g.month && g.year && sessionOrder(g.month, g.year) <= interOrder);

    if (early.length > 0) {
      errors.caFinalOrder = `CA Final ${early.map(g => g.name).join(' and ')} must be after your CA Inter completion (${interDone.month} ${interDone.year}).`;
    } else if (final.group1Year && final.group2Year && Number(finalDone.year) <= Number(interDone.year)) {
      errors.caFinalOrder = `CA Final completion year must be after your CA Inter completion year (${interDone.year}).`;
    }
  }
  return errors;
};

export const getBackendUrl = (): string => {
  // When running in production on fast-india.com or any non-localhost custom domain (like Hostinger)
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && !window.location.hostname.includes('vercel.app')) {
    return window.location.origin;
  }

  let url = (import.meta as any).env?.VITE_API_URL;
  if (url && typeof url === 'string' && url.trim() && url !== 'undefined') {
    url = url.trim().replace(/\/+$/, '');
    if (url.includes('fastcareer.onrender.com')) {
      url = url.replace('fastcareer.onrender.com', 'fastcareerwebside.onrender.com');
    }
    return url;
  }

  return 'https://fastcareerwebside.onrender.com';
};

export const BACKEND_URL = getBackendUrl();
export const API_BASE_URL = `${BACKEND_URL}/api`;

