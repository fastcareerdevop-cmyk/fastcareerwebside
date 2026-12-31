// Names that mean the same city. The first name present in a list is the one shown.
const SAME_CITY: string[][] = [
  ['Delhi', 'New Delhi', 'Central Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi',
    'North East Delhi', 'North West Delhi', 'South East Delhi', 'South West Delhi'],
  ['Mumbai', 'Bombay', 'Mumbai Suburban', 'Mumbai City', 'Sion, Mumbai'],
  ['Pune', 'Poona', 'Hadapsar, Pune'],
  ['Bengaluru', 'Bangalore', 'Bangalore Urban', 'Bangalore Rural'],
  ['Gurugram', 'Gurgaon'],
  ['Kochi', 'Cochin'],
  ['Prayagraj', 'Prayagraj (Allahabad)', 'Allahabad'],
  ['Kolkata', 'Calcutta'],
  ['Chennai', 'Madras'],
  ['Mysuru', 'Mysore'],
  ['Vadodara', 'Baroda'],
];

const REGION_SUFFIX = / (district|division|city)$/i;
const groupByName = new Map(SAME_CITY.flatMap(group =>
  group.map((name): [string, string[]] => [name.toLowerCase(), group])));
const namesFor = (city: string) => groupByName.get(city.toLowerCase()) ?? [city];

/** Finds the single list entry for a city name, including old names and districts. */
export const resolveCity = (cities: string[], name: string): string | undefined => {
  const query = name.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!query) return undefined;
  const find = (value: string) => cities.find(city => city.toLowerCase() === value.toLowerCase());
  const lookup = (value: string) => {
    for (const candidate of groupByName.get(value) ?? [value]) {
      const match = find(candidate);
      if (match) return match;
    }
    return undefined;
  };
  return (REGION_SUFFIX.test(query) ? lookup(query.replace(REGION_SUFFIX, '')) : undefined) ?? lookup(query);
};

/** Keeps one entry per city. Entries without a matching main city are left as they are. */
export const uniqueCities = (cities: string[]): string[] => {
  const byName = new Map<string, string>();
  for (const city of cities) {
    if (!byName.has(city.toLowerCase())) byName.set(city.toLowerCase(), city);
  }
  return [...byName.values()].filter(city => {
    const base = city.toLowerCase().replace(REGION_SUFFIX, '');
    if (base !== city.toLowerCase() && byName.has(base)) return false;
    const shown = namesFor(city).find(name => byName.has(name.toLowerCase()));
    return !shown || shown.toLowerCase() === city.toLowerCase();
  });
};

/** A complete city name returns only that city; a partial name returns suggestions. */
export const searchCities = (cities: string[], search: string): string[] => {
  const query = search.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!query) return cities;
  const exact = resolveCity(cities, query);
  if (exact) return [exact];
  const matches = cities.filter(city => namesFor(city).some(name => name.toLowerCase().includes(query)));
  const startsWithQuery = (city: string) => namesFor(city).some(name => name.toLowerCase().startsWith(query));
  return [...matches.filter(startsWithQuery), ...matches.filter(city => !startsWithQuery(city))];
};
