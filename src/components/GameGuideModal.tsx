import React, { useEffect, useState } from 'react';
import type { Language } from '../game/types';

type GuideTab = 'all' | 'shared' | 'ch1' | 'ch2' | 'ch3' | 'ch4';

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
    ch4: { title: string; tag: string; items: GuideItem[] };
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
      shared: 'Core Controls',
      ch1: 'Ch. I · Babylon',
      ch2: 'Ch. II · Sikayauvatiš',
      ch3: 'Ch. III · Indus Valley',
      ch4: 'Ch. IV · Royal Road',
    },
    sections: {
      shared: {
        title: 'Core On-Foot Controls',
        tag: 'Available in Chapters I, II & III',
        items: [
          {
            keys: 'W A S D / Arrows',
            title: 'Movement',
            desc: 'Advance, retreat, and strafe across cities, fortresses, and open battlefields.',
          },
          {
            keys: 'Shift',
            title: 'Sprint',
            desc: 'Move rapidly at the cost of stamina. Useful for closing distance or evading heavy strikes.',
          },
          {
            keys: 'LMB / Space',
            title: 'Akinakes Sword Strike',
            desc: 'Three-hit melee combo. In Chapters I & II, striking an unalerted guard from stealth performs an instant silent takedown.',
          },
          {
            keys: 'Hold RMB',
            title: 'Achaemenid Shield Block (Ch. II & III)',
            desc: 'Raise your crescent-notched shield to deflect arrows, spears, and melee blows.',
          },
          {
            keys: 'M  ·  Esc',
            title: 'Audio Mute & Pause',
            desc: 'Toggle game sound immediately with M, or pause combat and adjust settings with Esc.',
          },
        ],
      },
      ch1: {
        title: 'Chapter I · Cyrus the Great (539 BC)',
        tag: 'Gates of Babylon',
        items: [
          {
            keys: 'Euphrates Approach',
            title: 'Mounted Warhorse Advance',
            desc: 'Cyrus rides his Persian warhorse automatically along the Euphrates approach outside Babylon, then dismounts at the Water-Gate to advance on foot.',
          },
          {
            keys: 'F  ·  Walk Over / E',
            title: 'Throw & Recover Persian Spears',
            desc: 'Hurl high-damage spears with F. Walk over thrown spears on the ground—or press E near stuck spears—to recover them back into your quiver.',
          },
          {
            keys: 'C / Left Ctrl',
            title: 'Stealth Crouch',
            desc: 'Lower your silhouette to shrink enemy detection range and slip past patrols silently.',
          },
        ],
      },
      ch2: {
        title: 'Chapter II · Darius the Great (522 BC)',
        tag: 'Fortress of Sikayauvatiš',
        items: [
          {
            keys: 'Tab / R / Middle Click',
            title: 'Wolf-Circling (Target Lock-On & Orbital Strafe)',
            desc: 'Lock your focus onto the enemy ahead (guard or Gaumata). Use A and D to orbit cleanly around the locked target and Shift to circle faster.',
          },
          {
            keys: 'Q',
            title: 'Persian Recurve Bow',
            desc: 'Loose precision arrows to eliminate wall archers or extinguish distant torches.',
          },
          {
            keys: 'E',
            title: 'Extinguish Fortress Torches',
            desc: 'Snuff out nearby braziers to melt into shadow and sharply reduce enemy sightlines.',
          },
        ],
      },
      ch3: {
        title: 'Chapter III · The Indus Valley / Hindush (518 BC)',
        tag: 'War Elephants, Tactical Immortals & Fire Arrows',
        items: [
          {
            keys: '1  ·  2  ·  3',
            title: 'Tactical Persian Immortals Formations',
            desc: 'Command your 8 vanguard Immortals in real time: [1] Shield Wall blocks incoming Indian bamboo arrows; [2] Split Gap parts ranks left & right so charging war elephants pass harmlessly down the center; [3] Charge sends Immortals surging forward.',
          },
          {
            keys: 'E  ·  Q',
            title: 'Fire Braziers & Flaming Arrows',
            desc: 'Press E beside any burning brazier to ignite 5 Fire Arrows. Pressing Q fires flaming arrows automatically while lit—shoot Oil Jars to detonate explosive fireballs or burn down Bamboo Archer Towers!',
          },
          {
            keys: 'Elephant Panic Meter',
            title: 'Trigger War Elephant Stampedes',
            desc: 'Armored Indian War Elephants resist frontal sword strikes. Fill their Panic Meter with Fire Arrows, exploding Oil Jars, and the Karna Horn [F]—at 100% Panic they stampede backward, trampling enemy infantry!',
          },
          {
            keys: 'F',
            title: 'Karna War Horn',
            desc: 'Blast the bronze Karna horn to startle nearby war elephants (+Panic) and rally your vanguard Immortals.',
          },
          {
            keys: 'Tab / R / MMB',
            title: 'Wolf-Circling & Two-Phase Raja Boss',
            desc: 'Route the gilded Royal War Elephant in Phase I to unhorse the Raja of Hindush, then lock on and duel him with shield [RMB] and steel on the sandstone temple floor.',
          },
        ],
      },
      ch4: {
        title: 'Chapter IV · The Royal Road & Chaparkhaneh (515 BC)',
        tag: 'Susa to Sardis Mounted Relay',
        items: [
          {
            keys: 'W A S D  ·  Shift',
            title: '360° Mounted Gallop & Horse Stamina',
            desc: 'Steer freely relative to your gaze along the Royal Road. Hold Shift to gallop at full speed while managing your steed’s stamina.',
          },
          {
            keys: 'Space',
            title: 'Mounted Leap',
            desc: 'Vault cleanly over fallen cedar trunks and mountain rockslides without losing momentum.',
          },
          {
            keys: 'LMB  ·  Q / RMB',
            title: 'Cavalry Saber & Horse-Archer Bow',
            desc: 'Cleave flanking rebel riders with LMB or loose fast Persian arrows with Q or RMB (10 arrows per relay).',
          },
          {
            keys: 'E',
            title: 'Flying Chaparkhaneh Horse Swap',
            desc: 'Enter each mudbrick Chaparkhaneh courtyard and press E beside fresh horses to leap onto a new Nisaean steed—restoring stamina, +40 HP, and full quiver.',
          },
          {
            keys: 'F',
            title: 'Karna Signal Horn',
            desc: 'Blow the Karna horn for a burst of speed and stamina through storms, forks, or the final Rebel Captain blockade at Sardis Gate.',
          },
        ],
      },
    },
  },
  fa: {
    heading: 'راهنمای بازی و کنترل‌ها',
    subheading: 'آشنایی با کنترل‌های پایه و قابلیت‌های اختصاصی هر چهار فصل به‌ترتیب تاریخی',
    close: 'بستن',
    backToMenu: 'بازگشت به منوی اصلی',
    tabs: {
      all: 'همۀ بخش‌ها',
      shared: 'کنترل‌های پایه',
      ch1: 'فصل ۱ · بابل',
      ch2: 'فصل ۲ · سیکَیَووَتیش',
      ch3: 'فصل ۳ · درۀ سند',
      ch4: 'فصل ۴ · راه شاهی',
    },
    sections: {
      shared: {
        title: 'کنترل‌های پایه نبرد پیاده',
        tag: 'فعال در فصل‌های اول، دوم و سوم',
        items: [
          {
            keys: 'W A S D / جهت‌ها',
            title: 'حرکت در میدان نبرد',
            desc: 'پیشروی، عقب‌نشینی و جابه‌جایی جانبی در کوچه‌ها، تالارها و دشت نبرد.',
          },
          {
            keys: 'Shift',
            title: 'دویدن سریع',
            desc: 'افزایش سرعت حرکت با مصرف استقامت؛ مناسب برای نزدیک شدن یا جاخالی دادن.',
          },
          {
            keys: 'کلیک چپ / Space',
            title: 'ضربۀ شمشیر آکیناکس',
            desc: 'ضربات متوالی سه‌گانه؛ در فصل ۱ و ۲ حملۀ غافلگیرانه از مخفی‌کاری باعث ضربۀ خاموش می‌شود.',
          },
          {
            keys: 'نگه‌داشتن کلیک راست',
            title: 'سپر هخامنشی (فصل ۲ و ۳)',
            desc: 'بالا آوردن سپر برای دفع تیر کمانداران، نیزه‌ها و ضربات شمشیر.',
          },
          {
            keys: 'M  ·  Esc',
            title: 'قطع صدا و مکث بازی',
            desc: 'با M صدای بازی قطع یا وصل می‌شود و با Esc بازی متوقف می‌گردد.',
          },
        ],
      },
      ch1: {
        title: 'فصل اول · کوروش بزرگ (۵۳۹ پ.م)',
        tag: 'دروازه‌های بابل',
        items: [
          {
            keys: 'مسیر فرات',
            title: 'پیشروی سواره با اسب جنگی',
            desc: 'کوروش در مسیر ورودی کنار فرات سوار بر اسب جنگی می‌تازد و پس از رسیدن به دروازۀ آبی، پیاده وارد خیابان تشریفات بابل می‌شود.',
          },
          {
            keys: 'F  ·  عبور / E',
            title: 'پرتاب و بازیابی نیزه',
            desc: 'با F نیزۀ پارسی پرتاب کنید؛ با عبور از روی نیزه‌های افتاده یا فشردن E کنار آن‌ها می‌توانید نیزه‌ها را بازیابی کنید.',
          },
          {
            keys: 'C / Ctrl چپ',
            title: 'مخفی‌کاری (حالت خمیده)',
            desc: 'کاهش دامنۀ دید نگهبانان برای غافلگیر کردن دشمنان.',
          },
        ],
      },
      ch2: {
        title: 'فصل دوم · داریوش بزرگ (۵۲۲ پ.م)',
        tag: 'دژ سیکَیَووَتیش',
        items: [
          {
            keys: 'Tab / R / کلیک وسط',
            title: 'چرخیدن گرگی (قفل هدف)',
            desc: 'روی دشمن یا گئومات قفل کنید تا با A و D به‌صورت دایره‌ای دور هدف بچرخید.',
          },
          {
            keys: 'Q',
            title: 'کمان پارسی',
            desc: 'شلیک دقیق به کمانداران روی برج‌ها یا خاموش کردن مشعل‌ها از راه دور.',
          },
          {
            keys: 'E',
            title: 'خاموش کردن مشعل‌های دژ',
            desc: 'با خاموش کردن مشعل‌ها در سایه پنهان شوید و دید نگهبانان را کم کنید.',
          },
        ],
      },
      ch3: {
        title: 'فصل سوم · نبرد درۀ سند / هندوش (۵۱۸ پ.م)',
        tag: 'فیل‌های جنگی، آرایش تاکتیکی گارد جاویدان و تیر آتشین',
        items: [
          {
            keys: '1  ·  2  ·  3',
            title: 'فرماندهی تاکتیکی گارد جاویدان',
            desc: 'آرایش ۸ سرباز پیشگام گارد جاویدان را لحظه‌ای تغییر دهید: [1] دیوارۀ سپر برای دفع تیر کمانداران؛ [2] گشودن شکاف برای باز کردن راه عبور فیل‌های یورش‌برنده و ضربه به پهلویشان؛ [3] یورش همه‌جانبه به صف دشمن.',
          },
          {
            keys: 'E  ·  Q',
            title: 'آتشدان‌ها و تیر آتشین',
            desc: 'کنار هر آتشدان کلید E را بزنید تا ۵ تیر آتشین روشن شود. با Q تیر آتشین شلیک کنید تا کوزه‌های روغن را منفجر کرده یا برجک‌های کمانداران بامبویی را به آتش بکشید و واژگون کنید!',
          },
          {
            keys: 'نوار وحشت فیل',
            title: 'رم دادن فیل‌های جنگی زرهپوش',
            desc: 'زره جلوی فیل‌ها ضربۀ شمشیر را کم می‌کند. با تیر آتشین، انفجار کوزه‌های روغن و شیپور کرنا [F] نوار وحشت فیل را به ۱۰۰٪ برسانید تا به عقب رم کند و صفوف دشمن را زیر پا بگذارد!',
          },
          {
            keys: 'F',
            title: 'شیپور کرنای جنگی',
            desc: 'نواختن کرنا فیل‌های نزدیک را وحشت‌زده می‌کند و به گارد جاویدان روحیه و جان می‌بخشد.',
          },
          {
            keys: 'Tab / R / کلیک وسط',
            title: 'قفل هدف و نبرد دو مرحله‌ای با راجۀ هندوش',
            desc: 'در مرحلۀ نخست فیل زرین‌زرۀ راجه را رم دهید تا او به زمین بپرد؛ سپس در مرحلۀ دوم با قفل هدف، سپر [کلیک راست] و شمشیر، راجه را شکست دهید.',
          },
        ],
      },
      ch4: {
        title: 'فصل چهارم · راه شاهی و چاپارخانه (۵۱۵ پ.م)',
        tag: 'تاخت شوش تا سارد',
        items: [
          {
            keys: 'W A S D  ·  Shift',
            title: 'تاخت سواره ۳۶۰ درجه و نفس اسب',
            desc: 'بر اساس زاویۀ دیدتان آزادانه در همۀ جهات بتازید و با Shift چهارنعل بروید، اما مراقب نفس اسب باشید.',
          },
          {
            keys: 'Space',
            title: 'پرش اسب از روی موانع',
            desc: 'از روی تنۀ درختان افتاده و سنگ‌ریزه‌های کوهستان بپرید تا سرعتتان کم نشود.',
          },
          {
            keys: 'کلیک چپ  ·  Q / کلیک راست',
            title: 'شمشیر سواره و کمان‌اندازی (۱۰ تیر)',
            desc: 'سواران شورشی را با شمشیر (کلیک چپ) یا کمان پارسی (Q / کلیک راست) از پا درآورید.',
          },
          {
            keys: 'E',
            title: 'تعویض پرشتاب اسب در چاپارخانه',
            desc: 'در حیاط هر چاپارخانه کلید E را بزنید تا بر اسب تازه‌نفس بپرید؛ نفس اسب، ۴۰ واحد سلامتی و ۱۰ تیر شما پر می‌شود.',
          },
          {
            keys: 'F',
            title: 'شیپور کرنای هخامنشی',
            desc: 'با کرنا سرعت اسب را افزایش دهید و در پایان مسیر، سرکردۀ شورشیان را پیش از دروازۀ سارد شکست دهید.',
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
  const showCh4 = activeTab === 'all' || activeTab === 'ch4';

  const renderSection = (
    section: { title: string; tag: string; items: GuideItem[] },
    accent: 'neutral' | 'ch1' | 'ch2' | 'ch3' | 'ch4',
  ) => {
    const tagColor =
      accent === 'ch4'
        ? 'text-[#ffcf73]'
        : accent === 'ch3'
          ? 'text-[#7ce3b0]'
          : accent === 'ch2'
            ? 'text-[#f8de8b]'
            : accent === 'ch1'
              ? 'text-[#9bc2ff]'
              : 'text-[#bfb28d]';
    const headerBorder =
      accent === 'ch4'
        ? 'border-[#d48b3b]/60'
        : accent === 'ch3'
          ? 'border-[#4cb888]/60'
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
                    accent === 'ch3'
                      ? 'bg-[#0e221b] border-[#4cb888]/55 text-[#a7f3d0]'
                      : accent === 'ch2'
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

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'shared', 'ch1', 'ch2', 'ch3', 'ch4'] as GuideTab[]).map((tab) => {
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

        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 flex flex-col gap-8">
          {showShared && renderSection(copy.sections.shared, 'neutral')}
          {showCh1 && renderSection(copy.sections.ch1, 'ch1')}
          {showCh2 && renderSection(copy.sections.ch2, 'ch2')}
          {showCh3 && renderSection(copy.sections.ch3, 'ch3')}
          {showCh4 && renderSection(copy.sections.ch4, 'ch4')}
        </div>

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
