// Per-page SEO metadata. One entry per public route.
// Used at build time by scripts/prerender-seo.ts to write a static HTML file per
// route (correct <title>, description, canonical and Open Graph tags without JS)
// and to generate sitemap.xml. Keep this list in step with the routes in main.tsx.

export const SITE_URL = 'https://tintology.mk';
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export interface PageSeo {
  /** Route path without trailing slash; '/' for the homepage. */
  path: string;
  title: string;
  description: string;
  priority: number;
}

export const PAGES: PageSeo[] = [
  {
    path: '/',
    title: 'Tintology — Затемнување стакла и автостакла Кичево',
    description: 'Професионално затемнување стакла, автомобилски фолии, керамичка заштита и услуги за автостакла во Осој, Кичево. Повикај 079 315 600.',
    priority: 1.0,
  },
  {
    path: '/zatemnuvanje-stakla',
    title: 'Затемнување автомобилски стакла Кичево | Tintology',
    description: 'Затемнување на автомобилски стакла со квалитетни фолии: помалку сончева топлина, повеќе приватност и избор на нијанса според возилото. Осој, Кичево.',
    priority: 0.9,
  },
  {
    path: '/avto-stakla',
    title: 'Автостакла, репарации и ретровизори Кичево | Tintology',
    description: 'Замена и репарација на автомобилски стакла, поправка на оштетувања од камче и лепење ретровизори. Проверка според марка, модел и опрема на возилото.',
    priority: 0.9,
  },
  {
    path: '/zamena-avtostakla',
    title: 'Замена на автостакла Кичево — ветробранско, странично, задно | Tintology',
    description: 'Безбедна замена на ветробранско, странично или задно стакло со проверка на точната спецификација, сензори и камери за твоето возило. Tintology, Кичево.',
    priority: 0.8,
  },
  {
    path: '/reparacija-avtostakla',
    title: 'Репарација на ветробранско стакло од камче | Tintology Кичево',
    description: 'Брза проценка и репарација на оштетувања од камчиња и мали пукнатини на ветробранско стакло. Зачувај го оригиналното стакло кога е можно.',
    priority: 0.8,
  },
  {
    path: '/avtomobilski-folii',
    title: 'Автомобилски фолии за стакла и светла | Tintology Кичево',
    description: 'Професионални фолии за автомобилски стакла и PVC фолии за светла, со избор на нијанса и ефект според возилото. Монтажа во Осој, Кичево.',
    priority: 0.8,
  },
  {
    path: '/ppf-zastita',
    title: 'PPF заштитна фолија за автомобилски лак | Tintology Кичево',
    description: 'Транспарентна PPF фолија што го штити фабричкиот лак од камчиња и гребнатини на најизложените делови од автомобилот. Монтажа во Кичево.',
    priority: 0.8,
  },
  {
    path: '/wrap',
    title: 'Wrap и промена на боја на автомобил | Tintology Кичево',
    description: 'Целосен или делумен Wrap за нов изглед на автомобилот, со голем избор на бои и финиши. Професионална изведба во Tintology, Кичево.',
    priority: 0.8,
  },
  {
    path: '/avtomobilska-zastita',
    title: 'Керамичка заштита и заштита на лак | Tintology Кичево',
    description: 'Керамичка заштита и решенија за зачувување на автомобилскиот лак и надворешните површини. Tintology, Осој, Кичево.',
    priority: 0.7,
  },
  {
    path: '/folii-za-domovi-i-objekti',
    title: 'Фолии за домови и објекти — соларни, безбедносни | Tintology',
    description: 'Соларни, приватни, безбедносни и декоративни фолии за прозорци, канцеларии и деловни простори. Изведба во Кичево и околината.',
    priority: 0.7,
  },
  {
    path: '/folija-za-tus-kabini',
    title: 'Фолија за туш кабини против бигор (Anti-kamenac) | Tintology',
    description: 'Хидрофобна фолија за стаклени туш кабини што го олеснува чистењето и го намалува задржувањето на бигор и капки вода. Tintology, Кичево.',
    priority: 0.6,
  },
];
