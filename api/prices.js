// Funkcja serwerowa Vercela: zwraca ceny kryptowalut w PLN z CoinGecko.
// Użycie: /api/prices?ids=bitcoin,ethereum
module.exports = async function handler(req, res) {
  const raw = String((req.query && req.query.ids) || '');
  const ids = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

  if (!ids.length || ids.length > 20 || !ids.every((id) => /^[a-z0-9-]{1,64}$/.test(id))) {
    res.status(400).json({ error: 'Niepoprawne identyfikatory' });
    return;
  }

  try {
    const url =
      'https://api.coingecko.com/api/v3/simple/price?vs_currencies=pln&ids=' +
      encodeURIComponent(ids.join(','));
    const r = await fetch(url, { headers: { accept: 'application/json' } });
    if (!r.ok) {
      res.status(502).json({ error: 'Błąd źródła cen' });
      return;
    }
    const data = await r.json();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: 'Błąd źródła cen' });
  }
};
