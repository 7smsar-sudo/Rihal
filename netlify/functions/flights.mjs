// GET /api/flights?origin=MCT&destination=IST&depart=2026-12-20[&return=2026-12-27][&currency=usd][&direct=1]
// "depart"/"return" may be a full date or just a month (YYYY-MM).
import { json, apiCurrency, convert, iata, ymd, currency, baseParams, callTP, bookingUrl, AIRLINES } from '../lib/shared.mjs';

export default async (req) => {
  const token = process.env.TP_TOKEN;
  if (!token) return json({ error: 'no_token' }, 503);

  const q = new URL(req.url).searchParams;
  const origin = iata(q.get('origin'));
  const destination = iata(q.get('destination'));
  const depart = ymd(q.get('depart'));
  const ret = q.get('return') ? ymd(q.get('return')) : '';
  if (!origin || !destination || !depart || ret === null) return json({ error: 'Check the airports and dates' }, 400);
  const cur = currency(q.get('currency'));

  const p = baseParams(token);
  p.set('origin', origin);
  p.set('destination', destination);
  p.set('departure_at', depart);
  if (ret) p.set('return_at', ret);
  p.set('currency', apiCurrency(cur));
  p.set('sorting', 'price');
  p.set('direct', q.get('direct') === '1' ? 'true' : 'false');
  p.set('one_way', 'false'); // ask for several offers, not just one
  p.set('limit', '50');

  try {
    const j = await callTP('prices_for_dates', p);
    const deals = (j.data || [])
      .filter((d) => Number.isFinite(d.price))
      .map((d) => ({
        price: convert(d.price, cur),
        airline: d.airline || '',
        airlineName: AIRLINES[d.airline] || d.airline || '',
        flightNumber: d.flight_number || '',
        departAt: d.departure_at || '',
        returnAt: d.return_at || '',
        stops: d.transfers ?? null,
        backStops: d.return_transfers ?? null,
        duration: d.duration || null,
        durationTo: d.duration_to || null,
        durationBack: d.duration_back || null,
        originAirport: d.origin_airport || d.origin || '',
        destinationAirport: d.destination_airport || d.destination || '',
        url: bookingUrl(d.link),
      }));
    return json({ currency: cur, deals }, 200, 600);
  } catch (e) {
    return json({ error: e.message }, e.status || 502);
  }
};

export const config = { path: '/api/flights' };
