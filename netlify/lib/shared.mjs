// Shared helpers for the price functions. Your Travelpayouts token stays here on the server.
export const API = 'https://api.travelpayouts.com/aviasales/v3/';
export const CURRENCIES = ['omr', 'usd', 'eur', 'gbp', 'aed'];

// The Omani rial is pegged to the US dollar (1 OMR = 2.6008 USD), so OMR prices are
// fetched in USD and converted at the fixed peg rate.
const USD_TO_OMR = 0.3845;
export const apiCurrency = (c) => (c === 'omr' ? 'usd' : c);
export const convert = (price, c) => (c === 'omr' ? Math.round(price * USD_TO_OMR) : price);

export const json = (body, status = 200, cacheSeconds = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheSeconds ? `public, max-age=${cacheSeconds}` : 'no-store',
    },
  });

export const iata = (v) => (/^[A-Za-z]{3}$/.test(v || '') ? v.toUpperCase() : null);
export const ymd = (v) => (/^\d{4}-\d{2}(-\d{2})?$/.test(v || '') ? v : null);
export const currency = (v) => (CURRENCIES.includes((v || '').toLowerCase()) ? v.toLowerCase() : 'omr');

export function baseParams(token) {
  const p = new URLSearchParams({ token });
  if (process.env.TP_MARKET) p.set('market', process.env.TP_MARKET);
  return p;
}

export async function callTP(endpoint, params) {
  const r = await fetch(API + endpoint + '?' + params, { headers: { 'Accept-Encoding': 'gzip, deflate' } });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.success === false) {
    const err = new Error((j && j.error) || `Price service error ${r.status}`);
    err.status = r.status === 401 ? 401 : 502;
    throw err;
  }
  return j;
}

// Turn the API's relative "link" into a full Aviasales URL with your affiliate marker.
export function bookingUrl(link) {
  if (!link || typeof link !== 'string' || !link.startsWith('/')) return '';
  let url = 'https://www.aviasales.com' + link;
  const marker = process.env.TP_MARKER;
  if (marker) url += (url.includes('?') ? '&' : '?') + 'marker=' + encodeURIComponent(marker);
  return url;
}

// Friendly names for airlines common on Gulf routes; unknown codes show as the code.
export const AIRLINES = {
  WY: 'Oman Air', OV: 'SalamAir', EK: 'Emirates', FZ: 'flydubai', EY: 'Etihad', G9: 'Air Arabia',
  '3L': 'Air Arabia Abu Dhabi', QR: 'Qatar Airways', GF: 'Gulf Air', KU: 'Kuwait Airways', J9: 'Jazeera Airways',
  SV: 'Saudia', XY: 'flynas', F3: 'flyadeal', TK: 'Turkish Airlines', PC: 'Pegasus', AJ: 'AJet', MS: 'EgyptAir',
  RJ: 'Royal Jordanian', ME: 'Middle East Airlines', AI: 'Air India', IX: 'Air India Express', '6E': 'IndiGo',
  SG: 'SpiceJet', PK: 'PIA', PA: 'airblue', '9P': 'Fly Jinnah', BG: 'Biman', UL: 'SriLankan', BA: 'British Airways',
  LH: 'Lufthansa', AF: 'Air France', KL: 'KLM', LX: 'Swiss', OS: 'Austrian', AZ: 'ITA Airways', W6: 'Wizz Air',
  FR: 'Ryanair', U2: 'easyJet', SQ: 'Singapore Airlines', TG: 'Thai Airways', MH: 'Malaysia Airlines', AK: 'AirAsia',
  D7: 'AirAsia X', CX: 'Cathay Pacific', ET: 'Ethiopian', KQ: 'Kenya Airways', A3: 'Aegean', HY: 'Uzbekistan Airways',
  KC: 'Air Astana', J2: 'Azerbaijan Airlines', A9: 'Georgian Airways', '6S': 'SaudiGulf', XQ: 'SunExpress',
};
