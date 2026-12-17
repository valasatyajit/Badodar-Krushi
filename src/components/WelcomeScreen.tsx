import { ArrowRight, Globe, ShieldCheck, Users } from 'lucide-react';
import { HERO_FIELDS_IMAGE } from '../data/phase1Data';
import { UI_TEXT } from '../i18n/translations';
import { Language } from '../types/agriculture';
import { ResilientImage } from './ResilientImage';

interface WelcomeScreenProps {
  language: Language;
  onToggleLanguage: () => void;
  onEnterViewer: () => void;
  onEnterAdminLogin: () => void;
}

export function WelcomeScreen({
  language,
  onToggleLanguage,
  onEnterViewer,
  onEnterAdminLogin,
}: WelcomeScreenProps) {
  const t = UI_TEXT[language];

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#132419] flex flex-col">
      {/* Clean Top Bar */}
      <header className="w-full border-b border-[#DCE4D8] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0">
            {t.brandShort}
          </span>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            {t.langSwitchLabel}
          </button>
        </div>
      </header>

      {/* Main Welcome Split */}
      <main className="flex-1 flex items-center py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Content + Two Large Portal Buttons */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#4B5E51]">
                  {t.welcomeTag} · {t.villageLocation}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#132419] leading-[1.18]">
                  {t.welcomeTitle}
                </h1>
                <p className="text-sm sm:text-base text-[#3D5244] leading-relaxed max-w-2xl">
                  {t.welcomeSubtitle}
                </p>
              </div>

              {/* Two Large Portal Buttons: A. VIEWER & B. ADMIN LOGIN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={onEnterViewer}
                  className="group text-left p-6 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white transition-colors flex flex-col justify-between min-h-[172px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#166534]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6 text-white" aria-hidden="true" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-white/80 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </div>
                  <div className="mt-5 space-y-1.5">
                    <span className="block text-lg font-bold leading-snug">{t.viewerBtnTitle}</span>
                    <span className="block text-xs text-white/85 leading-relaxed">{t.viewerBtnDesc}</span>
                    <span className="inline-block pt-1 text-xs font-semibold text-[#FEF08A]">
                      {t.viewerBtnAction} →
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onEnterAdminLogin}
                  className="group text-left p-6 rounded-xl bg-white hover:bg-[#F2F6F0] text-[#132419] border border-[#CBD5C7] transition-colors flex flex-col justify-between min-h-[172px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#166534]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-lg bg-[#FEF9C3] border border-[#EAB308]/30 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-6 h-6 text-[#854D0E]" aria-hidden="true" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#4B5E51] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </div>
                  <div className="mt-5 space-y-1.5">
                    <span className="block text-lg font-bold leading-snug text-[#132419]">{t.adminBtnTitle}</span>
                    <span className="block text-xs text-[#4B5E51] leading-relaxed">{t.adminBtnDesc}</span>
                    <span className="inline-block pt-1 text-xs font-semibold text-[#166534]">
                      {t.adminBtnAction} →
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Right Visual Anchor */}
            <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#DCE4D8] min-h-[280px] lg:min-h-[420px]">
              <ResilientImage
                src={HERO_FIELDS_IMAGE}
                alt={
                  language === 'gu'
                    ? 'બડોદર ગામના લીલાછમ મગફળી અને કપાસના ખેતરો'
                    : 'Agricultural fields in Badodar village, Keshod, Junagadh'
                }
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E14]/80 via-[#0F1E14]/25 to-transparent flex items-end p-5">
                <div className="text-white space-y-1">
                  <p className="text-xs font-medium text-[#FEF08A]">
                    {language === 'gu' ? 'બડોદર · કેશોદ · જૂનાગઢ' : 'Badodar · Keshod · Junagadh'}
                  </p>
                  <p className="text-sm font-medium leading-snug">
                    {language === 'gu'
                      ? 'સૌરાષ્ટ્રની ખેતી માટે વિશ્વસનીય ગ્રામ્ય માહિતી કેન્દ્ર'
                      : 'Dedicated village agriculture and manual weather portal'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#DCE4D8] bg-white py-4 px-4 sm:px-6 text-center text-xs text-[#4B5E51]">
        {t.footerNotice}
      </footer>
    </div>
  );
}
