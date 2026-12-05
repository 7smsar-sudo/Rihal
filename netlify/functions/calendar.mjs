// GET /api/calendar?origin=MCT&destination=IST&month=2026-12[&currency=usd][&direct=1]
// Returns the cheapest stored one-way fare for each departure day: { days: { "2026-12-01": 120, ... } }
import { json, apiCurrency, convert, iata, currency, baseParams, callTP } from '../lib/shared.mjs';

export default async (req) => {
  const token = process.env.TP_TOKEN;
  if (!token) return json({ error: 'no_token' }, 503);

  const q = new URL(req.url).searchParams;
  const origin = iata(q.get('origin'));
  const destination = iata(q.get('destination'));
  const month = /^\d{4}-\d{2}$/.test(q.get('month') || '') ? q.get('month') : null;
  if (!origin || !destination || !month) return json({ error: 'Check the airports and month' }, 400);
  const cur = currency(q.get('currency'));

  const p = baseParams(token);
  p.set('origin', origin);
  p.set('destination', destination);
  p.set('departure_at', month);
  p.set('group_by', 'departure_at');
  p.set('currency', apiCurrency(cur));
  p.set('direct', q.get('direct') === '1' ? 'true' : 'false');

  try {
    const j = await callTP('grouped_prices', p);
    const days = {};
    for (const [key, d] of Object.entries(j.data || {})) {
      const day = (d && d.departure_at ? d.departure_at : key).slice(0, 10);
      if (d && Number.isFinite(d.price) && day.startsWith(month)) {
        days[day] = Math.min(days[day] ?? Infinity, convert(d.price, cur));
      }
    }
    return json({ currency: cur, days }, 200, 1800);
  } catch (e) {
    return json({ error: e.message }, e.status || 502);
  }
};

export const config = { path: '/api/calendar' };
