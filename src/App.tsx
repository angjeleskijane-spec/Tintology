import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { usePersistedLanguage } from './language';
import {
  ShieldCheck,
  Sun,
  Flame,
  Award,
  Sparkles,
  CheckCircle2,
  Phone,
  MessageSquare,
  MapPin,
  Clock,
  Car,
  ChevronRight,
  ChevronDown,
  Sliders,
  Send,
  X,
  Menu,
  ExternalLink,
  Layers,
  Wrench,
  Eye,
  Check,
  Calendar,
  User,
  Info,
  HelpCircle,
  Bot,
  RotateCcw,
  Search,
  Star,
  Quote,
  ThumbsUp,
  Instagram,
  Facebook,
  Building2,
  MessageCircle,
  Globe
} from 'lucide-react';

import tintologyLogo from './assets/images/tintology-owl-metallic.webp';
import architecturalFilmImage from './assets/images/architectural_window_film_1794167194914.webp';
import { DEFAULT_SITE_CONTENT, SiteContent } from './siteContent';

// The 3D car studio and the wrap catalog sit below the fold and carry most of the
// product data, so they load as separate chunks after the first paint.
const CarStudio = lazy(() => import('./CarStudio'));
const ProductCatalog = lazy(() => import('./ProductCatalog'));

// Renders the placeholder until it comes within ~200px of the viewport (or the page
// is opened on its anchor), then mounts the lazy children so their chunk downloads.
function LoadWhenNearViewport({ placeholder, children }: { placeholder: React.ReactElement; children: React.ReactNode }) {
  const markerRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsNear(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px 0px' });
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  if (!isNear) return <div ref={markerRef}>{placeholder}</div>;
  return <Suspense fallback={placeholder}>{children}</Suspense>;
}

const phase25TintImage = '/tintology-window-tint-phase25.webp';
const phase25RepairImage = '/tintology-windshield-repair-phase25.webp';

// Vehicle categories and published prices (all amounts are in MKD).
interface VehicleOption {
  id: string;
  name: string;
  category: string;
  priceIndex: number;
  duration: string;
}

const VEHICLE_OPTIONS: VehicleOption[] = [
  { id: 'coupe', name: 'Купе', category: 'Купе', priceIndex: 0, duration: '2 – 2.5 часа' },
  { id: 'limousine', name: 'Лимузина', category: 'Лимузина', priceIndex: 1, duration: '2 – 2.5 часа' },
  { id: 'jeep', name: 'Џип / Караван', category: 'Џип или караван', priceIndex: 2, duration: '2.5 – 3 часа' },
  { id: 'van', name: 'Комби', category: 'Комби', priceIndex: 3, duration: '2.5 – 3 часа' },
];

type PriceArea = 'all' | 'rear' | 'front' | 'tif' | 'windshield' | 'strip';
type FilmPackage = 'standard' | 'lux';

const PRICE_TABLE: Record<'all' | 'rear' | 'front' | 'tif', Record<FilmPackage, number[]>> = {
  all: { standard: [5500, 5500, 7500, 9500], lux: [8000, 8000, 11000, 14000] },
  rear: { standard: [4000, 4000, 5500, 7000], lux: [6000, 6000, 7500, 9500] },
  front: { standard: [1800, 1800, 1800, 1800], lux: [2500, 2500, 2500, 2500] },
  tif: { standard: [4500, 4500, 6000, 7500], lux: [6500, 6500, 8000, 10000] },
};

interface TintLevel {
  vlt: number; label: string; name: string; privacy: number;
  heatRejection: string; uvProtection: string; description: string; legalStatus: string;
}

const TINT_LEVELS: TintLevel[] = [
  { vlt: 5, label: '5%', name: 'Limo Black', privacy: 5, heatRejection: 'Според фолијата', uvProtection: 'Според спецификација', description: 'Максимална приватност и изразено затемнување. Пред избор, проверете ја дозволеноста за конкретното стакло.', legalStatus: 'Проверете ги важечките услови за задни стакла' },
  { vlt: 20, label: '20%', name: 'Dark Sport', privacy: 4, heatRejection: 'Според фолијата', uvProtection: 'Според спецификација', description: 'Спортски изглед со добар баланс меѓу приватност и видливост.', legalStatus: 'Изборот треба да одговара на важечките прописи' },
  { vlt: 35, label: '35%', name: 'Medium Smoke', privacy: 3, heatRejection: 'Според фолијата', uvProtection: 'Според спецификација', description: 'Умерено затемнување со суптилен фабрички изглед.', legalStatus: 'Проверете ја пропустливоста на стаклото' },
  { vlt: 50, label: '50%', name: 'Light Tint', privacy: 2, heatRejection: 'Според фолијата', uvProtection: 'Според спецификација', description: 'Дискретно тонирање со минимална промена на изгледот.', legalStatus: 'Проверете ја пропустливоста на стаклото' },
  { vlt: 70, label: '70%', name: 'Nano-Ceramic Clear', privacy: 1, heatRejection: 'Според фолијата', uvProtection: 'Според спецификација', description: 'Речиси проѕирна нијанса за дискретна заштита од сонце.', legalStatus: 'Проверете ги условите за предни стакла' },
];

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const SHOW_PRICE_LIST = false;

export default function App() {
  // The homepage mounts after its chunk loads, which can be after the browser's own jump
  // to a #hash (e.g. /#product-catalog from service pages). Lazy sections above the target
  // also change height as they load, so keep the target in place until the layout settles
  // or the visitor scrolls on their own.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const scrollToTarget = () => document.getElementById(id)?.scrollIntoView();
    const userEvents = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
    const stop = () => {
      resizeObserver?.disconnect();
      window.clearTimeout(timeout);
      userEvents.forEach((name) => window.removeEventListener(name, stop));
    };
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scrollToTarget);
    resizeObserver?.observe(document.body);
    userEvents.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const timeout = window.setTimeout(stop, 4000);
    scrollToTarget();
    return stop;
  }, []);

  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  useEffect(() => { fetch('/api/site-content').then(r => r.ok ? r.json() : null).then(data => { if (data) setSiteContent({ ...DEFAULT_SITE_CONTENT, ...data, tintPriceList: Array.isArray(data.tintPriceList) ? data.tintPriceList : DEFAULT_SITE_CONTENT.tintPriceList }); }).catch(() => {}); }, []);
  const phoneDigits = `+389${siteContent.phone.replace(/\D/g, '').replace(/^0/, '')}`;
  const whatsappDigits = phoneDigits.replace(/^\+/, '');
  const viberDigits = '+381637763650';
  // Simulator State
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption>(VEHICLE_OPTIONS[0]);
  const [selectedTint, setSelectedTint] = useState<TintLevel>(TINT_LEVELS[1]);
  const [selectedPriceArea, setSelectedPriceArea] = useState<PriceArea>('all');
  const [selectedPackage, setSelectedPackage] = useState<FilmPackage>('standard');
  const [selectedWindshieldFilm, setSelectedWindshieldFilm] = useState<'xr88' | 'chameleon'>('xr88');
  const [simulatorView, setSimulatorView] = useState<'front' | 'side' | 'rear'>('front');
  const [selectedGlassZone, setSelectedGlassZone] = useState<'all' | 'windshield' | 'frontSide' | 'rearSide' | 'rearWindshield'>('all');
  const glassTintOpacity = Math.max(0.08, Math.min(0.92, 1 - selectedTint.vlt / 100));
  const isKameleon = selectedWindshieldFilm === 'chameleon';
  const glassFill = (zone: 'windshield' | 'frontSide' | 'rearSide' | 'rearWindshield') => {
    const active = selectedGlassZone === 'all' || selectedGlassZone === zone;
    if (!active) return '#263746';
    if (zone === 'windshield' && isKameleon) return 'url(#kameleonGlass)';
    return `rgba(3, 10, 20, ${glassTintOpacity})`;
  };

  // Gemini Chatbot State
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Здраво! Јас сум Tintology AI асистентот. Како можам да ви помогнам денес со затемнувањето на вашите стакла во Кичево, изборот на процент на фолија или А-тест документацијата?',
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalSuccess, setModalSuccess] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [language, setLanguage] = usePersistedLanguage();
  const tr = (mk: string, sq: string, en: string, sr?: string) => language === 'sq' ? sq : language === 'en' ? en : language === 'sr' ? (sr ?? mk) : mk;
  const serviceMenuItems = [
    { title: tr('Затемнување автомобилски стакла', 'Errësim i xhamave të automjetit', 'Automotive window tinting', 'Затамњивање аутостакала'), href: '/zatemnuvanje-stakla', image: phase25TintImage, alt: 'Монтажа на фолија за затемнување автомобилски стакла', description: tr('Професионално затемнување со избор на нијанси и заштита од сонце.', 'Errësim profesional me nuanca të ndryshme dhe mbrojtje nga dielli.', 'Professional window tinting with shade options and solar protection.', 'Професионално затамњивање са избором нијанси и заштитом од сунца.') },
    { title: tr('Замена на шофершајбна', 'Zëvendësim i xhamit të përparmë', 'Windshield replacement', 'Замена ветробрана'), href: '/zamena-avtostakla', image: siteContent.glassReplacementImage || 'https://images.pexels.com/photos/11950154/pexels-photo-11950154.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Работа со лепило при монтажа на автомобилско ветробранско стакло', description: tr('Замена на оштетено ветробранско стакло со правилна монтажа.', 'Zëvendësim i xhamit të dëmtuar me montim profesional.', 'Replacement of damaged windshields with professional installation.', 'Замена оштећеног ветробрана уз правилну монтажу.') },
    { title: tr('Репарација на шофершајбна', 'Riparim i xhamit të përparmë', 'Windshield repair', 'Поправка ветробрана'), href: '/reparacija-avtostakla', image: phase25RepairImage, alt: 'Техничар врши поправка на автомобилско ветробранско стакло', description: tr('Репарација на оштетувања и мали пукнатини на ветробранско стакло.', 'Riparim i dëmtimeve dhe çarjeve të vogla në xhamin e përparmë.', 'Repair of chips and small cracks in windshields.', 'Поправка оштећења и малих пукотина на ветробрану.') },
    { title: tr('Фолии за домови и објекти', 'Filma për shtëpi dhe objekte', 'Films for homes and buildings', 'Фолије за куће и пословне просторе'), href: '/folii-za-domovi-i-objekti', image: architecturalFilmImage, alt: 'Модерна луксузна стаклена фасада на објект со архитектонска заштитна фолија', description: tr('Сончева заштита, приватност и специјална фолија за туш кабини против бигор (Anti-kamenac).', 'Mbrojtje diellore, privatësi dhe film special për kabina dushi kundër gëlqeres (Anti-kamenac).', 'Solar protection, privacy, and anti-limescale protection for shower enclosures.', 'Заштита од сунца, приватност и специјална фолија за туш кабине против бигора (Anti-kamenac).') },
    { title: 'Car Wrap · ' + tr('Промена на боја', 'Ndryshim i ngjyrës', 'Colour change', 'Промена боје'), href: '/wrap', image: 'https://images.pexels.com/photos/10162528/pexels-photo-10162528.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Монтажа на винил фолија за промена на боја на автомобил', description: tr('Целосна и делумна промена на боја со винилни фолии.', 'Ndryshim i plotë ose i pjesshëm i ngjyrës me filma vinili.', 'Full or partial colour changes using premium vinyl films.', 'Потпуна и делимична промена боје винилним фолијама.') },
    { title: 'PPF · ' + tr('Заштита на бојата', 'Mbrojtje e bojës', 'Paint protection', 'Заштита боје'), href: '/ppf-zastita', image: 'https://images.pexels.com/photos/36021355/pexels-photo-36021355.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Монтажа на PPF заштитна фолија на автомобил', description: tr('Транспарентна заштита на лакот од гребнатини и секојдневно оштетување.', 'Mbrojtje transparente e bojës nga gërvishtjet dhe dëmtimet e përditshme.', 'Transparent paint protection against scratches and everyday damage.', 'Прозирна заштита лака од огреботина и свакодневних оштећења.') },
  ];
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const [isPriceListOpen, setIsPriceListOpen] = useState<boolean>(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    vehicleModel: '',
    serviceType: 'Затемнување на стакла',
    tintPreference: '20% Dark Sport',
    preferredDate: '',
    note: '',
  });

  // Inline Quick Contact Form State
  const [inlineContact, setInlineContact] = useState({
    name: '',
    phone: '',
    model: '',
    message: '',
  });
  const [inlineSubmitted, setInlineSubmitted] = useState<boolean>(false);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (isChatOpen) {
      chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  const priceAreaLabel = ({
    all: 'Сите стакла (освен предно ветробранско)',
    rear: 'Заден дел',
    front: 'Преден дел (возач / совозач)',
    tif: 'TIF – заден дел',
    windshield: 'Само предно ветробранско',
    strip: 'Трака на ветробранско',
  } as Record<PriceArea, string>)[selectedPriceArea];

  const estimatedPrice = selectedPriceArea === 'windshield'
    ? ({ xr88: 3000, chameleon: 5000 } as const)[selectedWindshieldFilm]
    : selectedPriceArea === 'strip'
      ? 1000
      : siteContent.prices[selectedPriceArea][selectedPackage][selectedVehicle.priceIndex];

  const pricePackageRequired = selectedPriceArea !== 'windshield' && selectedPriceArea !== 'strip';

  const openBookingWithConfig = () => {
    setModalSuccess(false);
    setFormData((prev) => ({
      ...prev,
      vehicleModel: selectedVehicle.name,
      tintPreference: `${selectedTint.label} ${selectedTint.name}`,
      serviceType: priceAreaLabel,
      note: `Избран пакет: ${pricePackageRequired ? (selectedPackage === 'standard' ? 'Standard' : 'Nanoceramic Lux') : selectedPriceArea === 'windshield' ? selectedWindshieldFilm : 'Standard'}. Фолија: ${selectedTint.label} ${selectedTint.name}. Цена според ценовник: ${estimatedPrice.toLocaleString('mk-MK')} ден.`,
    }));
    setIsModalOpen(true);
  };

  const handleStudioBooking = (payload: { vehicleModel: string; serviceType: string; preference: string; note: string }) => {
    setModalSuccess(false);
    setFormData((prev) => ({ ...prev, vehicleModel: payload.vehicleModel, serviceType: payload.serviceType, tintPreference: payload.preference, note: payload.note }));
    setIsModalOpen(true);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      'Здраво, сакам да побарам термин во Tintology.',
      `Име: ${formData.fullName}`,
      `Телефон: ${formData.phone}`,
      `Возило: ${formData.vehicleModel}`,
      `Услуга: ${formData.serviceType}`,
      `Фолија: ${formData.tintPreference}`,
      `Посакуван датум: ${formData.preferredDate}`,
      `Забелешка: ${formData.note || 'Нема'}`,
    ].join('\n');
    window.open(`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setModalSuccess(true);
  };

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      'Здраво, сакам информации/термин во Tintology.',
      `Име: ${inlineContact.name}`,
      `Телефон: ${inlineContact.phone}`,
      `Возило: ${inlineContact.model}`,
      `Порака: ${inlineContact.message || 'Нема дополнителна порака'}`,
    ].join('\n');
    window.open(`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setInlineSubmitted(true);
  };

  // Handle Send Chat to Gemini Backend
  const handleSendChat = async (messageToSend?: string) => {
    const text = (messageToSend || chatInput).trim();
    if (!text || isChatLoading) return;

    const newMessages: ChatMessage[] = [...chatMessages, { role: 'user', text }];
    setChatMessages(newMessages);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      if (!response.ok && !data.reply) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setChatMessages((prev) => [...prev, { role: 'model', text: data.reply || 'Нема одговор.' }]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `Се извинуваме, имаше краток проблем со врската. Ве молиме обидете се повторно или јавете се на ${siteContent.phone}.`,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const homepageShowcaseItems = [
        {
          id: 'home-automotive-tint', eyebrow: tr('Автомобилски фолии', 'Filma për automjete', 'Automotive films', 'Аутомобилске фолије'),
          title: tr('Затемнување автомобилски стакла', 'Errësim i xhamave të automjetit', 'Automotive window tinting', 'Затамњивање аутостакала'),
          description: tr('Повеќе комфор зад воланот со внимателно избрана нијанса, намален отсјај и дополнителна заштита од сончевата топлина. Изборот на фолија го прилагодуваме на возилото и твоите желби.', 'Më shumë rehati pas timonit me nuancë të zgjedhur me kujdes, më pak shkëlqim dhe mbrojtje shtesë nga nxehtësia e diellit. Filmin e përshtatim me automjetin dhe dëshirat tuaja.', 'More comfort behind the wheel with a carefully selected shade, reduced glare and added protection from solar heat. We match the film to your vehicle and preferences.', 'Више комфора иза волана са пажљиво изабраном нијансом, смањеним одсјајем и додатном заштитом од сунчеве топлине. Фолију прилагођавамо возилу и вашим жељама.'),
          href: '/zatemnuvanje-stakla', image: serviceMenuItems[0].image, alt: serviceMenuItems[0].alt,
          points: [tr('Избор на нијанси и степен на затемнување','Zgjedhje e nuancave dhe nivelit të errësimit','Shade and tint-level options', 'Избор нијанси и степена затамњивања'), tr('Прецизна монтажа на стаклата','Montim i saktë në xhama','Precise glass installation', 'Прецизна монтажа стакла')]
        },
        {
          id: 'home-windshield-replacement', eyebrow: tr('Замена на стакла', 'Zëvendësim xhamash', 'Glass replacement', 'Замена стакла'),
          title: tr('Замена на шофершајбна', 'Zëvendësim i xhamit të përparmë', 'Windshield replacement', 'Замена ветробрана'),
          description: tr('Кога оштетувањето бара ново стакло, важни се точната спецификација и правилната монтажа. Проверуваме сензори, камери, грејачи и опрема за да се избере соодветно решение за возилото.', 'Kur dëmtimi kërkon xham të ri, rëndësi kanë specifikimi i saktë dhe montimi i duhur. Kontrollojmë sensorët, kamerat, ngrohësit dhe pajisjet për të zgjedhur zgjidhjen e përshtatshme.', 'When damage calls for new glass, correct specifications and proper installation matter. We check sensors, cameras, heating elements and equipment to select the right solution.', 'Када оштећење захтева ново стакло, важни су тачна спецификација и правилна монтажа. Проверавамо сензоре, камере, грејаче и опрему да бисмо изабрали одговарајуће решење за возило.'),
          href: '/zamena-avtostakla', image: serviceMenuItems[1].image, alt: serviceMenuItems[1].alt,
          points: [tr('Проверка според марка и модел','Kontroll sipas markës dhe modelit','Vehicle-specific compatibility check', 'Провера компатибилности по марци и моделу'), tr('Внимателна подготовка и монтажа','Përgatitje dhe montim i kujdesshëm','Careful preparation and installation', 'Пажљива припрема и монтажа')]
        },
        {
          id: 'home-windshield-repair', eyebrow: tr('Репарација', 'Riparim', 'Repair', 'Поправка'),
          title: tr('Репарација на шофершајбна', 'Riparim i xhamit të përparmë', 'Windshield repair', 'Поправка ветробрана'),
          description: tr('Малото оштетување не мора секогаш да значи замена на целото стакло. Ја проверуваме големината, позицијата и типот на оштетувањето и проценуваме дали може безбедно да се репарира.', 'Dëmtimi i vogël nuk do të thotë gjithmonë zëvendësim i gjithë xhamit. Kontrollojmë madhësinë, pozicionin dhe llojin e dëmtimit dhe vlerësojmë nëse mund të riparohet në mënyrë të sigurt.', 'A small chip does not always mean the whole windshield needs replacing. We assess the size, position and type of damage to determine whether a safe repair is possible.', 'Мало оштећење не мора увек значити замену целог стакла. Проверавамо величину, положај и врсту оштећења и процењујемо да ли је могућа безбедна поправка.'),
          href: '/reparacija-avtostakla', image: serviceMenuItems[2].image, alt: serviceMenuItems[2].alt,
          points: [tr('Проценка пред секоја интервенција','Vlerësim para çdo ndërhyrjeje','Assessment before every repair', 'Процена пре сваке интервенције'), tr('Поправка на соодветни мали оштетувања','Riparim i dëmtimeve të vogla të përshtatshme','Repair of suitable minor damage', 'Поправка одговарајућих малих оштећења')]
        },
        {
          id: 'home-ppf-protection', eyebrow: tr('PPF заштита', 'Mbrojtje PPF', 'PPF protection', 'PPF заштита'),
          title: tr('Заштити го оригиналниот изглед на бојата', 'Mbroni pamjen origjinale të bojës', 'Protect the original paint finish', 'Заштитите оригинални изглед боје'),
          description: tr('PPF создава дополнителен транспарентен слој врз автомобилскиот лак. Помага да се намали ризикот од ситни камчиња, лесни гребнатини и секојдневно абење на најизложените делови.', 'PPF krijon një shtresë shtesë transparente mbi bojën e automjetit. Ndihmon në uljen e rrezikut nga gurëzat, gërvishtjet e lehta dhe konsumimi i përditshëm në pjesët më të ekspozuara.', 'PPF adds a transparent layer over automotive paint, helping reduce the risk of stone chips, light scratches and everyday wear on exposed areas.', 'PPF ствара додатни прозирни слој преко аутомобилског лака. Помаже у смањењу ризика од малих камења, лаких огреботина и свакодневног хабања најизложенијих делова.'),
          href: '/ppf-zastita', image: serviceMenuItems[5].image, alt: serviceMenuItems[5].alt,
          points: [tr('Заштита на избрани панели или поголеми зони','Mbrojtje e paneleve ose zonave më të mëdha','Protection for selected panels or larger areas', 'Заштита изабраних панела или већих површина'), tr('Транспарентен финиш','Përfundim transparent','Transparent finish', 'Прозирни финиш')]
        },
        {
          id: 'home-car-wrap', eyebrow: 'Car wrap',
          title: tr('Промени го изгледот, зачувај го карактерот', 'Ndrysho pamjen, ruaj karakterin', 'Change the look, keep the character', 'Промените изглед, сачувајте карактер'),
          description: tr('Со винилна фолија можеш да му дадеш нов изглед на автомобилот — од целосна промена на боја до внимателно избрани детали. Разгледај различни бои и финиши пред да ја донесеш одлуката.', 'Me film vinili mund t’i japësh automjetit pamje të re — nga ndryshimi i plotë i ngjyrës deri te detajet e zgjedhura. Shiko ngjyra dhe përfundime të ndryshme para vendimit.', 'Vinyl film gives your vehicle a new look, from a full colour change to carefully selected details. Explore colours and finishes before deciding.', 'Винилном фолијом можете дати возилу нов изглед — од потпуне промене боје до пажљиво изабраних детаља. Погледајте различите боје и финише пре него што одлучите.'),
          href: '/wrap', image: serviceMenuItems[4].image, alt: serviceMenuItems[4].alt,
          points: [tr('Целосна или делумна промена на боја','Ndryshim i plotë ose i pjesshëm i ngjyrës','Full or partial colour change', 'Потпуна или делимична промена боје'), tr('Избор на бои и финиши','Zgjedhje e ngjyrave dhe përfundimeve','Choice of colours and finishes', 'Избор боја и финиша')]
        }
  ];

  // Shared class recipes so every button, card and label reads the same across sections.
  const ui = {
    eyebrow: 'font-mono text-xs text-fg-3',
    h2: 'text-3xl font-medium leading-[1.15] tracking-[-0.01em] text-fg sm:text-4xl',
    body: 'text-[15px] leading-relaxed text-fg-2',
    btnPrimary: 'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-ink-900 transition-[background-color,transform] duration-150 ease-out-soft hover:bg-accent-hover active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer',
    btnSecondary: 'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-ink-800 px-5 text-sm font-medium text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[background-color,border-color,transform] duration-150 ease-out-soft hover:bg-ink-750 hover:border-line-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer',
    btnSmall: 'inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-ink-800 px-3 text-sm text-fg transition-colors duration-150 ease-out-soft hover:bg-ink-750 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer',
    navLink: 'text-sm text-fg-2 transition-colors duration-150 ease-out-soft hover:text-fg',
    input: 'h-11 w-full rounded-[10px] border border-line bg-ink-950 px-3 text-sm text-fg placeholder:text-fg-3 transition-colors duration-150 focus:border-accent focus:outline-none',
    label: 'mb-2 block text-[13px] text-fg-2',
  };

  const renderShowcase = (item: typeof homepageShowcaseItems[number], imageFirst: boolean) => (
    <section key={item.id} id={item.id} className="border-t border-line py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className={`grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-16 ${imageFirst ? 'lg:[&>div:first-child]:order-2' : ''}`}>
          <div>
            <div className={ui.eyebrow}>{item.eyebrow}</div>
            <h2 className={`mt-3 ${ui.h2}`}>{item.title}</h2>
            <p className={`mt-4 max-w-xl ${ui.body}`}>{item.description}</p>
            <ul className="mt-8 max-w-xl border-t border-line">
              {item.points.map((point) => (
                <li key={point} className="flex items-center gap-3 border-b border-line py-3 text-sm text-fg">
                  <Check className="h-4 w-4 shrink-0 text-fg-3" />{point}
                </li>
              ))}
            </ul>
            <a href={item.href} className={`mt-8 ${ui.btnSecondary}`}>{tr('Истражи ги решенијата', 'Eksploro zgjidhjet', 'Explore solutions', 'Истражите решења')} <ChevronRight className="h-4 w-4 text-fg-3" /></a>
          </div>
          <a href={item.href} aria-label={item.title} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-ink-850">
            <img src={item.image} alt={item.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out-soft group-hover:opacity-90" />
          </a>
        </div>
      </div>
    </section>
  );

  const contactRow = 'flex items-start gap-3 border-t border-line py-4';

  return (
    <div className="min-h-screen bg-ink-900 text-fg">
      {/* Top bar */}
      <header className="sticky top-0 z-40 w-full border-b border-line bg-ink-900/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <img src={tintologyLogo} alt="Tintology лого – був" className="h-10 w-8 object-contain" />
            <span className="flex flex-col">
              <span className="text-lg font-medium leading-none text-fg">Tintology<span className="text-accent">.</span></span>
              <span className="mt-1 text-xs text-fg-3">{tr('Авто стакла и фолии', 'Xhama dhe filma automjetesh', 'Auto glass and films', 'Ауто стакла и фолије')}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            <a href="#about" className={ui.navLink}>{tr('За нас', 'Rreth nesh', 'About', 'О нама')}</a>
            <a href="#services" className={ui.navLink}>{tr('Услуги', 'Shërbimet', 'Services', 'Услуге')}</a>
            {SHOW_PRICE_LIST && <button type="button" onClick={() => setIsPriceListOpen(true)} className={`${ui.navLink} cursor-pointer`}>{tr('Ценовник', 'Çmimorja', 'Price list', 'Ценовник')}</button>}
            <a href="#simulator" className={ui.navLink}>{tr('Симулатор', 'Simulatori', 'Simulator', 'Симулатор')}</a>
            <a href="#contact" className={ui.navLink}>{tr('Контакт', 'Kontakt', 'Contact', 'Контакт')}</a>
          </nav>

          <div className="hidden items-center gap-4 sm:flex">
            <label className="sr-only" htmlFor="site-language">Language</label>
            <select id="site-language" value={language} onChange={(e) => setLanguage(e.target.value as 'mk' | 'sq' | 'en' | 'sr')} className="h-9 rounded-lg border border-line bg-ink-850 px-2 font-mono text-xs text-fg-2 transition-colors hover:text-fg focus:border-accent focus:outline-none">
              <option value="mk">МК</option><option value="sq">AL</option><option value="en">EN</option><option value="sr">SR</option>
            </select>
            <a href={`tel:${phoneDigits}`} className="hidden font-mono text-sm text-fg-2 transition-colors duration-150 hover:text-fg xl:inline">{siteContent.phone}</a>
            <button onClick={() => setIsModalOpen(true)} className={`${ui.btnPrimary} h-9 px-4`}>
              {tr('Закажи термин', 'Rezervo termin', 'Book an appointment', 'Закажите термин')}
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-2 transition-colors hover:bg-ink-800 hover:text-fg lg:hidden cursor-pointer"
            aria-label={tr('Отвори мени', 'Hap menynë', 'Open menu', 'Отвори мени')}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="animate-enter border-t border-line bg-ink-950 px-6 py-6 lg:hidden">
            <div className="flex flex-col gap-1">
              {[['#about', tr('За нас', 'Rreth nesh', 'About', 'О нама')], ['#services', tr('Услуги', 'Shërbimet', 'Services', 'Услуге')], ['#simulator', tr('Симулатор', 'Simulatori', 'Simulator', 'Симулатор')], ['#contact', tr('Контакт', 'Kontakt', 'Contact', 'Контакт')]].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="flex h-11 items-center text-base text-fg transition-colors hover:text-accent">{label}</a>
              ))}
              {SHOW_PRICE_LIST && <button type="button" onClick={() => { setMobileMenuOpen(false); setIsPriceListOpen(true); }} className="flex h-11 items-center text-base text-fg transition-colors hover:text-accent cursor-pointer">{tr('Ценовник', 'Çmimorja', 'Price list', 'Ценовник')}</button>}
            </div>
            <div className="mt-4 flex items-center gap-3 border-t border-line pt-4 text-sm text-fg-2">
              <span>{tr('Јазик', 'Gjuha', 'Language', 'Језик')}</span>
              <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as 'mk' | 'sq' | 'en' | 'sr')} className="h-9 rounded-lg border border-line bg-ink-850 px-2 text-sm text-fg"><option value="mk">Македонски</option><option value="sq">Shqip</option><option value="en">English</option><option value="sr">Српски</option></select>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button onClick={() => { setMobileMenuOpen(false); setIsModalOpen(true); }} className={ui.btnPrimary}>{tr('Закажи термин', 'Rezervo termin', 'Book an appointment', 'Закажите термин')}</button>
              <a href={`tel:${phoneDigits}`} className={ui.btnSecondary}><Phone className="h-4 w-4 text-fg-3" /><span className="font-mono">{siteContent.phone}</span></a>
              <button onClick={() => { setMobileMenuOpen(false); setIsChatOpen(true); }} className={ui.btnSecondary}><Bot className="h-4 w-4 text-fg-3" />{tr('Прашај го асистентот', 'Pyet asistentin', 'Ask the assistant', 'Питајте асистента')}</button>
            </div>
          </div>
        )}
      </header>

      {/* Opening: who we are, plus the film strip moment */}
      <section id="about" aria-labelledby="home-title" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-16 pb-20 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="animate-enter">
            <div className={ui.eyebrow}>{tr('Кичево, Македонија', 'Kërçovë, Maqedonia', 'Kičevo, Macedonia', 'Кичево, Македонија')}</div>
            <h1 id="home-title" className="mt-4 max-w-xl text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-fg sm:text-5xl lg:text-[56px]">
              {tr('Затемнување стакла, автостакла и фолии', 'Errësim xhamash, xhama automjetesh dhe filma në Kërçovë', 'Window tinting, auto glass and films in Kičevo', 'Затамњивање стакла, аутостакла и фолије')}
            </h1>
            <p className="mt-6 max-w-[36rem] text-lg leading-[1.65] text-fg-2">
              {tr('Нудиме професионално затемнување на стакла, репарација и замена на автостакла, Wrap и заштитни фолии. Секој проект го реализираме со внимание, проверени материјали и прецизна изработка.', 'Ofrojmë errësim profesional të xhamave, riparim dhe zëvendësim të xhamave të automjeteve, Wrap dhe filma mbrojtës. Çdo projekt e realizojmë me kujdes, materiale të dëshmuara dhe punim të përpiktë.', 'We offer professional window tinting, auto glass repair and replacement, car wraps, and protective films. Every project is carried out with care, proven materials, and precise craftsmanship.', 'Нудимо професионално затамњивање стакла, поправку и замену аутостакала, Wrap и заштитне фолије. Сваки пројекат реализујемо са пажњом, провереним материјалима и прецизном израдом.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => setIsModalOpen(true)} className={ui.btnPrimary}>{tr('Закажи термин', 'Rezervo termin', 'Book an appointment', 'Закажите термин')}</button>
              <a href={`tel:${phoneDigits}`} className={ui.btnSecondary}><Phone className="h-4 w-4 text-fg-3" /><span className="font-mono">{siteContent.phone}</span></a>
            </div>
          </div>

          <figure className="animate-enter [animation-delay:60ms]">
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {TINT_LEVELS.map((level) => (
                <a key={level.vlt} href="#simulator" className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-xl">
                  <div className="relative aspect-[3/5] overflow-hidden rounded-xl border border-line-strong bg-ink-850">
                    <img src={architecturalFilmImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 transition-opacity duration-200 ease-out-soft group-hover:opacity-80" style={{ backgroundColor: `rgba(5, 8, 14, ${filmShade(level.vlt)})` }} />
                    <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.10),rgba(255,255,255,0)_45%)]" />
                  </div>
                  <div className="mt-3 font-mono text-xs text-fg sm:text-sm"><span className="hidden sm:inline">VLT </span>{level.label}</div>
                  <div className="mt-1 hidden truncate text-xs text-fg-3 sm:block">{level.name}</div>
                </a>
              ))}
            </div>
            <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm text-fg-2">
              <span>{tr('Ист поглед низ пет фолии', 'E njëjta pamje përmes pesë filmave', 'One view through five films', 'Исти поглед кроз пет фолија')}</span>
              <a href="#simulator" className="inline-flex items-center gap-1 text-fg transition-colors hover:text-accent">{tr('Пробај во симулаторот', 'Provo në simulator', 'Try it in the simulator', 'Испробајте симулатор')}<ChevronRight className="h-4 w-4" /></a>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 border-t border-line py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className={ui.h2}>{tr('Услуги', 'Shërbimet', 'Services', 'Услуге')}</h2>
            <p className={`max-w-md ${ui.body}`}>
              {tr('Стакла, фолии и заштита за автомобили, домови и објекти', 'Xhama, filma dhe mbrojtje për automjete, shtëpi dhe objekte', 'Glass, films and protection for vehicles, homes and buildings', 'Стакла, фолије и заштита за аутомобиле, куће и пословне просторе')}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {serviceMenuItems.map((item, index) => (
              <a key={item.href + item.title} href={item.href} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-850 transition-colors duration-150 ease-out-soft hover:border-line-strong hover:bg-ink-800">
                <div className="relative aspect-[16/9] overflow-hidden bg-ink-800">
                  <img src={item.image} alt={item.alt} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className={ui.eyebrow}>{String(index + 1).padStart(2, '0')}</div>
                  <h3 className="mt-2 text-base font-medium text-fg">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-2">{item.description}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm text-fg-2 transition-colors group-hover:text-fg">{tr('Повеќе информации', 'Më shumë informacion', 'More information', 'Више информација')}<ChevronRight className="h-4 w-4" /></span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Placeholders keep the #simulator and #product-catalog anchors valid until the chunks load. */}
      <LoadWhenNearViewport placeholder={<section id="simulator" className="min-h-[600px] border-t border-line bg-ink-900" />}>
        <CarStudio content={siteContent} onBook={handleStudioBooking} />
      </LoadWhenNearViewport>

      <LoadWhenNearViewport placeholder={<section id="product-catalog" className="min-h-[600px] border-t border-line bg-ink-900" />}>
        <ProductCatalog />
      </LoadWhenNearViewport>

      {homepageShowcaseItems.slice(0, 3).map((item, index) => renderShowcase(item, index % 2 === 1))}

      <section id="home-films-for-buildings" className="border-t border-line py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-16">
            <div>
              <div className={ui.eyebrow}>{tr('Домови и објекти', 'Shtëpi dhe objekte', 'Homes and buildings', 'Куће и пословни објекти')}</div>
              <h2 className={`mt-3 ${ui.h2}`}>{tr('Фолии за домови и објекти', 'Filma për shtëpi dhe objekte', 'Films for homes and buildings', 'Фолије за куће и пословне просторе')}</h2>
              <p className={`mt-4 max-w-xl ${ui.body}`}>{tr('Решенија за контрола на сончевата топлина, приватност, заштита и декоративен изглед на стаклените површини.', 'Zgjidhje për kontrollin e nxehtësisë diellore, privatësi, mbrojtje dhe pamje dekorative të sipërfaqeve prej xhami.', 'Solutions for solar heat control, privacy, protection and decorative glass finishes.', 'Решења за контролу сунчеве топлине, приватност, заштиту и декоративни изглед стаклених површина.')}</p>
              <a href="/folii-za-domovi-i-objekti" className={`mt-8 ${ui.btnSecondary}`}>{tr('Истражи ги решенијата', 'Eksploro zgjidhjet', 'Explore solutions', 'Истражите решења')} <ChevronRight className="h-4 w-4 text-fg-3" /></a>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[
                { title: tr('Куќи и станбени објекти','Shtëpi dhe objekte banimi','Homes and residential buildings', 'Куће и стамбени објекти'), image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85', alt: 'Модерна куќа со големи стаклени прозорци', href: '/folii-za-domovi-i-objekti#architectural-solar' },
                { title: tr('Стаклени фасади','Fasada xhami','Glass facades', 'Стаклене фасаде'), image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85', alt: 'Современа зграда со стаклена фасада', href: '/folii-za-domovi-i-objekti#architectural-privacy' },
                { title: tr('Кровни прозорци','Dritare çatie','Roof windows', 'Прозори на крову'), image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85', alt: 'Светол поткровен простор со кровни прозорци', href: '/folii-za-domovi-i-objekti#architectural-safety' },
                { title: tr('Стаклени покриви','Çati xhami','Glass roofs', 'Стаклени кровови'), image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=85', alt: 'Архитектура со стаклен покрив и природна светлина', href: '/folii-za-domovi-i-objekti#architectural-decorative' },
              ].map((item) => (
                <a key={item.title} href={item.href} className="group block">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl border border-line bg-ink-850">
                    <img src={item.image} alt={item.alt} loading="lazy" className="h-full w-full object-cover transition-opacity duration-300 ease-out-soft group-hover:opacity-90" />
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-sm text-fg-2 transition-colors group-hover:text-fg">{item.title}<ChevronRight className="h-4 w-4" /></div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="home-shower-film" className="border-t border-line py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-16 lg:px-8">
          <div className="lg:order-2">
            <div className={ui.eyebrow}>{tr('Туш кабини', 'Kabina dushi', 'Shower glass', 'Туш кабине')}</div>
            <h2 className={`mt-3 ${ui.h2}`}>{tr('Фолија за туш кабини против бигор', 'Film për kabina dushi kundër gëlqeres', 'Anti-limescale film for shower glass', 'Фолија за туш кабине против бигора')}</h2>
            <p className={`mt-4 max-w-xl ${ui.body}`}>{tr('Специјална фолија за стакло на туш кабини, наменета да го олесни чистењето и да го намали задржувањето на капки и наслаги. Ефектот зависи од конкретниот производ и правилното одржување.', 'Film i posaçëm për xhamin e kabinave të dushit, i projektuar për të lehtësuar pastrimin dhe për të zvogëluar mbetjen e pikave dhe depozitave. Efekti varet nga produkti dhe mirëmbajtja.', 'Specialist film for shower glass, designed to make cleaning easier and reduce water spotting and deposits. Results depend on the specific product and correct care.', 'Специјална фолија за стакло туш кабина, намењена да олакша чишћење и смањи задржавање капи и наслага. Ефекат зависи од конкретног производа и правилног одржавања.')}</p>
            <a href="/folii-za-domovi-i-objekti#tuskabini" className={`mt-8 ${ui.btnSecondary}`}>{tr('Повеќе информации', 'Më shumë informacion', 'More information', 'Више информација')} <ChevronRight className="h-4 w-4 text-fg-3" /></a>
          </div>
          <a href="/folii-za-domovi-i-objekti#tuskabini" className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-ink-850">
            <img src={siteContent.showerFilmImage || DEFAULT_SITE_CONTENT.showerFilmImage} alt="Стаклена туш кабина со заштитна фолија" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out-soft group-hover:opacity-90" />
          </a>
        </div>
      </section>

      {homepageShowcaseItems.slice(3).reverse().map((item, index) => renderShowcase(item, index % 2 === 0))}

      {/* Contact and location */}
      <section id="contact" className="scroll-mt-24 border-t border-line bg-ink-950 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <div className={ui.eyebrow}>{tr('Термин и процена', 'Termin dhe vlerësim', 'Booking and estimates', 'Термин и процена')}</div>
            <h2 className={`mt-3 ${ui.h2}`}>{tr('Посетете нè во Кичево или испратете прашање', 'Na vizitoni në Kërçovë ose dërgoni një pyetje', 'Visit us in Kičevo or send a question', 'Посетите нас у Кичеву или пошаљите питање')}</h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-ink-850 p-6 sm:p-8">
              <div className="text-[13px] text-fg-2">{tr('Телефон', 'Telefoni', 'Phone', 'Телефон')}</div>
              <a href={`tel:${phoneDigits}`} className="mt-2 block font-mono text-3xl text-fg transition-colors hover:text-accent">{siteContent.phone}</a>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                <a href={`tel:${phoneDigits}`} className={ui.btnPrimary}><Phone className="h-4 w-4" />{tr('Повикај', 'Telefono', 'Call', 'Позовите')}</a>
                <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" className={ui.btnSecondary}><MessageSquare className="h-4 w-4 text-fg-3" />WhatsApp</a>
                <a href={`viber://chat?number=${encodeURIComponent(viberDigits)}`} className={ui.btnSecondary}><MessageCircle className="h-4 w-4 text-fg-3" />Viber</a>
              </div>
              <div className="mt-2 font-mono text-xs text-fg-3">Viber +381 63 776 3650</div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm">
                <a href="https://share.google/EltPox09uP1jm3fEp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-2 transition-colors hover:text-fg"><Instagram className="h-4 w-4 text-fg-3" />Instagram</a>
                <a href="https://share.google/jnaOpcULrSu5pJLOj" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-2 transition-colors hover:text-fg"><Facebook className="h-4 w-4 text-fg-3" />Facebook</a>
                <a href="https://tintology.mk/" className="inline-flex items-center gap-2 text-fg-2 transition-colors hover:text-fg"><Globe className="h-4 w-4 text-fg-3" />tintology.mk</a>
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-line bg-ink-850 p-6 sm:p-8">
              <div className={`${contactRow} border-t-0 pt-0`}>
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fg-3" />
                <div>
                  <div className="text-[13px] text-fg-2">{tr('Локација', 'Vendndodhja', 'Location', 'Локација')}</div>
                  <div className="mt-1 text-base text-fg">{siteContent.location}</div>
                  <p className="mt-1 text-sm text-fg-3">{tr('За насоки и точна локација контактирајте нè', 'Për udhëzime dhe vendndodhjen e saktë na kontaktoni', 'Contact us for directions and the exact location', 'За упутства и тачну локацију контактирајте нас')}</p>
                </div>
              </div>
              <div className={contactRow}>
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-fg-3" />
                <div>
                  <div className="text-[13px] text-fg-2">{tr('Работно време', 'Orari i punës', 'Opening hours', 'Радно време')}</div>
                  <div className="mt-1 text-base text-fg">{siteContent.hours}</div>
                </div>
              </div>
              <a href="https://maps.google.com/?q=Osoj,Kicevo,North+Macedonia" target="_blank" rel="noopener noreferrer" className={`mt-auto ${ui.btnSecondary}`}>
                <ExternalLink className="h-4 w-4 text-fg-3" />{tr('Отвори во Google Maps', 'Hap në Google Maps', 'Open in Google Maps', 'Отвори у Google Maps')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-ink-950 py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-line pb-8 md:flex-row">
            <div className="flex items-center gap-3">
              <img src={tintologyLogo} alt="Tintology лого – був" className="h-10 w-8 object-contain" />
              <span className="text-lg font-medium text-fg">Tintology<span className="text-accent">.</span></span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
              <a href="#services" className={ui.navLink}>{tr('Услуги', 'Shërbimet', 'Services', 'Услуге')}</a>
              {SHOW_PRICE_LIST && <button type="button" onClick={() => setIsPriceListOpen(true)} className={`${ui.navLink} cursor-pointer`}>{tr('Ценовник', 'Çmimorja', 'Price list', 'Ценовник')}</button>}
              <a href="#simulator" className={ui.navLink}>{tr('Симулатор', 'Simulatori', 'Simulator', 'Симулатор')}</a>
              <a href="#product-catalog" className={ui.navLink}>{tr('Каталог', 'Katalogu', 'Catalogue', 'Каталог')}</a>
              <a href="#contact" className={ui.navLink}>{tr('Локација', 'Vendndodhja', 'Location', 'Локација')}</a>
            </div>
            <a href={`tel:${phoneDigits}`} className="font-mono text-sm text-fg-2 transition-colors hover:text-fg">{siteContent.phone}</a>
          </div>
          <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-fg-3 sm:flex-row">
            <p>© 2026 Tintology Кичево. {tr('Сите права задржани', 'Të gjitha të drejtat e rezervuara', 'All rights reserved', 'Сва права задржана')}</p>
            <p>{tr('Затемнување стакла и автостакла во Кичево', 'Errësim xhamash dhe xhama automjetesh në Kërçovë', 'Window tinting and auto glass in Kičevo', 'Затамњивање стакла и аутостакала у Кичеву')}</p>
          </div>
        </div>
      </footer>

      {/* Assistant trigger */}
      {!isChatOpen && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setIsChatOpen(true)}
            className="flex h-11 items-center gap-2 rounded-full border border-line-strong bg-ink-800 px-4 text-sm text-fg shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-[background-color,transform] duration-150 ease-out-soft hover:bg-ink-750 active:scale-[.98] cursor-pointer"
            aria-label={tr('Прашај го асистентот', 'Pyet asistentin', 'Ask the assistant', 'Питајте асистента')}
          >
            <Bot className="h-4 w-4 text-fg-2" />
            <span className="hidden sm:inline">{tr('Прашај го асистентот', 'Pyet asistentin', 'Ask the assistant', 'Питајте асистента')}</span>
          </button>
        </div>
      )}

      {isChatOpen && (
        <div className="animate-enter fixed bottom-4 right-4 z-50 flex h-[580px] max-h-[85vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-line-strong bg-ink-850 shadow-[0_16px_48px_rgba(0,0,0,0.5)] sm:bottom-6 sm:right-6 sm:w-[420px]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-ink-800 text-fg-2">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-fg">{tr('Tintology асистент', 'Asistenti Tintology', 'Tintology assistant', 'Tintology асистент')}</div>
                <div className="text-xs text-fg-3">{tr('Фолии, А-тест и термини', 'Filma, A-test dhe termine', 'Films, A-test and bookings', 'Фолије, А-тест и термини')}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setChatMessages([{ role: 'model', text: 'Разговорот е ресетиран. Како можам да ви помогнам денес?' }])}
                title={tr('Ресетирај разговор', 'Rinis bisedën', 'Reset conversation', 'Ресетуј разговор')}
                aria-label={tr('Ресетирај разговор', 'Rinis bisedën', 'Reset conversation', 'Ресетуј разговор')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-3 transition-colors hover:bg-ink-800 hover:text-fg cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button onClick={() => setIsChatOpen(false)} aria-label={tr('Затвори', 'Mbyll', 'Close', 'Затвори')} className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-3 transition-colors hover:bg-ink-800 hover:text-fg cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line px-3 py-2 text-xs whitespace-nowrap">
            {[
              ['Како функционира А-тестот и дали добивам сертификат?', 'Како се вади А-тест?'],
              ['Кој процент на затемнување ми го препорачувате за задни стакла?', 'Кој процент е најдобар?'],
              ['Колку време по монтажата не смеам да ги отворам прозорите?', 'Кога се спуштаат прозори?'],
            ].map(([prompt, label]) => (
              <button key={label} onClick={() => handleSendChat(prompt)} className="h-7 rounded-md border border-line bg-ink-800 px-2 text-fg-2 transition-colors hover:bg-ink-750 hover:text-fg cursor-pointer">{label}</button>
            ))}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-ink-750 text-fg' : 'border border-line bg-ink-900 text-fg-2'}`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-xl border border-line bg-ink-900 px-3 py-3">
                  <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-3" />
                  <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-3 [animation-delay:150ms]" />
                  <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-3 [animation-delay:300ms]" />
                  <span className="sr-only">Размислувам</span>
                </div>
              </div>
            )}
            <div ref={chatMessagesEndRef} />
          </div>

          <div className="border-t border-line p-3">
            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={tr('Прашање за фолии или термин', 'Pyetje për filma ose termin', 'Ask about films or booking', 'Питање о фолијама или термину')}
                className={`${ui.input} h-10`}
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isChatLoading}
                aria-label={tr('Испрати', 'Dërgo', 'Send', 'Пошаљи')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent text-ink-900 transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Price list */}
      {SHOW_PRICE_LIST && isPriceListOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/90 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Tintology ценовник"
          onClick={() => setIsPriceListOpen(false)}
        >
          <div className="animate-enter relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-ink-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-medium text-fg">{tr('Ценовник', 'Çmimorja', 'Price list', 'Ценовник')}</h2>
                <p className="mt-1 text-xs text-fg-3">{tr('Сите цени се во македонски денари', 'Të gjitha çmimet janë në denarë maqedonas', 'All prices are in Macedonian denars', 'Све цене су у македонским денарима')}</p>
              </div>
              <button type="button" onClick={() => setIsPriceListOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg-2 transition-colors hover:bg-ink-800 hover:text-fg cursor-pointer" aria-label="Затвори ценовник">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 sm:p-6">
              {/* Car-window film price matrix (spreadsheet): Standard + Nanoceramic per vehicle. */}
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-medium text-fg">{tr('Ценовник на фолии за автомобилски стакла', 'Çmimorja e filmave për xhamat e automjetit', 'Car-window film price list', 'Ценовник фолија за аутостакла')}</h3>
                <div className="overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-ink-850 text-fg-3">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">{tr('Област', 'Zona', 'Area', 'Област')}</th>
                        <th className="px-3 py-2 text-left font-medium">{tr('Пакет', 'Paketa', 'Package', 'Пакет')}</th>
                        {VEHICLE_OPTIONS.map((v) => <th key={v.id} className="px-3 py-2 text-right font-medium">{v.name}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {(['all', 'rear', 'front', 'tif'] as const).map((area) => (
                        <React.Fragment key={area}>
                          <tr className="border-t border-line">
                            <td rowSpan={2} className="px-3 py-2 align-top font-medium text-fg">{({ all: tr('Сите стакла (освен предно ветробранско)', 'Të gjitha xhamat (përveç parašoferništa)', 'All glass (except front windshield)', 'Сва стакла (осим предњег ветробрана)'), rear: tr('Заден дел', 'Mbrapa', 'Rear', 'Задњи део'), front: tr('Преден дел (возач / совозач)', 'Pjesa e përparme (shofer / pasagjer)', 'Front (driver / passenger)', 'Предњи део (возач / сувозач)'), tif: tr('TIF – заден дел', 'TIF – mbrapa', 'TIF – rear', 'TIF – задњи део') } as const)[area]}</td>
                            <td className="px-3 py-2 text-fg-2">Standard · 10 {tr('год.', 'vjet', 'yrs', 'год.')}</td>
                            {VEHICLE_OPTIONS.map((v) => <td key={v.id} className="whitespace-nowrap px-3 py-2 text-right font-mono text-fg">{siteContent.prices[area].standard[v.priceIndex].toLocaleString('mk-MK')} {tr('ден', 'den', 'MKD', 'ден')}</td>)}
                          </tr>
                          <tr className="border-t border-line">
                            <td className="px-3 py-2 text-fg-2">Nanoceramic · 15 {tr('год.', 'vjet', 'yrs', 'год.')}</td>
                            {VEHICLE_OPTIONS.map((v) => <td key={v.id} className="whitespace-nowrap px-3 py-2 text-right font-mono text-fg">{siteContent.prices[area].lux[v.priceIndex].toLocaleString('mk-MK')} {tr('ден', 'den', 'MKD', 'ден')}</td>)}
                          </tr>
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="animate-enter relative w-full max-w-lg rounded-2xl border border-line-strong bg-ink-850 p-6 sm:p-8">
            <button
              onClick={() => { setIsModalOpen(false); setModalSuccess(false); }}
              aria-label={tr('Затвори', 'Mbyll', 'Close', 'Затвори')}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-lg text-fg-3 transition-colors hover:bg-ink-800 hover:text-fg cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {modalSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-accent" />
                <h3 className="text-2xl font-medium text-fg">{tr('Пораката е подготвена во WhatsApp', 'Mesazhi është gati në WhatsApp', 'Your message is ready in WhatsApp', 'Порука је припремљена у WhatsApp-у')}</h3>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-fg-2">
                  {tr('Испратете ја пораката во WhatsApp. Ќе ве контактираме за да го потврдиме терминот.', 'Dërgojeni mesazhin në WhatsApp. Do t’ju kontaktojmë për të konfirmuar terminin.', 'Send the message in WhatsApp. We will contact you to confirm the appointment.', 'Пошаљите поруку у WhatsApp. Контактираћемо вас да потврдимо термин.')}
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className={ui.eyebrow}>{tr('Резервација', 'Rezervim', 'Booking', 'Резервација')}</div>
                  <h3 className="mt-2 text-2xl font-medium text-fg">{tr('Закажи термин во Tintology', 'Rezervo termin në Tintology', 'Book at Tintology', 'Закажите термин у Tintology')}</h3>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="bk-name" className={ui.label}>{tr('Име и презиме', 'Emri dhe mbiemri', 'Full name', 'Име и презиме')}</label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-3" />
                      <input id="bk-name" type="text" required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className={`${ui.input} pl-10`} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bk-phone" className={ui.label}>{tr('Телефон', 'Telefoni', 'Phone', 'Телефон')}</label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-3" />
                        <input id="bk-phone" type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="07X XXX XXX" className={`${ui.input} pl-10 font-mono`} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="bk-date" className={ui.label}>{tr('Посакуван датум', 'Data e dëshiruar', 'Preferred date', 'Жељени датум')}</label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-3" />
                        <input id="bk-date" type="date" required value={formData.preferredDate} onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })} className={`${ui.input} pl-10`} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-car" className={ui.label}>{tr('Марка и модел', 'Marka dhe modeli', 'Make and model', 'Марка и модел')}</label>
                    <div className="relative">
                      <Car className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-3" />
                      <input id="bk-car" type="text" required value={formData.vehicleModel} onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })} placeholder="Audi A6 2019" className={`${ui.input} pl-10`} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bk-service" className={ui.label}>{tr('Услуга', 'Shërbimi', 'Service', 'Услуга')}</label>
                      <select id="bk-service" value={formData.serviceType} onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })} className={ui.input}>
                        <option value="Затемнување на стакла">Затемнување на стакла</option>
                        <option value="УВ и Топлинска заштита">УВ и топлинска заштита</option>
                        <option value="Замена на автостакла">Замена на автостакла</option>
                        <option value="PPF заштита на фарови">PPF заштита на фарови</option>
                        <option value="PVC затемнување на стоп-светла">PVC затемнување на стоп-светла</option>
                        <option value="Поправка на предно ветробранско стакло">Поправка на предно ветробранско стакло (до 3 cm)</option>
                        <option value="Kameleon фолија за ветробранско стакло">Kameleon фолија за ветробранско стакло</option>
                        <option value="Вадење на стара фолија">Вадење на стара фолија</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bk-tint" className={ui.label}>{tr('Процент на фолија', 'Përqindja e filmit', 'Tint level', 'Проценат фолије')}</label>
                      <select id="bk-tint" value={formData.tintPreference} onChange={(e) => setFormData({ ...formData, tintPreference: e.target.value })} className={ui.input}>
                        <option value="5% Limo Black">5% Limo Black</option>
                        <option value="20% Dark Sport">20% Dark Sport (препорачано)</option>
                        <option value="35% Medium Smoke">35% Medium Smoke</option>
                        <option value="50% Light Smoke">50% Light Smoke</option>
                        <option value="70% Nano-Ceramic Clear">70% Nano-Ceramic Clear</option>
                        <option value="Не сум сигурен (совет на лице место)">Совет на лице место</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-note" className={ui.label}>{tr('Забелешка, по избор', 'Shënim, opsional', 'Note, optional', 'Напомена, опционо')}</label>
                    <textarea id="bk-note" rows={2} value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} className={`${ui.input} h-auto resize-none py-2`} />
                  </div>

                  <button type="submit" className={`${ui.btnPrimary} mt-2 w-full`}>
                    {tr('Испрати преку WhatsApp', 'Dërgo përmes WhatsApp', 'Send via WhatsApp', 'Пошаљи преко WhatsApp-а')}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * How dark a film chip in the opening strip looks, as the opacity of a near-black layer over the photo.
 * vlt is visible light transmission in percent: 5 means only 5% of light gets through.
 */
function filmShade(vlt: number): number {
  // TODO(human): map VLT to overlay opacity so the five chips read as real film, not a linear ramp.
  return Math.max(0.08, Math.min(0.92, 1 - vlt / 100));
}
