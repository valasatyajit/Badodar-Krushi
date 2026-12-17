import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CloudRain,
  Droplets,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Menu,
  RefreshCw,
  Search,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import {
  DEMO_ANNOUNCEMENTS,
  DEMO_ARTICLES,
  DEMO_MARKET_PRICES,
  DEMO_NOTIFICATIONS,
  DEMO_WEATHER_REPORTS,
  HERO_FIELDS_IMAGE,
  VERIFIED_SCHEMES,
} from '../data/phase1Data';
import {
  AllPublishedData,
  fetchAllPublishedPortalData,
  FirestoreUnavailableError,
  registerWebPushToken,
} from '../firebase/contentService';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import { AgricultureCategory, AttachmentPreview, Language } from '../types/agriculture';
import { sanitizeSearchQuery } from '../utils/validation';
import { AttachmentModal } from './AttachmentModal';
import { FarmingCalculators } from './FarmingCalculators';
import { ResilientImage } from './ResilientImage';

interface ViewerHomePageProps {
  language: Language;
  firestoreOnline?: boolean | null;
  onToggleLanguage: () => void;
  onBackToWelcome: () => void;
  onGoToAdminLogin: () => void;
}

const AGRI_CATEGORIES: Array<AgricultureCategory | 'all'> = [
  'all',
  'groundnut',
  'cotton',
  'sesame',
  'wheat',
  'seeds',
  'fertilizers',
  'irrigation',
  'diseases_pests',
  'harvesting',
  'farming_techniques',
];

const EMPTY_PUBLISHED: AllPublishedData = {
  weatherReports: [],
  articles: [],
  schemes: [],
  marketPrices: [],
  announcements: [],
  notifications: [],
};

export function ViewerHomePage({
  language,
  firestoreOnline,
  onToggleLanguage,
  onBackToWelcome,
  onGoToAdminLogin,
}: ViewerHomePageProps) {
  const t = UI_TEXT[language];
  const catLabels = CATEGORY_LABELS[language];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AgricultureCategory | 'all'>('all');
  const [showDemoPreview, setShowDemoPreview] = useState(false);
  const [activeAttachment, setActiveAttachment] = useState<AttachmentPreview | null>(null);
  const [liveData, setLiveData] = useState<AllPublishedData>(EMPTY_PUBLISHED);
  const [loadingLive, setLoadingLive] = useState(true);
  const [liveErrorKind, setLiveErrorKind] = useState<'offline' | 'rules' | null>(null);
  const [notifStatus, setNotifStatus] = useState<'idle' | 'granted' | 'denied' | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    return 'idle';
  });

  const loadPublishedData = useCallback(async () => {
    setLoadingLive(true);
    setLiveErrorKind(null);
    try {
      const data = await fetchAllPublishedPortalData();
      setLiveData(data);
    } catch (err: unknown) {
      if (err instanceof FirestoreUnavailableError) {
        setLiveErrorKind('offline');
      } else {
        setLiveErrorKind('rules');
      }
      setLiveData(EMPTY_PUBLISHED);
    } finally {
      setLoadingLive(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedData();
  }, [loadPublishedData]);

  const query = sanitizeSearchQuery(searchInput);

  const weatherReports = useMemo(() => {
    const live = liveData.weatherReports.filter((item) => item.language === language);
    const source = live.length > 0 ? live : showDemoPreview ? DEMO_WEATHER_REPORTS.filter((i) => i.language === language) : [];
    return source.filter(
      (item) =>
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.warningText.toLowerCase().includes(query)
    );
  }, [liveData.weatherReports, showDemoPreview, language, query]);

  const articles = useMemo(() => {
    const live = liveData.articles.filter((item) => item.language === language);
    const source = live.length > 0 ? live : showDemoPreview ? DEMO_ARTICLES.filter((i) => i.language === language) : [];
    return source.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        (item.summary || '').toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        catLabels[item.category].toLowerCase().includes(query)
      );
    });
  }, [liveData.articles, showDemoPreview, language, selectedCategory, query, catLabels]);

  const schemes = useMemo(() => {
    const live = liveData.schemes.filter((item) => item.language === language);
    const combined = [...live, ...VERIFIED_SCHEMES.filter((item) => item.language === language)];
    return combined.filter((item) => {
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.eligibility.toLowerCase().includes(query)
      );
    });
  }, [liveData.schemes, language, query]);

  const marketPrices = useMemo(() => {
    const live = liveData.marketPrices.filter((item) => item.language === language);
    const source = live.length > 0 ? live : showDemoPreview ? DEMO_MARKET_PRICES.filter((i) => i.language === language) : [];
    return source.filter(
      (item) =>
        !query ||
        item.cropName.toLowerCase().includes(query) ||
        item.marketSource.toLowerCase().includes(query)
    );
  }, [liveData.marketPrices, showDemoPreview, language, query]);

  const announcements = useMemo(() => {
    const live = liveData.announcements.filter((item) => item.language === language);
    const source = live.length > 0 ? live : showDemoPreview ? DEMO_ANNOUNCEMENTS.filter((i) => i.language === language) : [];
    return source.filter(
      (item) =>
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );
  }, [liveData.announcements, showDemoPreview, language, query]);

  const notifications = useMemo(() => {
    const live = liveData.notifications.filter((item) => item.language === language);
    const source = live.length > 0 ? live : showDemoPreview ? DEMO_NOTIFICATIONS.filter((i) => i.language === language) : [];
    return source.filter(
      (item) =>
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );
  }, [liveData.notifications, showDemoPreview, language, query]);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        setNotifStatus('granted');
        await registerWebPushToken();
      } else if (result === 'denied') {
        setNotifStatus('denied');
      }
    } catch {
      setNotifStatus('unsupported');
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAFBF8] text-[#132419] flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#DCE4D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0"
          >
            {t.brandShort}
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3D5244]">
            <a href="#weather" className="hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0">
              {t.navWeather}
            </a>
            <a href="#agriculture" className="hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0">
              {t.navAgri}
            </a>
            <a href="#schemes" className="hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0">
              {t.navSchemes}
            </a>
            <a href="#market" className="hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0">
              {t.navMarket}
            </a>
            <a href="#calculators" className="hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0">
              {t.navCalc}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
              {t.langSwitchLabel}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.closeModal : 'Menu'}
              className="lg:hidden inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-[#DCE4D8] text-[#14532D] hover:bg-[#F2F6F0]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#DCE4D8] bg-white px-4 py-3 flex flex-col gap-1"
          >
            {[
              { href: '#weather', label: t.navWeather },
              { href: '#agriculture', label: t.navAgri },
              { href: '#schemes', label: t.navSchemes },
              { href: '#market', label: t.navMarket },
              { href: '#calculators', label: t.navCalc },
              { href: '#announcements', label: t.newsSectionTitle },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg text-sm font-medium text-[#132419] hover:bg-[#F2F6F0]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBackToWelcome();
              }}
              className="text-left py-2.5 px-3 rounded-lg text-sm font-medium text-[#166534] hover:bg-[#F2F6F0]"
            >
              {t.switchToWelcome}
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Hero & Search Toolbar */}
        <section className="border-b border-[#DCE4D8] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#4B5E51]">{t.villageLocation}</p>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#132419] leading-[1.2]">
                    {t.brandFull}
                  </h1>
                  <p className="text-sm sm:text-base text-[#3D5244] max-w-2xl leading-relaxed">
                    {t.welcomeSubtitle}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#4B5E51] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <label htmlFor="viewer-search" className="sr-only">
                      {t.searchPlaceholder}
                    </label>
                    <input
                      id="viewer-search"
                      type="search"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full pl-10 pr-4 py-3 text-sm bg-[#FAFBF8] border border-[#CBD5C7] rounded-lg text-[#132419] placeholder:text-[#5F7365] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                    />
                  </div>
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      className="px-4 py-2.5 text-sm font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg whitespace-nowrap shrink-0"
                    >
                      {t.clearSearch}
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#DCE4D8] min-h-[180px]">
                <ResilientImage
                  src={HERO_FIELDS_IMAGE}
                  alt={t.brandFull}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Firebase Status & Optional Demo Layout Preview Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#FEF9C3]/55 border border-[#EAB308]/35">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#713F12]">{t.demoBannerTitle}</p>
                <p className="text-xs text-[#713F12]/90 leading-relaxed">
                  {liveErrorKind === 'offline' || firestoreOnline === false
                    ? language === 'gu'
                      ? 'badodar-krushi માં હજી Firestore (default) ડેટાબેઝ બનાવેલ નથી અથવા નેટવર્ક ઓફલાઇન છે. Firebase Console માં Firestore બનાવ્યા પછી રિફ્રેશ કરો — ત્યાં સુધી Demo પૂર્વાવલોકન અને ગણતરી ચાલુ છે.'
                      : 'Firestore (default) database is not yet created in badodar-krushi or the client is offline. Create Firestore Database in Firebase Console then refresh — Demo preview and calculators remain usable.'
                    : liveErrorKind === 'rules'
                    ? language === 'gu'
                      ? 'Firestore નિયમો (firestore.rules) Deploy કર્યા પછી અહીં સાચો ડેટા લોડ થશે. ત્યાં સુધી Demo પૂર્વાવલોકન જોઈ શકાય છે.'
                      : 'Firestore rules need deployment to read live data. You can preview the Demo layout below.'
                    : t.demoBannerText}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={loadPublishedData}
                  aria-label={language === 'gu' ? 'ડેટા રિફ્રેશ કરો' : 'Refresh published data'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white text-[#14532D] border border-[#CBD5C7] hover:bg-[#F2F6F0] min-h-[40px]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {language === 'gu' ? 'રિફ્રેશ' : 'Refresh'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDemoPreview((prev) => !prev)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#132419] border border-[#CBD5C7] hover:bg-[#F2F6F0] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  {showDemoPreview ? t.demoToggleEmpty : t.demoToggleShow}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Manual Weather Section */}
        <section id="weather" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#DCE4D8] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#854D0E]">{t.manualWeatherBadge}</p>
              <h2 className="text-2xl font-bold text-[#132419]">{t.weatherSectionTitle}</h2>
              <p className="text-sm text-[#4B5E51]">{t.weatherSectionSub}</p>
            </div>
          </div>

          {weatherReports.length === 0 ? (
            <div className="bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#132419]">{t.emptyWeatherTitle}</h3>
                <p className="text-sm text-[#4B5E51] max-w-2xl">{t.emptyWeatherDesc}</p>
              </div>
              <button
                type="button"
                aria-label={`${t.weatherSectionTitle}: ${t.demoToggleShow}`}
                onClick={() => setShowDemoPreview(true)}
                className="px-4 py-2 text-xs font-semibold text-[#166534] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {t.demoToggleShow}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {weatherReports.map((report) => (
                <article
                  key={report.id}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#854D0E]">
                        {report.isDemo ? t.demoBadge : t.manualWeatherBadge} · {t.reportDateLabel}:{' '}
                        <span className="font-mono tabular-nums">{report.reportDate}</span>
                      </p>
                      <h3 className="text-xl font-bold text-[#132419]">{report.title}</h3>
                      <p className="text-sm text-[#3D5244] leading-relaxed">{report.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      {report.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveAttachment({
                              title: report.title,
                              type: 'image',
                              url: report.imageUrl!,
                            })
                          }
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg whitespace-nowrap min-h-[40px]"
                        >
                          <ImageIcon className="w-4 h-4" aria-hidden="true" />
                          {t.viewImage}
                        </button>
                      )}
                      {report.pdfUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveAttachment({
                              title: report.title,
                              type: 'pdf',
                              url: report.pdfUrl!,
                              fileName: report.pdfName,
                            })
                          }
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg whitespace-nowrap min-h-[40px]"
                        >
                          <FileText className="w-4 h-4" aria-hidden="true" />
                          {t.viewPdf}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#E5ECE2]">
                    <div className="p-3.5 rounded-lg bg-[#FAFBF8] border border-[#E5ECE2]">
                      <div className="flex items-center gap-2 text-xs text-[#4B5E51] mb-1">
                        <Thermometer className="w-4 h-4 text-[#166534]" aria-hidden="true" />
                        <span>{t.tempLabel}</span>
                      </div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
                        {report.temperatureC}°C
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-[#FAFBF8] border border-[#E5ECE2]">
                      <div className="flex items-center gap-2 text-xs text-[#4B5E51] mb-1">
                        <CloudRain className="w-4 h-4 text-[#166534]" aria-hidden="true" />
                        <span>{t.rainLabel}</span>
                      </div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
                        {report.rainfallMm} mm
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-[#FAFBF8] border border-[#E5ECE2]">
                      <div className="flex items-center gap-2 text-xs text-[#4B5E51] mb-1">
                        <Wind className="w-4 h-4 text-[#166534]" aria-hidden="true" />
                        <span>{t.windLabel}</span>
                      </div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
                        {report.windKmh} km/h
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-[#FAFBF8] border border-[#E5ECE2]">
                      <div className="flex items-center gap-2 text-xs text-[#4B5E51] mb-1">
                        <Droplets className="w-4 h-4 text-[#166534]" aria-hidden="true" />
                        <span>{t.humidityLabel}</span>
                      </div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
                        {report.humidityPercent}%
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4B5E51]">
                    <span>
                      <strong className="text-[#132419]">{t.warningLabel}:</strong>{' '}
                      {report.warningText || (language === 'gu' ? 'કોઈ ચેતવણી નથી' : 'None')}
                    </span>
                    <span className="font-mono tabular-nums">
                      {t.updatedLabel}: {report.updatedAt}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 2. Agriculture Information Section (10 Categories) */}
        <section id="agriculture" className="border-t border-[#DCE4D8] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#132419]">{t.agriSectionTitle}</h2>
              <p className="text-sm text-[#4B5E51]">{t.agriSectionSub}</p>
            </div>

            <div
              role="group"
              aria-label={t.agriSectionTitle}
              className="flex flex-wrap gap-1.5 p-2 bg-[#F2F6F0] border border-[#DCE4D8] rounded-xl"
            >
              {AGRI_CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                      isSelected
                        ? 'bg-[#166534] text-white'
                        : 'bg-white text-[#2E4A36] border border-[#DCE4D8] hover:bg-[#FAFBF8]'
                    }`}
                  >
                    {catLabels[category]}
                  </button>
                );
              })}
            </div>

            {articles.length === 0 ? (
              <div className="bg-[#FAFBF8] border border-[#DCE4D8] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[#132419]">
                    {query ? t.noSearchResults : t.emptyAgriTitle}
                  </h3>
                  <p className="text-sm text-[#4B5E51]">{t.emptyAgriDesc}</p>
                </div>
                {!showDemoPreview && (
                  <button
                    type="button"
                    aria-label={`${t.agriSectionTitle}: ${t.demoToggleShow}`}
                    onClick={() => setShowDemoPreview(true)}
                    className="px-4 py-2 text-xs font-semibold text-[#166534] bg-white hover:bg-[#F2F6F0] border border-[#DCE4D8] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    {t.demoToggleShow}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {articles.map((article) => (
                  <article
                    key={article.id}
                    className="bg-[#FAFBF8] border border-[#DCE4D8] rounded-xl overflow-hidden flex flex-col"
                  >
                    {article.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#DCE4D8]">
                        <ResilientImage
                          src={article.imageUrl}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E51]">
                          <span className="font-semibold text-[#166534]">{catLabels[article.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{article.updatedAt}</span>
                          {article.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#854D0E]">{t.demoBadge}</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-[#132419] leading-snug">{article.title}</h3>
                        <p className="text-sm text-[#3D5244] leading-relaxed">{article.description}</p>
                      </div>

                      {(article.imageUrl || article.pdfUrl) && (
                        <div className="pt-2 border-t border-[#E5ECE2] flex items-center gap-4">
                          {article.imageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveAttachment({
                                  title: article.title,
                                  type: 'image',
                                  url: article.imageUrl!,
                                })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline min-h-[36px]"
                            >
                              <ImageIcon className="w-4 h-4" aria-hidden="true" />
                              {t.viewImage}
                            </button>
                          )}
                          {article.pdfUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveAttachment({
                                  title: article.title,
                                  type: 'pdf',
                                  url: article.pdfUrl!,
                                  fileName: article.pdfName,
                                })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline min-h-[36px]"
                            >
                              <FileText className="w-4 h-4" aria-hidden="true" />
                              {t.viewPdf}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. Government Schemes Section */}
        <section id="schemes" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <div className="space-y-1 border-b border-[#DCE4D8] pb-4">
            <h2 className="text-2xl font-bold text-[#132419]">{t.schemesSectionTitle}</h2>
            <p className="text-sm text-[#4B5E51]">{t.schemesSectionSub}</p>
          </div>

          {schemes.length === 0 ? (
            <p className="text-sm text-[#4B5E51]">{t.noSearchResults}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {schemes.map((scheme) => (
                <article
                  key={scheme.id}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-[#132419] leading-snug">{scheme.title}</h3>
                    <p className="text-sm text-[#3D5244] leading-relaxed">{scheme.description}</p>

                    <div className="pt-2 border-t border-[#E5ECE2] space-y-2 text-xs">
                      <p className="text-[#3D5244]">
                        <strong className="text-[#132419]">{t.eligibilityLabel}:</strong> {scheme.eligibility}
                      </p>
                      <p className="text-[#3D5244]">
                        <strong className="text-[#132419]">{t.docsLabel}:</strong>{' '}
                        {(scheme.requiredDocuments || []).join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={scheme.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      {t.officialPortalBtn} ({scheme.officialLabel || scheme.officialUrl})
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 4. Market Prices Section (Manual Entry Only) */}
        <section id="market" className="border-t border-[#DCE4D8] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#132419]">{t.marketSectionTitle}</h2>
              <p className="text-sm text-[#4B5E51]">{t.marketSectionSub}</p>
            </div>

            {marketPrices.length === 0 ? (
              <div className="bg-[#FAFBF8] border border-[#DCE4D8] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[#132419]">{t.emptyMarketTitle}</h3>
                  <p className="text-sm text-[#4B5E51]">{t.emptyMarketDesc}</p>
                </div>
                {!showDemoPreview && (
                  <button
                    type="button"
                    aria-label={`${t.marketSectionTitle}: ${t.demoToggleShow}`}
                    onClick={() => setShowDemoPreview(true)}
                    className="px-4 py-2 text-xs font-semibold text-[#166534] bg-white hover:bg-[#F2F6F0] border border-[#DCE4D8] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    {t.demoToggleShow}
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#DCE4D8] rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F2F6F0] border-b border-[#DCE4D8] text-xs font-semibold text-[#2E4A36]">
                      <th className="py-3 px-4">{t.cropCol}</th>
                      <th className="py-3 px-4 text-right">{t.priceCol}</th>
                      <th className="py-3 px-4">{t.unitCol}</th>
                      <th className="py-3 px-4">{t.sourceCol}</th>
                      <th className="py-3 px-4">{t.dateCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5ECE2] bg-white">
                    {marketPrices.map((row) => (
                      <tr key={row.id} className="hover:bg-[#FAFBF8]">
                        <td className="py-3 px-4 font-semibold text-[#132419]">{row.cropName}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#166534]">
                          ₹{Number(row.priceInr).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-[#3D5244]">{row.unit}</td>
                        <td className="py-3 px-4 text-[#3D5244]">{row.marketSource}</td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#4B5E51]">
                          {row.priceDate || row.updatedAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* 5. Farming Calculators Section */}
        <section id="calculators" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-[#132419]">{t.calcSectionTitle}</h2>
            <p className="text-sm text-[#4B5E51]">{t.calcSectionSub}</p>
          </div>
          <FarmingCalculators language={language} searchQuery={query} />
        </section>

        {/* 6. News, Announcements & Notifications Section */}
        <section id="announcements" className="border-t border-[#DCE4D8] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#132419]">{t.newsSectionTitle}</h2>
                <p className="text-sm text-[#4B5E51]">{t.newsSectionSub}</p>
              </div>

              {announcements.length === 0 ? (
                <div className="bg-[#FAFBF8] border border-[#DCE4D8] rounded-xl p-6 space-y-2">
                  <h3 className="text-base font-semibold text-[#132419]">{t.emptyNewsTitle}</h3>
                  <p className="text-sm text-[#4B5E51]">{t.emptyNewsDesc}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((item) => (
                    <article
                      key={item.id}
                      className="bg-[#FAFBF8] border border-[#DCE4D8] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E51]">
                        <span className="font-mono tabular-nums">{item.updatedAt}</span>
                        {item.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#854D0E]">{t.demoBadge}</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-[#132419]">{item.title}</h3>
                      <p className="text-sm text-[#3D5244] leading-relaxed">{item.description}</p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        {item.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveAttachment({
                                title: item.title,
                                type: 'image',
                                url: item.imageUrl!,
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline min-h-[36px]"
                          >
                            <ImageIcon className="w-4 h-4" aria-hidden="true" />
                            {t.viewImage}
                          </button>
                        )}
                        {(item.pdfUrl || item.isDemo) && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveAttachment({
                                title: item.title,
                                type: 'pdf',
                                url: item.pdfUrl || '#',
                                fileName: item.pdfName || 'badodar-circular.pdf',
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline min-h-[36px]"
                          >
                            <FileText className="w-4 h-4" aria-hidden="true" />
                            {t.viewPdf}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#F2F6F0] border border-[#DCE4D8] rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#166534] text-white flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#132419]">{t.notifTitle}</h3>
                    <p className="text-xs text-[#3D5244] leading-relaxed">{t.notifDesc}</p>
                  </div>
                </div>

                {notifStatus === 'idle' && (
                  <button
                    type="button"
                    onClick={handleRequestNotifications}
                    className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors min-h-[42px]"
                  >
                    {t.notifEnableBtn}
                  </button>
                )}

                {notifStatus === 'granted' && (
                  <p className="text-xs font-medium text-[#14532D] bg-white border border-[#DCE4D8] rounded-lg p-3">
                    {t.notifGranted}
                  </p>
                )}

                {notifStatus === 'denied' && (
                  <p className="text-xs font-medium text-[#854D0E] bg-[#FEF9C3]/60 border border-[#EAB308]/35 rounded-lg p-3">
                    {t.notifDenied}
                  </p>
                )}

                {notifStatus === 'unsupported' && (
                  <p className="text-xs font-medium text-[#4B5E51] bg-white border border-[#DCE4D8] rounded-lg p-3">
                    {t.notifUnsupported}
                  </p>
                )}

                {notifications.length > 0 && (
                  <div className="pt-3 border-t border-[#DCE4D8] space-y-2.5">
                    {notifications.map((note) => (
                      <div key={note.id} className="bg-white border border-[#DCE4D8] rounded-lg p-3.5 space-y-1">
                        <p className="text-xs font-semibold text-[#132419]">{note.title}</p>
                        <p className="text-xs text-[#4B5E51] leading-relaxed">{note.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DCE4D8] bg-[#FAFBF8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4B5E51]">
          <p>{t.footerNotice}</p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onBackToWelcome}
              className="font-medium text-[#14532D] hover:underline whitespace-nowrap"
            >
              {t.switchToWelcome}
            </button>
            <button
              type="button"
              onClick={onGoToAdminLogin}
              className="font-medium text-[#4B5E51] hover:text-[#132419] hover:underline whitespace-nowrap"
            >
              {t.adminBtnTitle}
            </button>
          </div>
        </div>
      </footer>

      <AttachmentModal
        attachment={activeAttachment}
        language={language}
        onClose={() => setActiveAttachment(null)}
      />
    </div>
  );
}
