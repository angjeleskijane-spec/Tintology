import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, ShieldCheck, CarFront, Layers3, Building2, CheckCircle2, Info, ChevronDown, Palette, X } from 'lucide-react';
import { WRAP_CATALOG } from './wrap-catalog';
import { WRAP_PRICE_FALLBACK } from './wrap-price-fallback';

type ProductCategory = 'all' | 'automotive-tint' | 'ppf' | 'wrap' | 'architectural';
type Product = {
  id: string; name: string; brand: string; series: string; code?: string;
  category: Exclude<ProductCategory, 'all'>; description: string; specs: string[];
  image?: string; additionalImages?: string[]; color?: string; swatch?: string; finish?: string; techUrl?: string;
};

const ALL_PRODUCTS: Product[] = [
  {id:'xpel-xr88',name:'PRIME XR Black 88',brand:'XPEL',series:'PRIME XR',category:'automotive-tint',color:'Црна',finish:'Керамичка',image:'https://static.wixstatic.com/media/7eca22_52678e2576504b9281647a6a530924de~mv2.jpg/v1/fill/w_960%2Ch_719%2Cal_c%2Cq_85%2Cenc_avif%2Cquality_auto/xpel-prime-xr.jpg',description:'Нано-керамичка фолија со висока светлосна пропустливост и дискретен изглед.',specs:['VLT: 86%','Ширина на ролна: 1,01 m','Керамичка технологија','Гаранција според условите на производителот']},
  {id:'xpel-cs70',name:'PRIME CS Black 70',brand:'XPEL',series:'PRIME CS',category:'automotive-tint',color:'Црна',finish:'Carbon',image:'https://www.sirvisual.it/Attachment/100/P9380_AutoImg_Main.jpg',description:'Карбонска фолија со висока светлосна пропустливост.',specs:['VLT: 70%','Ширина на ролна: 1,01 m','Карбонска технологија','Гаранција според условите на производителот']},
  {id:'xpel-cs50',name:'PRIME CS Black 50',brand:'XPEL',series:'PRIME CS',category:'automotive-tint',color:'Црна',finish:'Carbon',image:'https://www.sirvisual.it/Attachment/100/P9380_AutoImg_Main.jpg',description:'Средна нијанса од серијата PRIME CS.',specs:['VLT: 51%','Ширина на ролна: 1,01 m','Карбонска технологија']},
  {id:'xpel-cs35',name:'PRIME CS Black 35',brand:'XPEL',series:'PRIME CS',category:'automotive-tint',color:'Црна',finish:'Carbon',description:'Средно темна нијанса за поголема приватност.',specs:['VLT: 34%','Ширина на ролна: 1,01 m','Карбонска технологија']},
  {id:'xpel-cs15',name:'PRIME CS Black 15',brand:'XPEL',series:'PRIME CS',category:'automotive-tint',color:'Црна',finish:'Carbon',description:'Темна нијанса од серијата PRIME CS.',specs:['VLT: 16%','Ширина на ролна: 1,01 m','Карбонска технологија']},
  {id:'xpel-cs5',name:'PRIME CS Black 5',brand:'XPEL',series:'PRIME CS',category:'automotive-tint',color:'Црна',finish:'Carbon',description:'Најтемна нијанса од серијата PRIME CS.',specs:['VLT: 5%','Ширина на ролна: 1,01 m','Карбонска технологија']},
  {id:'xpel-ultimate-plus',name:'ULTIMATE PLUS',brand:'XPEL',series:'ULTIMATE PLUS PPF',category:'ppf',color:'Проѕирна',finish:'Gloss',description:'Проѕирна PPF заштитна фолија со висок сјај за заштита на фабричкиот лак.',specs:['Дебелина: околу 192 μm','Ширина на ролна: 1,52 m','Self-Healing технологија','Edge Seal технологија','Гаранција според условите на производителот']},
  {id:'xpel-stealth',name:'STEALTH',brand:'XPEL',series:'STEALTH PPF',category:'ppf',color:'Проѕирна',finish:'Satin',description:'Проѕирна сатенска PPF фолија која го менува финишот на лакот.',specs:['Дебелина: околу 200 μm','Ширина на ролна: 1,52 m','Self-Healing технологија','Гаранција според условите на производителот']},
  {id:'xpel-slate-smoke25',name:'SLATE SMOKE 25',brand:'XPEL',series:'SLATE SMOKE',category:'ppf',color:'Smoke',finish:'Tinted',description:'Затемнета полиуретанска заштитна фолија за фарови.',specs:['Затемнување: 75%','Дебелина: околу 205 μm','Ширина на ролна: 0,76 m','Заштита од камчиња и абразија']},
  {id:'alu80c',name:'ALU 80 C',brand:'Solar Screen',series:'ALU Solar Control',category:'architectural',color:'Сребрена',finish:'Огледален',description:'Сребрена рефлектирачка соларна фолија за архитектонски стакла, за контрола на сончева топлина и отсјај.',specs:['Боја: светло сива / сребрена','Финиш: огледален','Ширина на ролна: 1,52 m','Примена: архитектонски стакла и фасади','UV одбивање: до 99% според достапната спецификација']},
  {id:'alu80xc',name:'ALU 80 XC',brand:'Solar Screen',series:'ALU Solar Control Exterior',category:'architectural',color:'Сребрена',finish:'Огледален · надворешен',description:'Надворешна сребрена огледална соларна фолија за архитектонски стакла.',specs:['Боја: светло сива / сребрена','Монтажа: надворешна','Ширина на ролна: 1,52 m','UV одбивање: до 99% според достапната спецификација']},
  ...WRAP_CATALOG,
];

export const PRODUCTS: Product[] = ALL_PRODUCTS.filter((product) => product.category === 'wrap');

// Catalogue brand order (wrap catalogue display).
export const WRAP_BRAND_ORDER = ['KPMF', 'Avery Dennison', 'ORAFOL', 'Metamark', '3M', 'Mactac', 'Arlon'] as const;
export const WRAP_FINISH_ORDER = ['Gloss', 'High Gloss', 'Gloss Metallic', 'Gloss Pearl', 'Gloss Metallic Pearl', 'Gloss Chrome', 'ColorFlow Gloss', 'ColorFlow Matte', 'ColorFlow Satin', 'Satin', 'Satin Metallic', 'Satin Pearl', 'Matte', 'Matte Metallic', 'Matte Pearl', 'Matte Chrome', 'Glitter Gloss', 'Glitter Matte', 'Brushed Aluminium Gloss', 'Brushed Aluminium Matte', '3D Carbon'] as const;
const wrapBrandRank = (brand: string) => { const index = WRAP_BRAND_ORDER.indexOf(brand as typeof WRAP_BRAND_ORDER[number]); return index < 0 ? 999 : index; };
const wrapFinishRank = (finish?: string) => { const index = WRAP_FINISH_ORDER.indexOf((finish || '') as typeof WRAP_FINISH_ORDER[number]); return index < 0 ? 999 : index; };
// Colours that have a real car photo are shown first, then brand/finish order.
const wrapImageRank = (product: Product) => (product.image ? 0 : 1);
export const WRAP_PRODUCTS: Product[] = PRODUCTS.filter((product) => product.category === 'wrap').sort((a,b) => wrapImageRank(a)-wrapImageRank(b) || wrapBrandRank(a.brand)-wrapBrandRank(b.brand) || wrapFinishRank(a.finish)-wrapFinishRank(b.finish) || a.name.localeCompare(b.name));

const CATEGORIES: {id:ProductCategory;label:string}[] = [
  {id:'all',label:'Сите бои'}, {id:'wrap',label:'Car Wrap'},
];
const publicBrandLabel = (brand: string) => brand.toUpperCase() === 'XPEL' ? 'TINTOLOGY' : brand;
const CATEGORY_LABEL: Record<Exclude<ProductCategory,'all'>,string> = {'automotive-tint':'Автомобилски фолии за стакла',ppf:'PPF заштита',wrap:'Фолии за промена на боја',architectural:'Архитектонски фолии'};
const UNIQUE = (values: (string|undefined)[]) => Array.from(new Set(values.filter(Boolean) as string[])).sort((a,b)=>a.localeCompare(b));

export default function ProductCatalog() {
  const [category,setCategory] = useState<ProductCategory>('wrap');
  const [query,setQuery] = useState('');
  const [brand,setBrand] = useState('all');
  const [color,setColor] = useState('all');
  const [finish,setFinish] = useState('all');
  const [expanded,setExpanded] = useState<string|null>(null);
  const [showFilters,setShowFilters] = useState(true);
  const [publicPrices,setPublicPrices] = useState<Record<string, number>>({});
  const [publicWrapPrices,setPublicWrapPrices] = useState<Record<string, number>>(WRAP_PRICE_FALLBACK);
  const [lightbox,setLightbox] = useState<{images:string[]; index:number; title:string} | null>(null);
  useEffect(() => { fetch('/api/catalog-prices').then(r => r.ok ? r.json() : {}).then(data => setPublicPrices(data || {})).catch(() => {}); fetch('/api/wrap-catalog-prices').then(r => r.ok ? r.json() : {}).then(data => { if (data && Object.keys(data).length) setPublicWrapPrices({ ...WRAP_PRICE_FALLBACK, ...data }); }).catch(() => {}); }, []);
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox(lb => lb ? ({ ...lb, index: (lb.index + 1) % lb.images.length }) : lb);
      if (e.key === 'ArrowLeft') setLightbox(lb => lb ? ({ ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length }) : lb);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);
  const brands = useMemo(()=>[...WRAP_BRAND_ORDER.filter(b=>PRODUCTS.some(p=>p.brand===b)),...UNIQUE(PRODUCTS.map(p=>p.brand)).filter(b=>!WRAP_BRAND_ORDER.includes(b as any))],[]);
  const colors = useMemo(()=>UNIQUE(PRODUCTS.filter(p=>category==='all'||p.category===category).map(p=>p.color)),[category]);
  const finishes = useMemo(()=>UNIQUE(PRODUCTS.filter(p=>category==='all'||p.category===category).map(p=>p.finish)),[category]);
  const filtered = useMemo(()=>PRODUCTS.filter(p=>(category==='all'||p.category===category)&&(brand==='all'||p.brand===brand)&&(color==='all'||p.color===color)&&(finish==='all'||p.finish===finish)&&`${p.name} ${p.brand} ${p.series} ${p.code||''} ${p.description} ${p.specs.join(' ')} ${p.color||''} ${p.finish||''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.category==='wrap'&&b.category==='wrap'?(wrapImageRank(a)-wrapImageRank(b)||wrapBrandRank(a.brand)-wrapBrandRank(b.brand)||wrapFinishRank(a.finish)-wrapFinishRank(b.finish)||a.name.localeCompare(b.name)):0),[category,brand,color,finish,query]);
  const clear = () => {setCategory('all');setBrand('all');setColor('all');setFinish('all');setQuery('');setExpanded(null);};
  return <section id="product-catalog" className="py-20 border-t border-[#1c1c28] bg-[#090b11]">
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-blue-400 mb-3"><Layers3 className="h-4 w-4"/> TINTOLOGY WRAP COLLECTION</div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Каталог за Фолии</h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-400">Избери Wrap фолија според производителот, бојата и завршната обработка. Отвори варијанта за технички детали.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-3 mb-4">
        <label className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Пребарај производ, бренд, боја или шифра..." className="w-full rounded-xl border border-slate-800 bg-[#111722] py-3.5 pl-11 pr-4 text-sm text-white outline-none focus:border-blue-500"/></label>
        <button type="button" onClick={()=>setShowFilters(v=>!v)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111722] px-5 py-3 text-sm font-semibold text-slate-200 hover:border-blue-500"><SlidersHorizontal className="h-4 w-4"/> Филтри <ChevronDown className={`h-4 w-4 transition-transform ${showFilters?'rotate-180':''}`}/></button>
      </div>
      {showFilters&&<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5 rounded-2xl border border-[#252b39] bg-[#0e131d] p-4">
        {[['Производител',brand,setBrand,brands],['Боја',color,setColor,colors],['Финиш / ефект',finish,setFinish,finishes]].map(([label,value,setter,options])=><label key={label as string} className="block"><span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label as string}</span><select value={value as string} onChange={e=>(setter as (v:string)=>void)(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#151b27] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"><option value="all">Сите</option>{(options as string[]).map(v=><option key={v} value={v}>{publicBrandLabel(v)}{label==='Производител'?` (${PRODUCTS.filter(p=>p.brand===v).length})`:''}</option>)}</select></label>)}
        <div className="flex items-end"><button type="button" onClick={clear} className="w-full rounded-lg border border-slate-700 px-3 py-3 text-sm font-semibold text-blue-200 hover:border-blue-500"><X className="mr-2 inline h-4 w-4"/> Исчисти филтри</button></div>
      </div>}
      <div className="flex flex-wrap gap-2 mb-7">{CATEGORIES.map(c=><button key={c.id} type="button" onClick={()=>{setCategory(c.id);setColor('all');setFinish('all');}} className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${category===c.id?'border-blue-400 bg-blue-500/15 text-blue-200':'border-slate-800 bg-[#11131b] text-slate-400 hover:border-slate-600 hover:text-white'}`}>{c.label}</button>)}</div>
      <div className="mb-4 flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs text-slate-400"><SlidersHorizontal className="h-4 w-4 text-blue-300"/><strong className="text-white">{filtered.length}</strong> производи</div>{(brand!=='all'||color!=='all'||finish!=='all'||query||category!=='all')&&<button type="button" onClick={clear} className="text-xs font-semibold text-blue-300 hover:text-blue-200">Ресетирај пребарување</button>}</div>
      {/* Horizontal product rail: cards scroll left/right and never create a long vertical grid. */}
      <div className="flex w-full items-stretch gap-5 overflow-x-auto overflow-y-hidden pb-5 snap-x snap-mandatory overscroll-x-contain [scrollbar-width:thin] [scrollbar-color:#334155_transparent]">
        {filtered.map((p,index)=>{
          const Icon=p.category==='automotive-tint'?CarFront:p.category==='ppf'?ShieldCheck:p.category==='wrap'?Palette:Building2;
          const open=expanded===p.id;
          const showBrandHeading=category==='wrap'&&brand==='all'&&(index===0||filtered[index-1]?.brand!==p.brand);
          const brandCount=filtered.filter(item=>item.brand===p.brand).length;
          return <React.Fragment key={p.id}>{showBrandHeading&&<div className="flex w-48 shrink-0 snap-start flex-col justify-end rounded-2xl border border-[#293448] bg-gradient-to-br from-[#14243a] to-[#0b1019] p-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-400">TINTOLOGY WRAP COLLECTION</p><h3 className="mt-2 text-xl font-extrabold text-white">{publicBrandLabel(p.brand)}</h3><span className="mt-2 text-xs font-semibold text-slate-400">{brandCount} варијанти</span><span className="mt-5 text-[11px] text-slate-500">Повлечи лево или десно</span></div>}<article className="w-[min(82vw,320px)] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#252b39] bg-[#11151e] hover:border-blue-500/50 transition-colors">
            <div className="relative h-44 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,.18),_rgba(10,14,22,.2)_65%)]">
              {p.image?(
                <button type="button" onClick={() => setLightbox({ images: [p.image!, ...(p.additionalImages || [])], index: 0, title: `${publicBrandLabel(p.brand)} ${p.name}` })} className="block h-full w-full">
                  <img
                    src={p.image}
                    alt={`${publicBrandLabel(p.brand)} ${p.name}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ):p.swatch?(
                <div className="h-full w-full" style={{background:p.swatch}}><div className="h-full w-full bg-gradient-to-br from-white/15 via-transparent to-black/30"/></div>
              ):(
                <Icon className="h-12 w-12 text-blue-300/80"/>
              )}
              {p.additionalImages && p.additionalImages.length > 0 && (
                <div className="absolute bottom-2 right-2 flex max-w-[72%] flex-wrap justify-end gap-1.5 text-xs">
                  {p.additionalImages.slice(0, 4).map((img, i) => (
                    <button key={i} type="button" className="block" onClick={(e) => { e.stopPropagation(); setLightbox({ images: [p.image!, ...(p.additionalImages || [])], index: i + 1, title: `${publicBrandLabel(p.brand)} ${p.name}` }); }}>
                      <img
                        src={img}
                        alt={`${publicBrandLabel(p.brand)} ${p.name} dodatna ${i+1}`}
                        className="h-9 w-12 rounded-md border border-white/20 bg-black/40 object-cover hover:opacity-90"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                </div>
              )}
              {p.category==='wrap'&&p.image&&<span className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">Пример на автомобил</span>}
              {p.finish&&<span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/65 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">{p.finish}</span>}
            </div>
            <div className="p-5">
              <div className="mb-2 flex items-center justify-between gap-3"><span className="text-[10px] font-bold uppercase tracking-[.16em] text-blue-300">{publicBrandLabel(p.brand)} · {p.series}</span><span className="text-right text-[10px] text-slate-500">{CATEGORY_LABEL[p.category]}</span></div>
              <h3 className="text-lg font-bold text-white">{p.name}</h3>
              <div className="mt-2 text-sm font-bold text-blue-200">{p.category === 'wrap' ? (publicWrapPrices[p.id] ? `${Number(publicWrapPrices[p.id]).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €/m²` : 'Цена на барање') : (publicPrices[p.id] ? `${Number(publicPrices[p.id]).toLocaleString('mk-MK')} ден.` : 'Цена на барање')}</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.description}</p>
              {p.color&&<div className="mt-3 flex items-center gap-2 text-xs text-slate-300"><span className="h-4 w-4 rounded-full border border-white/25" style={{background:p.swatch||'#444'}}/> Боја: {p.color}</div>}
              {p.code&&<div className="mt-2 text-[11px] text-slate-500">Код на производител: {p.code}</div>}
              <button type="button" onClick={()=>setExpanded(open?null:p.id)} className="mt-4 w-full rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-blue-500 hover:text-blue-200">{open?'Сокриј детали':'Технички детали'}</button>
              {open&&<div className="mt-4 border-t border-slate-800 pt-4">{p.category==='wrap'&&<div className="mb-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4"><div className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">Продажна цена · 1 m²</div><div className="mt-1 text-xl font-extrabold text-white">{publicWrapPrices[p.id] ? `${Number(publicWrapPrices[p.id]).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €/m²` : 'Цена на барање'}</div><p className="mt-1 text-[10px] text-slate-400">Цената е прикажана само кога има потврдена набавна основа.</p></div>}<ul className="space-y-2">{p.specs.map((s,i)=><li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-300"><span className="text-blue-400">•</span>{s}</li>)}</ul>{p.techUrl&&<a href={p.techUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-xs font-semibold text-blue-300 hover:text-blue-200">Технички каталог на производителот ↗</a>}</div>}
            </div>
          </article></React.Fragment>;
        })}
      </div>
      {filtered.length===0&&<div className="rounded-xl border border-dashed border-slate-700 py-14 text-center text-sm text-slate-500">Нема производи што одговараат на пребарувањето.</div>}
      <div className="mt-8 flex items-start gap-3 rounded-xl border border-blue-900/40 bg-blue-950/15 p-4 text-xs leading-relaxed text-slate-400"><Info className="h-4 w-4 shrink-0 text-blue-300"/><span>Боите на екранот се ориентативни и може да се разликуваат од реалниот материјал поради осветлување, екран и печатење. За точна нијанса користи физички примерок. Достапноста и можноста за нарачка се потврдуваат пред монтажа.</span></div>

      {lightbox && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4" onClick={() => setLightbox(null)} role="dialog" aria-modal="true">
          <div className="relative w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4 text-white">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{lightbox.title}</div>
                <div className="text-xs text-slate-300">{lightbox.index + 1} / {lightbox.images.length}</div>
              </div>
              <div className="flex items-center gap-2">
                <a href={lightbox.images[lightbox.index]} target="_blank" rel="noreferrer" className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">Отвори</a>
                <button type="button" onClick={() => setLightbox(null)} className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">Затвори</button>
              </div>
            </div>
            <div className="relative flex items-center justify-center">
              {lightbox.images.length > 1 && (
                <button type="button" aria-label="Претходна" onClick={() => setLightbox(lb => lb ? ({ ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length }) : lb)} className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 px-3 py-2 text-white hover:bg-black/70">‹</button>
              )}
              <img src={lightbox.images[lightbox.index]} alt={lightbox.title} className="max-h-[78vh] w-auto max-w-full rounded-xl border border-white/10 object-contain bg-black/30" />
              {lightbox.images.length > 1 && (
                <button type="button" aria-label="Следна" onClick={() => setLightbox(lb => lb ? ({ ...lb, index: (lb.index + 1) % lb.images.length }) : lb)} className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 px-3 py-2 text-white hover:bg-black/70">›</button>
              )}
            </div>
            {lightbox.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {lightbox.images.map((img, i) => (
                  <button key={img + i} type="button" onClick={() => setLightbox(lb => lb ? ({ ...lb, index: i }) : lb)} className={`shrink-0 rounded-md border ${i === lightbox.index ? 'border-blue-400' : 'border-white/15'} p-0.5`}>
                    <img src={img} alt="" className="h-14 w-20 rounded object-cover" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </section>;
}
