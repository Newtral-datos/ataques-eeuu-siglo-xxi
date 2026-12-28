export type Party = 'republican' | 'democrat';

export interface President {
  id: string;
  name: string;
  /** Short form used in tight spaces (charts, chips). */
  shortName: string;
  period: string;
  image: string;
  countries: string[];
  party: Party;
}

/**
 * Party colours come in two slots:
 *  - fill: solid areas — chart bars, struck countries on the map
 *  - text: darkened so small type keeps AA contrast against the paper
 */
export const partyColors: Record<Party, { fill: string; text: string }> = {
  republican: { fill: '#e91d0e', text: '#b3170b' },
  democrat: { fill: '#0044aa', text: '#003a91' }
};

/**
 * Country registry, keyed by the Spanish name used in `President.countries`.
 *  - en:   name as it appears in static/world.json (for geometry matching only)
 *  - abbr: three-letter tag built from the Spanish name, not the ISO code, so
 *          the reader sees SIR for Siria and FIL for Filipinas rather than
 *          SYR and PHL. All fifteen are distinct; IRK/IRN keep Irak and Irán
 *          apart.
 */
export const countries: Record<string, { en: string; abbr: string }> = {
  'Afganistán': { en: 'Afghanistan', abbr: 'AFG' },
  'Cuba': { en: 'Cuba', abbr: 'CUB' },
  'Etiopía': { en: 'Ethiopia', abbr: 'ETI' },
  'Filipinas': { en: 'Philippines', abbr: 'FIL' },
  'Irak': { en: 'Iraq', abbr: 'IRK' },
  'Irán': { en: 'Iran', abbr: 'IRN' },
  'Kenia': { en: 'Kenya', abbr: 'KEN' },
  'Libia': { en: 'Libya', abbr: 'LIB' },
  'Nigeria': { en: 'Nigeria', abbr: 'NIG' },
  'Pakistán': { en: 'Pakistan', abbr: 'PAK' },
  'Siria': { en: 'Syria', abbr: 'SIR' },
  'Somalia': { en: 'Somalia', abbr: 'SOM' },
  'Venezuela': { en: 'Venezuela', abbr: 'VEN' },
  'Yemen': { en: 'Yemen', abbr: 'YEM' },
  'Yibuti': { en: 'Djibouti', abbr: 'YIB' }
};

export const presidents: President[] = [
  {
    id: 'bush',
    name: 'George W. Bush',
    shortName: 'Bush',
    period: '2001-2009',
    image: 'https://live.staticflickr.com/65535/55124073692_95fa3dd838_n.jpg',
    countries: ['Afganistán', 'Irak', 'Yemen', 'Kenia', 'Siria', 'Pakistán', 'Somalia', 'Etiopía', 'Filipinas', 'Yibuti'],
    party: 'republican'
  },
  {
    id: 'obama',
    name: 'Barack Obama',
    shortName: 'Obama',
    period: '2009-2017',
    image: 'https://live.staticflickr.com/65535/55125195969_47afdd89d7_n.jpg',
    countries: ['Afganistán', 'Irak', 'Yemen', 'Siria', 'Nigeria', 'Pakistán', 'Somalia', 'Libia'],
    party: 'democrat'
  },
  {
    id: 'trump1',
    name: 'Donald Trump',
    shortName: 'Trump I',
    period: '2017-2021',
    image: 'https://live.staticflickr.com/65535/55125344785_1e1f455326_n.jpg',
    countries: ['Irak'],
    party: 'republican'
  },
  {
    id: 'biden',
    name: 'Joe Biden',
    shortName: 'Biden',
    period: '2021-2025',
    image: 'https://live.staticflickr.com/65535/55124060927_38e1c8b82b_n.jpg',
    countries: ['Afganistán', 'Irak', 'Yemen', 'Siria', 'Somalia'],
    party: 'democrat'
  },
  {
    id: 'trump2',
    name: 'Donald Trump',
    shortName: 'Trump II',
    period: '2025-actualidad',
    image: 'https://live.staticflickr.com/65535/55124073697_01fd6efa07_n.jpg',
    countries: ['Irak', 'Yemen', 'Siria', 'Nigeria', 'Somalia', 'Irán', 'Venezuela', 'Cuba'],
    party: 'republican'
  }
];

/** Every country struck at least once, ordered by how many mandates struck it. */
export const allCountries: string[] = Object.keys(countries).sort((a, b) => {
  const diff = mandateCount(b) - mandateCount(a);
  return diff !== 0 ? diff : a.localeCompare(b, 'es');
});

/** How many of the five mandates struck a given country. */
export function mandateCount(country: string): number {
  return presidents.filter((p) => p.countries.includes(country)).length;
}

/**
 * Tight-space form of a mandate's dates. "2025-actualidad" is fifteen
 * monospaced characters and does not fit a phone-width card; the map caption
 * has room for the long form and keeps it.
 */
export function shortPeriod(period: string): string {
  return period.replace('actualidad', 'hoy');
}

export function abbr(country: string): string {
  return countries[country]?.abbr ?? country.slice(0, 3).toUpperCase();
}

export function englishName(country: string): string {
  return countries[country]?.en ?? country;
}

export interface Operation {
  /** Spanish country name, matching a key of `countries`. */
  country: string;
  operation: string;
  years: string;
}

/**
 * Operations per mandate, recovered verbatim from the deployed gh-pages bundle
 * (commit a685e9b) — this text was only ever published, never committed to
 * source. Wording is left exactly as written; see the notes in the handover
 * about the entries that look like typos.
 */
export const operations: Record<string, Operation[]> = {
  bush: [
    { country: 'Afganistán', operation: 'Guerra en Afganistán', years: '2001-2022' },
    { country: 'Afganistán', operation: 'Operación Libertad Duradera Fase 1', years: '2001-2003' },
    { country: 'Filipinas', operation: 'Operación Águila Libre', years: '2002' },
    { country: 'Pakistán', operation: 'Asistencia de EEUU a Pakistán', years: '2002-2005' },
    { country: 'Yibuti', operation: 'Operación Libertad Duradera - Cuerno de África', years: '2002-2006' },
    { country: 'Etiopía', operation: 'Operación Libertad Duradera - Cuerno de África', years: '2003-2015' },
    { country: 'Irak', operation: 'Operación Libertad Iraquí', years: '2003-2011' },
    { country: 'Kenia', operation: 'Operación Libertad Duradera - Cuerno de África', years: '2004-presente' },
    { country: 'Siria', operation: 'Choque fronterizo con Siria', years: '2004' },
    { country: 'Pakistán', operation: 'Ataques con drones en Pakistán', years: '2005' },
    { country: 'Pakistán', operation: 'Ataques con drones en Waziristán', years: '2005-2006' },
    { country: 'Siria', operation: 'Choques fronterizos con Irak', years: '2005' },
    { country: 'Yemen', operation: 'Misión antiterrorista/drones', years: '2005-presente' },
    { country: 'Pakistán', operation: 'Ataques con drones (campaña)', years: '2006-2010' },
    { country: 'Somalia', operation: 'Apoyo a AMISOM', years: '2006-2008' },
    { country: 'Pakistán', operation: 'Violación del espacio aéreo', years: '2008' },
    { country: 'Pakistán', operation: 'Ataques con drones en Waziristán (cont.)', years: '2008-2009' },
    { country: 'Siria', operation: 'Redada de Abu Kamal', years: '2008' },
    { country: 'Somalia', operation: 'Ataque a base de Al-Qaeda', years: '2008' },
  ],
  obama: [
    { country: 'Yemen', operation: 'Ataques con misiles de crucero Al-Majalah', years: '2009' },
    { country: 'Pakistán', operation: 'Choque fronterizo', years: '2010' },
    { country: 'Libia', operation: 'Operación Amanecer de la Odisea', years: '2011' },
    { country: 'Somalia', operation: 'Misión de rescate de rehenes', years: '2012' },
    { country: 'Nigeria', operation: 'Operación Escudo de Junípero', years: '2013-presente' },
    { country: 'Irak', operation: 'Operación Determinación Inherente', years: '2014-presente' },
    { country: 'Siria', operation: 'Intervención en guerra civil siria', years: '2014-2019' },
    { country: 'Afganistán', operation: 'Operación Centinela de la Libertad', years: '2015-presente' },
    { country: 'Yemen', operation: 'Ataques con misiles de crucero', years: '2016' },
  ],
  trump1: [
    { country: 'Irak', operation: 'Protección de Embajada de Bagdad tras ataques con misiles a milicias', years: '2019-2020' },
  ],
  biden: [
    { country: 'Afganistán', operation: 'Ataque con drones', years: '2022' },
    { country: 'Siria', operation: 'Operación en Siria', years: '2022' },
    { country: 'Irak', operation: 'Ataques a grupos pro iraníes', years: '2023' },
    { country: 'Somalia', operation: 'Operación contra el terrorismo', years: '2023' },
    { country: 'Yemen', operation: 'Ataques aéreos contra los hutíes', years: '2024' },
  ],
  trump2: [
    { country: 'Irak', operation: 'Operación contra ISIS', years: '2025' },
    { country: 'Irán', operation: 'Ataque a infraestructuras críticas de Irán', years: '2025' },
    { country: 'Nigeria', operation: 'Operación contra ISIS', years: '2025' },
    { country: 'Siria', operation: 'Operación contra ISIS', years: '2025-2026' },
    { country: 'Somalia', operation: 'Operación contra el terrorismo', years: '2025' },
    { country: 'Yemen', operation: 'Operation contra hutíes', years: '2025' },
    { country: 'Cuba', operation: 'Ataque contra el programa ofensivo de drones y misiles', years: '2026' },
    { country: 'Irán', operation: 'Guerra contra Irán', years: '2026' },
    { country: 'Venezuela', operation: 'Operación contra Maduro', years: '2026' },
  ],
};

/** Operations a given mandate carried out in a given country, in date order. */
export function operationsFor(presidentId: string, country: string): Operation[] {
  return (operations[presidentId] ?? []).filter((o) => o.country === country);
}

/** Total operations recorded for a mandate. */
export function operationCount(presidentId: string): number {
  return (operations[presidentId] ?? []).length;
}
