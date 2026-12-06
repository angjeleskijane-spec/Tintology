export const DEFAULT_CONTENT = {
    heroTitle: 'Заштити го ентериерот. Намали ја топлината. Уживај во комфорот.',
    heroSubtitle: 'Заштита од сонце, повеќе приватност и елегантен изглед со професионални автомобилски фолии и заштитни услуги. Гаранциските услови се потврдуваат според избраната фолија.',
    phone: '079 315 600',
    location: 'Осој, Кичево, Северна Македонија',
    hours: 'Секој ден: 09:00 – 21:00',
    tintPriceList: [
      { id: 'xpel-xr-rear', title: 'XPEL XR – заден дел', description: 'Премиум керамичка фолија за задниот дел на автомобилот.', price: 6000, warranty: '15 години писмена гаранција', group: 'Затемнување стакла', order: 1 },
      { id: 'xpel-cs-rear', title: 'XPEL CS – заден дел', description: 'Квалитетна фолија за затемнување и секојдневна заштита.', price: 4000, warranty: '10 години писмена гаранција', group: 'Затемнување стакла', order: 2 },
      { id: 'windshield-xr88', title: 'Предно ветробранско – XR88', description: 'Транспарентна фолија за предно ветробранско стакло.', price: 3000, warranty: 'Според условите на производителот', group: 'Предно ветробранско', order: 3 },
      { id: 'windshield-chameleon', title: 'Предно ветробранско – Chameleon', description: 'Chameleon фолија за предно ветробранско стакло.', price: 5000, warranty: 'Според условите на производителот', group: 'Предно ветробранско', order: 4 },
    ],
    tintingSectionImage: '',
    glassReplacementImage: 'https://images.pexels.com/photos/11950154/pexels-photo-11950154.jpeg?auto=compress&cs=tinysrgb&w=1200',
    glassRepairImage: '',
    showerFilmImage: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=85',
    prices: {
      all: { standard: [5500, 5500, 7500, 9500], lux: [8000, 8000, 11000, 14000] },
      rear: { standard: [3500, 3500, 5000, 6500], lux: [5000, 5000, 7500, 9500] },
      front: { standard: [1800, 1800, 1800, 1800], lux: [3000, 3000, 3000, 3000] },
      tif: { standard: [4000, 4000, 5500, 7000], lux: [6000, 6000, 8000, 15000] },
    },
    studioPrices: {
      lightTint: { frontLights: 0, oneTailLight: 615, bothTailLights: 1230 },
      wrap: [0, 0, 0, 0],
    },
};

export async function onRequestGet(context: { env?: { CONTENT_KV?: { get(key: string): Promise<string | null> } } }): Promise<Response> {
  const kv = context?.env?.CONTENT_KV;
  if (kv) {
    try {
      const stored = await kv.get('site-content');
      if (stored) {
        return new Response(stored, { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
      }
    } catch { /* fall back to defaults */ }
  }
  return new Response(JSON.stringify(DEFAULT_CONTENT), {
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
}
