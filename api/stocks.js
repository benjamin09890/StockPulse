// Funkcja serwerowa Vercela: ostatni kurs zamknięcia akcji i ETF-ów ze Stooq, przeliczony na PLN.
// Użycie: /api/stocks?symbols=pko.pl:PLN,spy.us:USD
// Opcjonalnie: zmienna środowiskowa STOOQ_API_KEY (darmowy klucz ze strony stooq.com).
// Bez niej funkcja próbuje pobrać dane bez klucza; jeśli Stooq odrzuci zapytanie, ustaw klucz.

const FX = { PLN: null, USD: 'usdpln', EUR: 'eurpln', GBP: 'gbppln', GBX: 'gbppln' };

function ymd(d) {
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

async function lastClose(sym, key) {
  const to = new Date();
  const from = new Date(Date.now() - 14 * 86400000);
  const url =
    'https://stooq.com/q/d/l/?s=' + encodeURIComponent(sym) +
    '&i=d&d1=' + ymd(from) + '&d2=' + ymd(to) +
    (key ? '&apikey=' + encodeURIComponent(key) : '');
  const r = await fetch(url);
  const text = (await r.text()).trim();
  if (/exceeded the daily hits limit/i.test(text)) throw new Error('limit_dzienny');
  const lines = text.split(/\r?\n/);
  if (!/^date,/i.test(lines[0])) throw new Error(r.ok ? 'zla_odpowiedz' : 'http_' + r.status);
  if (lines.length < 2) throw new Error('brak_notowan');
  const ci = lines[0].toLowerCase().split(',').indexOf('close');
  const last = lines[lines.length - 1].split(',');
  const price = parseFloat(last[ci]);
  if (ci < 0 || !isFinite(price)) throw new Error('brak_notowan');
  return { price, date: last[0] };
}

module.exports = async function handler(req, res) {
  const key = process.env.STOOQ_API_KEY || '';

  const raw = String((req.query && req.query.symbols) || '');
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const parts = s.split(':');
      return { sym: parts[0].toLowerCase(), cur: (parts[1] || 'PLN').toUpperCase() };
    });

  const valid =
    items.length > 0 &&
    items.length <= 15 &&
    items.every((i) => /^[a-z0-9.^_-]{1,24}$/.test(i.sym) && Object.prototype.hasOwnProperty.call(FX, i.cur));
  if (!valid) {
    res.status(400).json({ error: 'niepoprawne_symbole' });
    return;
  }

  try {
    const fxSyms = [...new Set(items.map((i) => FX[i.cur]).filter(Boolean))];
    const stockSyms = [...new Set(items.map((i) => i.sym))];

    const stockRes = await Promise.allSettled(stockSyms.map((s) => lastClose(s, key)));
    const fxRes = await Promise.allSettled(fxSyms.map((s) => lastClose(s, key)));
    const stock = {};
    stockSyms.forEach((s, i) => { stock[s] = stockRes[i]; });
    const fx = {};
    fxSyms.forEach((s, i) => { fx[s] = fxRes[i]; });

    const prices = {};
    const errors = {};
    items.forEach((i) => {
      const k = i.sym + ':' + i.cur;
      const sr = stock[i.sym];
      if (sr.status !== 'fulfilled') { errors[k] = sr.reason.message; return; }
      let rate = 1;
      if (FX[i.cur]) {
        const fr = fx[FX[i.cur]];
        if (fr.status !== 'fulfilled') { errors[k] = 'kurs_waluty'; return; }
        rate = fr.value.price;
      }
      const unit = i.cur === 'GBX' ? 0.01 : 1;
      prices[k] = {
        price: sr.value.price,
        pln: Math.round(sr.value.price * unit * rate * 10000) / 10000,
        date: sr.value.date,
        cur: i.cur,
      };
    });

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ prices, errors });
  } catch (e) {
    res.status(502).json({ error: 'blad_zrodla' });
  }
};
