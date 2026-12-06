import React, { useEffect, useState } from 'react';
import type { Language } from '../game/types';

type GuideTab = 'all' | 'shared' | 'ch1' | 'ch2' | 'ch3';

interface GuideItem {
  keys: string;
  title: string;
  desc: string;
}

interface GuideCopy {
  heading: string;
  subheading: string;
  close: string;
  backToMenu: string;
  tabs: Record<GuideTab, string>;
  sections: {
    shared: { title: string; tag: string; items: GuideItem[] };
    ch1: { title: string; tag: string; items: GuideItem[] };
    ch2: { title: string; tag: string; items: GuideItem[] };
    ch3: { title: string; tag: string; items: GuideItem[] };
  };
}

const GUIDE_COPY: Record<Language, GuideCopy> = {
  en: {
    heading: 'Game Guide & Controls',
    subheading: 'Core combat fundamentals alongside mechanics unique to each chapter',
    close: 'Close',
    backToMenu: 'Return to Menu',
    tabs: {
      all: 'All Sections',
      shared: 'Chapters I & II',
      ch1: 'Chapter I · Cyrus',
      ch2: 'Chapter II · Darius',
      ch3: 'Chapter III · Royal Road',
    },
    sections: {
      shared: {
        title: 'Core Controls',
        tag: 'Available in Chapter I & Chapter II',
        items: [
          {
            keys: 'W A S D / Arrows',
            title: 'Movement',
            desc: 'Advance, retreat, and strafe across streets, fortresses, and battlegrounds.',
          },
          {
            keys: 'Shift',
            title: 'Sprint',
            desc: 'Move rapidly at the cost of stamina. Useful for closing distance or evading heavy strikes.',
          },
          {
            keys: 'C / Left Ctrl',
            title: 'Stealth Crouch',
            desc: 'Lower your silhouette to shrink enemy detection range and slip past patrols silently.',
          },
          {
            keys: 'LMB / Space',
            title: 'Akinakes Sword Strike',
            desc: 'Three-hit melee combo. Striking an unalerted guard from stealth performs an instant silent takedown.',
          },
          {
            keys: 'F',
            title: 'Throw Spear',
            desc: 'Hurl a high-damage Persian spear along your aim trajectory for lethal ranged strikes.',
          },
          {
            keys: 'M  ·  Esc',
            title: 'Audio Mute & Pause',
            desc: 'Toggle game sound immediately with M, or pause combat and adjust settings with Esc.',
          },
        ],
      },
      ch1: {
        title: 'Chapter I Exclusives · Cyrus the Great',
        tag: 'Gates of Babylon Only',
        items: [
          {
            keys: 'Euphrates Approach',
            title: 'Mounted Warhorse Advance',
            desc: 'Cyrus rides his Persian warhorse automatically along the Euphrates approach outside Babylon, then dismounts at the Water-Gate to advance on foot.',
          },
          {
            keys: 'Walk Over / E',
            title: 'Spear Recovery',
            desc: 'Walk over thrown spears on the ground—or press E near stuck spears—to recover them back into your quiver. Checkpoints also refill your spears completely.',
          },
          {
            keys: 'Immortals & Belshazzar',
            title: 'Battlefield Tactics',
            desc: 'Fight alongside the Persian Immortals and shatter King Belshazzar’s golden guard with well-timed strikes or spears.',
          },
        ],
      },
      ch2: {
        title: 'Chapter II Exclusives · Darius the Great',
        tag: 'Fortress of Sikayauvatiš Only',
        items: [
          {
            keys: 'Tab / R / Middle Click',
            title: 'Wolf-Circling (Target Lock-On & Orbital Strafe)',
            desc: 'Lock your focus onto the enemy ahead (guard or Gaumata)—or onto any aimed point if no foe is in front. Use A and D to orbit in a true circle around the locked point, W and S to adjust radius, and Shift to circle faster. Press again to release.',
          },
          {
            keys: 'Hold RMB',
            title: 'Achaemenid Shield Block',
            desc: 'Raise your crescent-notched shield to deflect incoming arrows, thrown spears, melee blows, and Gaumata’s fireballs.',
          },
          {
            keys: 'Q',
            title: 'Persian Recurve Bow',
            desc: 'Loose precision arrows to eliminate archers perched on gatehouse battlements and upper balconies, or douse distant torches. Defeating enemy archers restores 1 arrow.',
          },
          {
            keys: 'E',
            title: 'Extinguish Fortress Torches',
            desc: 'Snuff out nearby braziers to melt into shadow and sharply reduce enemy sightlines. Extinguished torches stay out after checkpoint retries.',
          },
          {
            keys: 'Boss Duel',
            title: 'Gaumata’s Smoke Veil & Flame Nova',
            desc: 'When Gaumata vanishes in smoke, lock-on releases automatically—watch your flank, block his volley, and step back from his expanding flame ring.',
          },
        ],
      },
      ch3: {
        title: 'Chapter III Exclusives · The Royal Road & Chaparkhaneh',
        tag: 'Susa to Sardis Mounted Relay Only',
        items: [
          {
            keys: 'W A S D  ·  Shift',
            title: 'High-Speed Gallop & Horse Stamina',
            desc: 'Ride continuously down the Royal Road under the Achaemenid Derafsh Shahbaz banner. Hold Shift to gallop at full speed, but watch your horse’s stamina so it does not become winded.',
          },
          {
            keys: 'Space',
            title: 'Mounted Leap',
            desc: 'Vault cleanly over fallen cedar logs, sandstone rockslides, and bandit timber barricades without losing speed.',
          },
          {
            keys: 'LMB  ·  Q / RMB',
            title: 'Mounted Cavalry Saber & Horse-Archer Bow',
            desc: 'Turn your head freely to aim while your horse keeps galloping forward. Cleave flanking bandit riders with LMB or loose fast Persian arrows with Q or RMB.',
          },
          {
            keys: 'E',
            title: 'Flying Chaparkhaneh Horse Swap',
            desc: 'Ride through each mudbrick Chaparkhaneh courtyard and press E beside the fresh saddled horses to leap onto a new Nisaean steed—restoring full horse stamina, health, and arrows. Swapping at speed awards a Gold Daric.',
          },
          {
            keys: 'F',
            title: 'Karna Signal Horn',
            desc: 'Blow the bronze Persian Karna horn for a temporary surge of top speed and brief stamina boost across storms or ambushes.',
          },
          {
            keys: 'Route Forks',
            title: 'Storm Shortcut vs. Caravan Ambush Road',
            desc: 'At each fork, steer Left for the shorter Storm Pass (heavier crosswinds & obstacles, lighter bandit patrols) or Right for the Caravan Road (smoother footing & lighter weather, heavier mounted bandit ambushes).',
          },
        ],
      },
    },
  },
  fa: {
    heading: 'راهنمای بازی و کنترل‌ها',
    subheading: 'آشنایی با کنترل‌های پایه و قابلیت‌های اختصاصی هر فصل به‌تفکیک',
    close: 'بستن',
    backToMenu: 'بازگشت به منوی اصلی',
    tabs: {
      all: 'همۀ بخش‌ها',
      shared: 'مشترک فصل ۱ و ۲',
      ch1: 'فصل اول · کوروش',
      ch2: 'فصل دوم · داریوش',
      ch3: 'فصل سوم · راه شاهی',
    },
    sections: {
      shared: {
        title: 'کنترل‌های پایه و مشترک',
        tag: 'فعال در فصل اول و فصل دوم',
        items: [
          {
            keys: 'W A S D / جهت‌ها',
            title: 'حرکت در میدان نبرد',
            desc: 'پیشروی، عقب‌نشینی و جابه‌جایی جانبی در کوچه‌ها، تالارها و میدان نبرد.',
          },
          {
            keys: 'Shift',
            title: 'دویدن سریع',
            desc: 'افزایش سرعت حرکت با مصرف استقامت؛ مناسب برای نزدیک شدن سریع یا جاخالی دادن.',
          },
          {
            keys: 'C / Ctrl چپ',
            title: 'مخفی‌کاری (حالت خمیده)',
            desc: 'کاهش دامنۀ دید نگهبانان و حرکت بی‌صدا برای غافلگیر کردن دشمنان.',
          },
          {
            keys: 'کلیک چپ / Space',
            title: 'ضربۀ شمشیر آکیناکس',
            desc: 'ضربات متوالی سه‌گانه؛ حمله از حالت مخفی‌کاری به نگهبانان غافلگیر باعث ضربۀ خاموش و آنی می‌شود.',
          },
          {
            keys: 'F',
            title: 'پرتاب نیزه',
            desc: 'پرتاب نیزۀ پارسی در راستای نشانه برای وارد کردن آسیب سنگین از راه دور.',
          },
          {
            keys: 'M  ·  Esc',
            title: 'قطع صدا و مکث بازی',
            desc: 'با M صدای بازی قطع یا وصل می‌شود و با Esc بازی متوقف شده و منوی مکث باز می‌گردد.',
          },
        ],
      },
      ch1: {
        title: 'ویژگی‌های اختصاصی فصل اول · کوروش بزرگ',
        tag: 'تنها در فصل اول (دروازه‌های بابل)',
        items: [
          {
            keys: 'مسیر فرات',
            title: 'پیشروی سواره با اسب جنگی',
            desc: 'کوروش در مسیر ورودی کنار فرات به‌طور خودکار سوار بر اسب جنگی می‌تازد و پس از رسیدن به دروازۀ آبی، پیاده وارد خیابان تشریفات بابل می‌شود.',
          },
          {
            keys: 'عبور از روی نیزه / E',
            title: 'بازیابی نیزه در فصل اول',
            desc: 'با نزدیک شدن به نیزه‌های پرتاب‌شده روی زمین یا فشردن کلید E کنار آن‌ها می‌توانید نیزه‌ها را دوباره بردارید؛ همچنین با رسیدن به هر چک‌پوینت نیزه‌ها کامل شارژ می‌شوند.',
          },
          {
            keys: 'گارد جاویدان و بِلشَصَّر',
            title: 'نبرد در کاخ بابل',
            desc: 'همراه با سپاهیان گارد جاویدان بجنگید و با نیزه یا ضربات به‌موقع گارد طلایی شاه بِلشَصَّر را بشکنید.',
          },
        ],
      },
      ch2: {
        title: 'ویژگی‌های اختصاصی فصل دوم · داریوش بزرگ',
        tag: 'تنها در فصل دوم (دژ سیکَیَووَتیش)',
        items: [
          {
            keys: 'Tab / R / کلیک وسط',
            title: 'چرخیدن گرگی (قفل هدف و چرخش دایره‌ای)',
            desc: 'دوربین روی دشمن مقابل شما (نگهبان یا گئومات) — یا در نبود دشمن، روی همان نقطه‌ای که نشانه گرفته‌اید — قفل می‌شود. با A و D دقیقاً به شکل دایره‌ای دور هدف بچرخید، با W و S فاصله را تنظیم کنید و با Shift سریع‌تر دور هدف حرکت کنید. با زدن دوبارۀ کلید قفل آزاد می‌شود.',
          },
          {
            keys: 'نگه‌داشتن کلیک راست',
            title: 'سپر هخامنشی',
            desc: 'بالا آوردن سپر برای دفع تیر کمانداران، نیزه‌ها، ضربات شمشیر و گلوله‌های آتش گئومات.',
          },
          {
            keys: 'Q',
            title: 'کمان پارسی',
            desc: 'شلیک تیر دقیق برای از پا درآوردن کمانداران روی برج‌ها و بالکن‌های مرتفع، یا خاموش کردن مشعل‌ها از راه دور. از پای درآوردن هر کماندار یک تیر برمی‌گرداند.',
          },
          {
            keys: 'E',
            title: 'خاموش کردن مشعل‌های دژ',
            desc: 'با خاموش کردن مشعل‌های اطراف در سایه پنهان می‌شوید و دید دشمنان به‌شدت کاهش می‌یابد. مشعل‌های خاموش‌شده حتی پس از بازگشت به چک‌پوینت نیز خاموش باقی می‌مانند.',
          },
          {
            keys: 'نبرد با گئومات',
            title: 'پرده دود و حلقۀ آتش گئومات',
            desc: 'هنگام ناپدید شدن گئومات در دود، قفل هدف خودکار آزاد می‌شود تا مراقب کمین از پشت سر باشید؛ در برابر رگبار آتش سپر بگیرید و هنگام حلقۀ آتش عقب بکشید.',
          },
        ],
      },
      ch3: {
        title: 'ویژگی‌های اختصاصی فصل سوم · راه شاهی و چاپارخانه',
        tag: 'تنها در فصل سوم (تاخت شوش تا سارد)',
        items: [
          {
            keys: 'W A S D  ·  Shift',
            title: 'تاخت سواره و مدیریت نفس اسب',
            desc: 'زیر پرچم سرخ درفش شهباز در طول راه شاهی بتازید. با نگه‌داشتن Shift چهارنعل بروید، اما مراقب نفس اسب باشید تا خسته و کند نشود.',
          },
          {
            keys: 'Space',
            title: 'پرش اسب از روی موانع',
            desc: 'در لحظۀ مناسب از روی تنۀ درختان افتاده، سنگ‌ریزه‌ها و موانع چوبی راهزنان بپرید تا سرعتتان کم نشود.',
          },
          {
            keys: 'کلیک چپ  ·  Q / کلیک راست',
            title: 'شمشیر سواره و کمان‌اندازی روی اسب',
            desc: 'هنگام تاخت می‌توانید سر خود را آزادانه به اطراف بچرخانید تا سواران مزاحم را با شمشیر آکیناکس (کلیک چپ) یا تیر کمان پارسی (Q یا کلیک راست) از پا درآورید.',
          },
          {
            keys: 'E',
            title: 'تعویض پرشتاب اسب در چاپارخانه',
            desc: 'وارد حیاط خشتی هر چاپارخانه شوید و کنار اسب‌های تازه‌نفس کلید E را بزنید تا روی اسب جدید بپرید و نفس اسب، جان و تیرهای کمان کامل شارژ شود. تعویض در حال سرعت یک سکۀ دریک طلا جایزه دارد.',
          },
          {
            keys: 'F',
            title: 'شیپور کرنای هخامنشی',
            desc: 'نواختن شیپور کرنا برای چند ثانیه سرعت اسب را به اوج می‌رساند و به عبور از طوفان یا فرار از محاصره کمک می‌کند.',
          },
          {
            keys: 'دوراهی‌های مسیر',
            title: 'گردنۀ طوفانی یا جادۀ پرکمین',
            desc: 'در هر دوراهی، مسیر چپ میان‌بُر سریع‌تر با باد و موانع بیشتر و راهزنان کمتر است؛ مسیر راست جادۀ هموارتر با طوفان کمتر اما کمین سنگین‌تر سواران راهزن و کمانداران است.',
          },
        ],
      },
    },
  },
};

interface GameGuideModalProps {
  language: Language;
  onClose: () => void;
  onLanguageSwitch: (lang: Language) => void;
  cuneiformUrl?: string;
}

export const GameGuideModal: React.FC<GameGuideModalProps> = ({
  language,
  onClose,
  onLanguageSwitch,
  cuneiformUrl,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('all');
  const isFa = language === 'fa';
  const copy = GUIDE_COPY[language];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const showShared = activeTab === 'all' || activeTab === 'shared';
  const showCh1 = activeTab === 'all' || activeTab === 'ch1';
  const showCh2 = activeTab === 'all' || activeTab === 'ch2';
  const showCh3 = activeTab === 'all' || activeTab === 'ch3';

  const renderSection = (
    section: { title: string; tag: string; items: GuideItem[] },
    accent: 'neutral' | 'ch1' | 'ch2' | 'ch3',
  ) => {
    const tagColor =
      accent === 'ch3'
        ? 'text-[#ffcf73]'
        : accent === 'ch2'
          ? 'text-[#f8de8b]'
          : accent === 'ch1'
            ? 'text-[#9bc2ff]'
            : 'text-[#bfb28d]';
    const headerBorder =
      accent === 'ch3'
        ? 'border-[#d48b3b]/60'
        : accent === 'ch2'
          ? 'border-[#e3b84c]/55'
          : accent === 'ch1'
            ? 'border-[#6b95e8]/45'
            : 'border-[#d9b252]/30';

    return (
      <section className="flex flex-col">
        <div className={`flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b ${headerBorder}`}>
          <h3
            className={`${
              isFa ? 'font-persian text-lg sm:text-xl font-bold' : 'font-display text-base sm:text-lg font-bold tracking-wider'
            } text-[#f8de8b]`}
          >
            {section.title}
          </h3>
          <span className={`text-xs ${isFa ? 'font-persian' : 'tracking-wide'} ${tagColor}`}>
            {section.tag}
          </span>
        </div>

        <div className="divide-y divide-[#d9b252]/16">
          {section.items.map((item) => (
            <div
              key={item.title}
              className="py-3.5 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-2 sm:gap-5 items-start"
            >
              <div className="shrink-0">
                <span
                  dir="ltr"
                  className={`inline-block px-2.5 py-1 text-xs font-semibold border ${
                    accent === 'ch2'
                      ? 'bg-[#1a1333] border-[#e3b84c]/55 text-[#ffe494]'
                      : 'bg-[#0b1330] border-[#d9b252]/40 text-[#f5da8b]'
                  } ${isFa ? 'font-persian' : 'font-mono tracking-tight'}`}
                >
                  {item.keys}
                </span>
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <div
                  className={`text-sm sm:text-[15px] font-bold text-[#fff4d4] ${
                    isFa ? 'font-persian' : ''
                  }`}
                >
                  {item.title}
                </div>
                <p
                  className={`text-xs sm:text-sm text-[#d6c9a5] leading-relaxed ${
                    isFa ? 'font-persian' : ''
                  }`}
                >
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040714]/88 p-3 sm:p-6"
      dir={isFa ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.heading}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-4xl max-h-[90vh] bg-[#080e24] border border-[#e3b84c]/60 flex flex-col overflow-hidden ${
          isFa ? 'font-persian text-right' : 'text-left'
        }`}
      >
        {/* Top Header */}
        <div className="px-5 sm:px-8 pt-5 sm:pt-6 pb-4 border-b border-[#e3b84c]/30 flex flex-col gap-4 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h2
                className={`${
                  isFa ? 'font-persian text-2xl sm:text-3xl font-bold' : 'font-display text-2xl sm:text-3xl font-bold tracking-[0.12em]'
                } text-[#f8de8b]`}
              >
                {copy.heading}
              </h2>
              <p className="text-xs sm:text-sm text-[#cfc094]">{copy.subheading}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex border border-[#d9b252]/45 bg-[#060a1c]" dir="ltr">
                <button
                  type="button"
                  onClick={() => onLanguageSwitch('en')}
                  className={`px-2.5 py-1 text-xs font-display cursor-pointer transition-colors whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-[#e3b84c] text-[#140e04] font-bold'
                      : 'text-[#e8d5a0] hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageSwitch('fa')}
                  className={`px-2.5 py-1 text-xs font-persian cursor-pointer transition-colors whitespace-nowrap ${
                    language === 'fa'
                      ? 'bg-[#e3b84c] text-[#140e04] font-bold'
                      : 'text-[#e8d5a0] hover:text-white'
                  }`}
                >
                  فارسی
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`h-8 px-3 border border-[#e3b84c]/50 bg-[#0d1636] hover:bg-[#192859] text-[#f5da8b] text-xs ${
                  isFa ? 'font-persian' : 'font-display tracking-wider'
                } cursor-pointer transition-colors whitespace-nowrap`}
              >
                {copy.close}
              </button>
            </div>
          </div>

          {cuneiformUrl && (
            <div
              className="w-full h-3.5 opacity-60"
              style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
            />
          )}

          {/* Interactive Chapter Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'shared', 'ch1', 'ch2', 'ch3'] as GuideTab[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    isFa ? 'font-persian' : 'font-display tracking-wider'
                  } ${
                    isActive
                      ? 'bg-[#e3b84c] border-[#fff0bd]/60 text-[#140e04] font-bold'
                      : 'bg-[#0b1330] border-[#d9b252]/35 text-[#e8d6a6] hover:border-[#e3b84c]/70 hover:text-white'
                  }`}
                >
                  {copy.tabs[tab]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 flex flex-col gap-8">
          {showShared && renderSection(copy.sections.shared, 'neutral')}
          {showCh1 && renderSection(copy.sections.ch1, 'ch1')}
          {showCh2 && renderSection(copy.sections.ch2, 'ch2')}
          {showCh3 && renderSection(copy.sections.ch3, 'ch3')}
        </div>

        {/* Clean Footer Action */}
        <div className="px-5 sm:px-8 py-4 border-t border-[#e3b84c]/30 bg-[#060b1d] flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className={`px-6 py-2 bg-gradient-to-b from-[#f7db86] to-[#c79129] hover:from-[#ffe79c] hover:to-[#d8a035] text-[#1a1104] font-bold text-xs sm:text-sm border border-[#fff0bd]/50 cursor-pointer transition-colors whitespace-nowrap ${
              isFa ? 'font-persian' : 'font-display tracking-[0.14em]'
            }`}
          >
            {copy.backToMenu}
          </button>
        </div>
      </div>
    </div>
  );
};
