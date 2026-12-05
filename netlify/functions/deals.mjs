// GET /api/deals?origin=MCT[&currency=usd]
// Cheapest destinations from one airport over the next two months (one fare per destination).
import { json, apiCurrency, convert, iata, currency, baseParams, callTP, bookingUrl } from '../lib/shared.mjs';

const month = (offset) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default async (req) => {
  const token = process.env.TP_TOKEN;
  if (!token) return json({ error: 'no_token' }, 503);

  const q = new URL(req.url).searchParams;
  const origin = iata(q.get('origin'));
  if (!origin) return json({ error: 'Check the airport' }, 400);
  const cur = currency(q.get('currency'));

  try {
    const best = new Map();
    for (const m of [month(0), month(1)]) {
      const p = baseParams(token);
      p.set('origin', origin);
      p.set('departure_at', m);
      p.set('unique', 'true');
      p.set('sorting', 'price');
      p.set('one_way', 'true');
      p.set('currency', apiCurrency(cur));
      p.set('limit', '40');
      const j = await callTP('prices_for_dates', p);
      for (const d of j.data || []) {
        if (!Number.isFinite(d.price) || !d.destination) continue;
        if ((d.departure_at || '').slice(0, 10) < new Date().toISOString().slice(0, 10)) continue;
        const prev = best.get(d.destination);
        if (!prev || convert(d.price, cur) < prev.price) {
          best.set(d.destination, {
            destination: d.destination,
            price: convert(d.price, cur),
            departAt: d.departure_at || '',
            airline: d.airline || '',
            stops: d.transfers ?? null,
            url: bookingUrl(d.link),
          });
        }
      }
    }
    const deals = [...best.values()].sort((a, b) => a.price - b.price).slice(0, 12);
    return json({ currency: cur, deals }, 200, 3600);
  } catch (e) {
    return json({ error: e.message }, e.status || 502);
  }
};

export const config = { path: '/api/deals' };
