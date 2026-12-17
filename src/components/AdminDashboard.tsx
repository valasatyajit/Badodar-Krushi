import { FormEvent, useCallback, useEffect, useState } from 'react';
import { sendEmailVerification, signOut, User } from 'firebase/auth';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { auth } from '../firebase/firebaseClient';
import {
  ContentCollectionName,
  createAdminDocument,
  deleteAdminDocument,
  fetchAllAdminCollection,
  toggleAdminPublish,
  updateAdminDocument,
  uploadAdminAttachment,
  UploadFolderName,
} from '../firebase/contentService';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import {
  AgricultureArticle,
  AgricultureCategory,
  Announcement,
  AppNotification,
  GovernmentScheme,
  Language,
  MarketPrice,
  WeatherReport,
} from '../types/agriculture';

interface AdminDashboardProps {
  user: User;
  language: Language;
  onToggleLanguage: () => void;
  onOpenViewer: () => void;
  onLoggedOut: () => void;
}

const AGRI_CAT_OPTIONS: AgricultureCategory[] = [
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

const MODULE_TABS: { id: ContentCollectionName; gu: string; en: string }[] = [
  { id: 'weather_reports', gu: 'હવામાન અહેવાલ', en: 'Weather Reports' },
  { id: 'agriculture_articles', gu: 'ખેતી લેખો', en: 'Agriculture Articles' },
  { id: 'government_schemes', gu: 'સરકારી યોજનાઓ', en: 'Govt Schemes' },
  { id: 'market_prices', gu: 'બજાર ભાવ', en: 'Market Prices' },
  { id: 'announcements', gu: 'સમાચાર અને જાહેરાત', en: 'Announcements' },
  { id: 'notifications', gu: 'સૂચનાઓ (FCM)', en: 'Notifications' },
];

type AnyDoc =
  | WeatherReport
  | AgricultureArticle
  | GovernmentScheme
  | MarketPrice
  | Announcement
  | AppNotification;

export function AdminDashboard({
  user,
  language,
  onToggleLanguage,
  onOpenViewer,
  onLoggedOut,
}: AdminDashboardProps) {
  const t = UI_TEXT[language];
  const catLabels = CATEGORY_LABELS[language];

  const [activeTab, setActiveTab] = useState<ContentCollectionName>('weather_reports');
  const [itemsByCollection, setItemsByCollection] = useState<Record<ContentCollectionName, AnyDoc[]>>({
    weather_reports: [],
    agriculture_articles: [],
    government_schemes: [],
    market_prices: [],
    announcements: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  // Shared form state
  const [docLang, setDocLang] = useState<Language>('gu');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfName, setPdfName] = useState('');

  // Weather fields
  const [temperatureC, setTemperatureC] = useState('28');
  const [rainfallMm, setRainfallMm] = useState('0');
  const [windKmh, setWindKmh] = useState('12');
  const [humidityPercent, setHumidityPercent] = useState('50');
  const [warningText, setWarningText] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));

  // Agriculture fields
  const [agriCategory, setAgriCategory] = useState<AgricultureCategory>('groundnut');
  const [summary, setSummary] = useState('');

  // Scheme fields
  const [eligibility, setEligibility] = useState('');
  const [requiredDocuments, setRequiredDocuments] = useState('');
  const [officialUrl, setOfficialUrl] = useState('https://');
  const [officialLabel, setOfficialLabel] = useState('');

  // Market Price fields
  const [cropName, setCropName] = useState('');
  const [priceInr, setPriceInr] = useState('');
  const [unit, setUnit] = useState('૨૦ કિગ્રા (મણ)');
  const [marketSource, setMarketSource] = useState('Keshod APMC');
  const [priceDate, setPriceDate] = useState(new Date().toISOString().slice(0, 10));

  // Notification fields
  const [priority, setPriority] = useState<'normal' | 'alert'>('normal');

  const loadAllCollections = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [weather, articles, schemes, prices, announcements, notifications] = await Promise.all([
        fetchAllAdminCollection<WeatherReport>('weather_reports'),
        fetchAllAdminCollection<AgricultureArticle>('agriculture_articles'),
        fetchAllAdminCollection<GovernmentScheme>('government_schemes'),
        fetchAllAdminCollection<MarketPrice>('market_prices'),
        fetchAllAdminCollection<Announcement>('announcements'),
        fetchAllAdminCollection<AppNotification>('notifications'),
      ]);
      setItemsByCollection({
        weather_reports: weather,
        agriculture_articles: articles,
        government_schemes: schemes,
        market_prices: prices,
        announcements,
        notifications,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllCollections();
  }, [loadAllCollections]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSummary('');
    setWarningText('');
    setEligibility('');
    setRequiredDocuments('');
    setOfficialUrl('https://');
    setOfficialLabel('');
    setCropName('');
    setPriceInr('');
    setImageUrl('');
    setPdfUrl('');
    setPdfName('');
    setPublished(true);
  };

  const handleTabSwitch = (nextTab: ContentCollectionName) => {
    setActiveTab(nextTab);
    resetForm();
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    const folder: UploadFolderName =
      activeTab === 'weather_reports' ||
      activeTab === 'agriculture_articles' ||
      activeTab === 'announcements'
        ? activeTab
        : 'announcements';

    setUploading(true);
    setErrorMsg(null);
    try {
      const res = await uploadAdminAttachment(folder, file);
      if (res.kind === 'image') {
        setImageUrl(res.url);
      } else {
        setPdfUrl(res.url);
        setPdfName(res.fileName);
      }
      setStatusMsg(
        language === 'gu'
          ? `ફાઇલ અપલોડ થઈ: ${res.fileName}`
          : `Uploaded: ${res.fileName}`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (activeTab !== 'market_prices' && !title.trim()) {
      setErrorMsg(language === 'gu' ? 'કૃપા કરીને શીર્ષક દાખલ કરો.' : 'Please enter a title.');
      return;
    }
    if (activeTab === 'market_prices' && (!cropName.trim() || !priceInr)) {
      setErrorMsg(
        language === 'gu' ? 'પાકનું નામ અને ભાવ દાખલ કરો.' : 'Please enter crop name and price.'
      );
      return;
    }

    const payload: Record<string, unknown> = {
      title: activeTab === 'market_prices' ? cropName : title,
      description,
      language: docLang,
      published,
      imageUrl,
      pdfUrl,
      pdfName,
    };

    if (activeTab === 'weather_reports') {
      payload.temperatureC = Number(temperatureC);
      payload.rainfallMm = Number(rainfallMm);
      payload.windKmh = Number(windKmh);
      payload.humidityPercent = Number(humidityPercent);
      payload.warningText = warningText;
      payload.reportDate = reportDate;
    } else if (activeTab === 'agriculture_articles') {
      payload.category = agriCategory;
      payload.summary = summary;
    } else if (activeTab === 'government_schemes') {
      payload.category = 'scheme';
      payload.eligibility = eligibility;
      payload.requiredDocuments = requiredDocuments;
      payload.officialUrl = officialUrl;
      payload.officialLabel = officialLabel;
    } else if (activeTab === 'market_prices') {
      payload.cropName = cropName;
      payload.priceInr = Number(priceInr);
      payload.unit = unit;
      payload.marketSource = marketSource;
      payload.priceDate = priceDate;
    } else if (activeTab === 'notifications') {
      payload.priority = priority;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminDocument(activeTab, editingId, payload);
        setStatusMsg(language === 'gu' ? 'માહિતી અપડેટ થઈ ગઈ.' : 'Entry updated.');
      } else {
        await createAdminDocument(activeTab, payload);
        setStatusMsg(language === 'gu' ? 'નવી માહિતી સાચવાઈ ગઈ.' : 'Entry created.');
      }
      resetForm();
      await loadAllCollections();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: AnyDoc) => {
    setEditingId(item.id);
    setDocLang(item.language);
    setTitle(item.title);
    setDescription(item.description || '');
    setPublished(item.published);
    const anyItem = item as unknown as Record<string, unknown>;
    setImageUrl(String(anyItem.imageUrl || ''));
    setPdfUrl(String(anyItem.pdfUrl || ''));
    setPdfName(String(anyItem.pdfName || ''));

    if (activeTab === 'weather_reports') {
      const w = item as WeatherReport;
      setTemperatureC(String(w.temperatureC));
      setRainfallMm(String(w.rainfallMm));
      setWindKmh(String(w.windKmh));
      setHumidityPercent(String(w.humidityPercent));
      setWarningText(w.warningText || '');
      setReportDate(w.reportDate || '');
    } else if (activeTab === 'agriculture_articles') {
      const a = item as AgricultureArticle;
      setAgriCategory(a.category);
      setSummary(a.summary || '');
    } else if (activeTab === 'government_schemes') {
      const s = item as GovernmentScheme;
      setEligibility(s.eligibility || '');
      setRequiredDocuments((s.requiredDocuments || []).join(', '));
      setOfficialUrl(s.officialUrl || 'https://');
      setOfficialLabel(s.officialLabel || '');
    } else if (activeTab === 'market_prices') {
      const m = item as MarketPrice;
      setCropName(m.cropName);
      setPriceInr(String(m.priceInr));
      setUnit(m.unit);
      setMarketSource(m.marketSource);
      setPriceDate(m.priceDate);
    } else if (activeTab === 'notifications') {
      const n = item as AppNotification;
      setPriority(n.priority || 'normal');
    }
  };

  const handleTogglePublish = async (docId: string, nextPublished: boolean) => {
    setErrorMsg(null);
    try {
      await toggleAdminPublish(activeTab, docId, nextPublished);
      await loadAllCollections();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update publish status.');
    }
  };

  const handleDelete = async (docId: string) => {
    setErrorMsg(null);
    try {
      await deleteAdminDocument(activeTab, docId);
      if (editingId === docId) resetForm();
      await loadAllCollections();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete entry.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onLoggedOut();
  };

  const handleSendVerification = async () => {
    try {
      await sendEmailVerification(user);
      setVerificationSent(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send verification email.');
    }
  };

  const currentItems = itemsByCollection[activeTab] || [];
  const totalDocs = Object.values(itemsByCollection).reduce((sum, list) => sum + list.length, 0);
  const publishedDocs = Object.values(itemsByCollection).reduce(
    (sum, list) => sum + list.filter((i) => i.published).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#132419] flex flex-col">
      {/* Top Admin Header */}
      <header className="w-full bg-white border-b border-[#DCE4D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-base sm:text-lg font-bold text-[#14532D] whitespace-nowrap shrink-0">
              {t.adminDashTitle}
            </span>
            <span className="hidden md:inline-block text-xs text-[#4B5E51] truncate">
              {user.email}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenViewer}
              className="px-3 py-2 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap"
            >
              {t.goToViewer}
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              {t.langSwitchLabel}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-lg whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              {t.logoutBtn}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {!user.emailVerified && (
          <div className="p-4 rounded-xl bg-[#FEF9C3] border border-[#EAB308]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#713F12]">
            <span>
              {language === 'gu'
                ? 'Firebase નિયમો મુજબ લખાણ સાચવવા માટે તમારો ઈમેલ વેરિફાય હોવો જરૂરી છે.'
                : 'Your email is not verified yet. Firestore write rules require a verified email.'}
            </span>
            <button
              type="button"
              onClick={handleSendVerification}
              disabled={verificationSent}
              className="px-3.5 py-2 font-semibold bg-white border border-[#CBD5C7] rounded-lg text-[#132419] whitespace-nowrap shrink-0"
            >
              {verificationSent
                ? language === 'gu'
                  ? 'વેરિફિકેશન ઈમેલ મોકલાયો'
                  : 'Verification Sent'
                : language === 'gu'
                ? 'વેરિફિકેશન ઈમેલ મોકલો'
                : 'Send Verification Email'}
            </button>
          </div>
        )}

        {/* Dashboard Statistics */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE4D8] rounded-xl p-4">
            <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'કુલ દસ્તાવેજો' : 'Total Records'}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">{totalDocs}</p>
          </div>
          <div className="bg-white border border-[#DCE4D8] rounded-xl p-4">
            <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'પ્રકાશિત (જાહેર)' : 'Published Live'}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#166534]">{publishedDocs}</p>
          </div>
          <div className="bg-white border border-[#DCE4D8] rounded-xl p-4">
            <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'ડ્રાફ્ટ (ખાનગી)' : 'Unpublished Drafts'}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#854D0E]">{totalDocs - publishedDocs}</p>
          </div>
          <div className="bg-white border border-[#DCE4D8] rounded-xl p-4">
            <p className="text-xs text-[#4B5E51]">{language === 'gu' ? 'હવામાન અહેવાલો' : 'Weather Reports'}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#132419]">
              {itemsByCollection.weather_reports.length}
            </p>
          </div>
        </section>

        {/* Collection Tabs */}
        <div role="tablist" className="flex flex-wrap gap-1.5 p-2 bg-[#F2F6F0] border border-[#DCE4D8] rounded-xl">
          {MODULE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabSwitch(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap min-h-[40px] ${
                  active
                    ? 'bg-[#166534] text-white'
                    : 'bg-white text-[#2E4A36] border border-[#DCE4D8] hover:bg-[#FAFBF8]'
                }`}
              >
                {language === 'gu' ? tab.gu : tab.en} ({itemsByCollection[tab.id].length})
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div role="status" className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] break-words">
            {errorMsg}
          </div>
        )}

        {/* Editor Form + Existing Records */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#DCE4D8] rounded-xl p-5 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#132419]">
                {editingId
                  ? language === 'gu'
                    ? 'વિગત સુધારો'
                    : 'Edit Entry'
                  : language === 'gu'
                  ? 'નવી વિગત ઉમેરો'
                  : 'Add New Entry'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-[#166534] hover:underline"
                >
                  {language === 'gu' ? 'રદ કરો' : 'Cancel Edit'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="doc-lang" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'ભાષા' : 'Language'}
                </label>
                <select
                  id="doc-lang"
                  value={docLang}
                  onChange={(e) => setDocLang(e.target.value as Language)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg"
                >
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#132419] py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#166534]"
                  />
                  {language === 'gu' ? 'જાહેર પ્રકાશિત કરો' : 'Publish publicly'}
                </label>
              </div>
            </div>

            {activeTab !== 'market_prices' && (
              <div>
                <label htmlFor="doc-title" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'શીર્ષક' : 'Title'}
                </label>
                <input
                  id="doc-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg"
                />
              </div>
            )}

            {activeTab === 'weather_reports' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="w-temp" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.tempLabel} (°C)
                  </label>
                  <input id="w-temp" type="number" step="0.5" value={temperatureC} onChange={(e) => setTemperatureC(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="w-rain" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.rainLabel} (mm)
                  </label>
                  <input id="w-rain" type="number" min="0" step="0.5" value={rainfallMm} onChange={(e) => setRainfallMm(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="w-wind" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.windLabel} (km/h)
                  </label>
                  <input id="w-wind" type="number" min="0" value={windKmh} onChange={(e) => setWindKmh(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="w-hum" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.humidityLabel} (%)
                  </label>
                  <input id="w-hum" type="number" min="0" max="100" value={humidityPercent} onChange={(e) => setHumidityPercent(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="w-date" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.reportDateLabel}
                  </label>
                  <input id="w-date" type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="w-warn" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.warningLabel}
                  </label>
                  <input id="w-warn" type="text" value={warningText} onChange={(e) => setWarningText(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
              </div>
            )}

            {activeTab === 'agriculture_articles' && (
              <>
                <div>
                  <label htmlFor="a-cat" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {language === 'gu' ? 'કેટેગરી' : 'Category'}
                  </label>
                  <select
                    id="a-cat"
                    value={agriCategory}
                    onChange={(e) => setAgriCategory(e.target.value as AgricultureCategory)}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg"
                  >
                    {AGRI_CAT_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {catLabels[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="a-sum" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {language === 'gu' ? 'ટૂંકો સારાંશ' : 'Summary'}
                  </label>
                  <input id="a-sum" type="text" value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
              </>
            )}

            {activeTab === 'government_schemes' && (
              <>
                <div>
                  <label htmlFor="s-elig" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.eligibilityLabel}
                  </label>
                  <input id="s-elig" type="text" required value={eligibility} onChange={(e) => setEligibility(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
                <div>
                  <label htmlFor="s-docs" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.docsLabel} ({language === 'gu' ? 'અલ્પવિરામથી અલગ' : 'comma-separated'})
                  </label>
                  <input id="s-docs" type="text" required value={requiredDocuments} onChange={(e) => setRequiredDocuments(e.target.value)} placeholder="Aadhaar, 7/12, Bank Passbook" className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="s-url" className="block text-xs font-medium text-[#2E4A36] mb-1">
                      Official HTTPS URL
                    </label>
                    <input id="s-url" type="url" required value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                  </div>
                  <div>
                    <label htmlFor="s-lbl" className="block text-xs font-medium text-[#2E4A36] mb-1">
                      Portal Label
                    </label>
                    <input id="s-lbl" type="text" value={officialLabel} onChange={(e) => setOfficialLabel(e.target.value)} placeholder="pmkisan.gov.in" className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'market_prices' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="m-crop" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.cropCol}
                  </label>
                  <input id="m-crop" type="text" required value={cropName} onChange={(e) => setCropName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
                <div>
                  <label htmlFor="m-price" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.priceCol}
                  </label>
                  <input id="m-price" type="number" min="0" required value={priceInr} onChange={(e) => setPriceInr(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
                <div>
                  <label htmlFor="m-unit" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.unitCol}
                  </label>
                  <input id="m-unit" type="text" required value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
                <div>
                  <label htmlFor="m-src" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.sourceCol}
                  </label>
                  <input id="m-src" type="text" required value={marketSource} onChange={(e) => setMarketSource(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg" />
                </div>
                <div className="col-span-2">
                  <label htmlFor="m-date" className="block text-xs font-medium text-[#2E4A36] mb-1">
                    {t.dateCol}
                  </label>
                  <input id="m-date" type="date" required value={priceDate} onChange={(e) => setPriceDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg tabular-nums" />
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div>
                <label htmlFor="n-prio" className="block text-xs font-medium text-[#2E4A36] mb-1">
                  {language === 'gu' ? 'પ્રાથમિકતા' : 'Priority'}
                </label>
                <select id="n-prio" value={priority} onChange={(e) => setPriority(e.target.value as 'normal' | 'alert')} className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg">
                  <option value="normal">{language === 'gu' ? 'સામાન્ય સૂચના' : 'Normal'}</option>
                  <option value="alert">{language === 'gu' ? 'તાત્કાલિક ચેતવણી' : 'Urgent Alert'}</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="doc-desc" className="block text-xs font-medium text-[#2E4A36] mb-1">
                {language === 'gu' ? 'વિગતવાર વર્ણન' : 'Description'}
              </label>
              <textarea
                id="doc-desc"
                rows={4}
                required={activeTab !== 'market_prices'}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#CBD5C7] rounded-lg"
              />
            </div>

            {(activeTab === 'weather_reports' ||
              activeTab === 'agriculture_articles' ||
              activeTab === 'announcements') && (
              <div className="p-3 bg-[#FAFBF8] border border-[#DCE4D8] rounded-lg space-y-2">
                <label htmlFor="file-upload" className="block text-xs font-medium text-[#2E4A36]">
                  {language === 'gu' ? 'ફોટો અથવા PDF અપલોડ કરો' : 'Upload Image or PDF (Storage)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    className="text-xs text-[#4B5E51] w-full"
                  />
                  {uploading && <Upload className="w-4 h-4 text-[#166534] shrink-0" />}
                </div>
                {imageUrl && (
                  <p className="text-[11px] text-[#166534] truncate">Image attached: {imageUrl}</p>
                )}
                {pdfUrl && (
                  <p className="text-[11px] text-[#166534] truncate">PDF attached: {pdfName || pdfUrl}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 rounded-lg min-h-[44px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {saving
                ? language === 'gu'
                  ? 'સાચવી રહ્યું છે...'
                  : 'Saving...'
                : editingId
                ? language === 'gu'
                  ? 'અપડેટ સાચવો'
                  : 'Save Changes'
                : language === 'gu'
                ? 'સાચવો'
                : 'Save Entry'}
            </button>
          </form>

          {/* Items List */}
          <div className="lg:col-span-7 space-y-3">
            {loading ? (
              <div className="bg-white border border-[#DCE4D8] rounded-xl p-6 text-sm text-[#4B5E51]">
                {language === 'gu' ? 'માહિતી લોડ થઈ રહી છે...' : 'Loading records...'}
              </div>
            ) : currentItems.length === 0 ? (
              <div className="bg-white border border-[#DCE4D8] rounded-xl p-6 text-sm text-[#4B5E51]">
                {language === 'gu'
                  ? 'આ વિભાગમાં હજી સુધી કોઈ નોંધ ઉમેરેલી નથી.'
                  : 'No records added in this section yet.'}
              </div>
            ) : (
              currentItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E51]">
                      <span className="font-semibold text-[#166534]">
                        {item.published
                          ? language === 'gu'
                            ? 'પ્રકાશિત'
                            : 'Published'
                          : language === 'gu'
                          ? 'ડ્રાફ્ટ'
                          : 'Draft'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.language.toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.updatedAt}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#132419]">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-[#3D5244] line-clamp-2">{item.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(item.id, !item.published)}
                      aria-label={`${item.published ? 'Unpublish' : 'Publish'} ${item.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] hover:bg-[#F2F6F0]"
                    >
                      {item.published ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          {language === 'gu' ? 'છુપાવો' : 'Unpublish'}
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          {language === 'gu' ? 'પ્રકાશિત' : 'Publish'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit ${item.title}`}
                      className="p-2 rounded-lg border border-[#DCE4D8] text-[#14532D] hover:bg-[#F2F6F0]"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-2 rounded-lg border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
