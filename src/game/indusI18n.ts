import type { IndusFormation, Language } from './types';

export interface IndusStrings {
  titleMain: string;
  titleSub: string;
  controlsHint: string;
  restartFullBtn: string;
  deadTitle: string;
  deadSub: string;
  victoryTitle: string;
  victorySub: string;
  apadanaQuote: string;
  victoryBody1: string;
  victoryBody2: string;
  playAgainBtn: string;
  objectives: [string, string, string, string];
  bossName: string;
  bossPhases: [string, string, string];
  bossTelegraphs: {
    elephantCharge: string;
    trunkSlam: string;
    rajaSlash: string;
    rajaLeap: string;
    panicReady: string;
  };
  hud: {
    arrows: string;
    fireArrows: string;
    immortals: string;
    elephants: string;
    panicLabel: string;
    stampedeLabel: string;
    ignitePrompt: string;
    blocking: string;
    locked: string;
    hornBtn: string;
    formations: Record<IndusFormation, string>;
    formationShort: Record<IndusFormation, string>;
  };
  callouts: {
    fireArrowsLit: string;
    oilDetonated: string;
    towerCollapsed: string;
    elephantPanicked: string;
    elephantRouted: string;
    formationShield: string;
    formationSplit: string;
    formationCharge: string;
    hornBlown: string;
    rajaDismounted: string;
    shieldBlocked: string;
    checkpoint: string;
    targetLocked: string;
    targetUnlocked: string;
  };
  introCaptions: Array<[number, string, number]>;
  narration: {
    startPass: string;
    firstTower: string;
    indusValleyFord: string;
    indusPlains: string;
    elephantChargeHint: string;
    templeGate: string;
    rajaPhase1: string;
    rajaPhase2: string;
    rajaFalls: string;
  };
  endingCaptions: Array<[number, string, number]>;
  mapTitle: string;
  mapSub: string;
}

export const INDUS_STRINGS: Record<Language, IndusStrings> = {
  en: {
    titleMain: 'THE INDUS VALLEY',
    titleSub: 'Battle of Hindush · 518 BC',
    controlsHint:
      'WASD Move · Shift Sprint · LMB Sword · Hold RMB Shield · Q Bow (Auto-fires Flame Arrows when lit) · E Ignite Fire Arrows at Brazier · 1 Shield Wall · 2 Split Gap · 3 Charge · F Karna Horn · Tab Lock-On · Esc Pause',
    restartFullBtn: 'Restart Battle from Gandhara Gorge',
    deadTitle: 'Fallen on the Banks of the Indus',
    deadSub: 'The Indian regiments and armored war elephants held the frontier of Hindush.',
    victoryTitle: 'APADANA GOLD TABLET · HINDUSH CONQUERED',
    victorySub: '518 BC · 20th Satrapy of the Achaemenid Empire & Voyage of Scylax',
    apadanaQuote:
      '“Darius the Great King, King of Kings… This is the kingdom which I hold, from the Saka beyond Sogdiana to Kush, and from Hindush (India) to Sardis.” — Apadana Gold Foundation Tablet (DPh), Persepolis',
    victoryBody1:
      'Following the conquest of the Indus Valley, Hindush became the twentieth and wealthiest satrapy of the Achaemenid Empire—contributing 360 talents of gold dust annually to the royal treasury of Persepolis.',
    victoryBody2:
      'Darius commissioned the Greek-Carian admiral Scylax of Caryanda to sail down the Indus River into the Indian Ocean, charting the sea route to the Persian Gulf, Arabia, and Egypt—proving the maritime unity of the empire.',
    playAgainBtn: 'Fight the Battle of the Indus Again',
    objectives: [
      'I · Gandhara Jungle Gorge & Ravine Bridges',
      'II · Indus Riverbank Valley & Shallow Ford',
      'III · Great Plains of Hindush — War Elephant Line',
      'IV · Sandstone Temple Courtyard — Raja of Hindush',
    ],
    bossName: 'RAJA OF HINDUSH · ROYAL WAR ELEPHANT',
    bossPhases: [
      'Phase I · The Gilded War Elephant',
      'Phase II · Duel of the Raja on Foot',
      'Phase III · Last Stand & Royal Guard',
    ],
    bossTelegraphs: {
      elephantCharge: 'ROYAL ELEPHANT CHARGING — PRESS [2] SPLIT FORMATION!',
      trunkSlam: 'TRUNK SLAM INCOMING — STEP BACK OR BLOCK!',
      rajaSlash: 'KHANDA BROAD-SLASH — RAISE SHIELD [RMB]',
      rajaLeap: 'LEAPING CLEAVE — EVADE OR CIRCLE [A/D]',
      panicReady: 'COMBINE OIL JARS, FIRE ARROWS & HORN TO PANIC THE ELEPHANT!',
    },
    hud: {
      arrows: 'ARROWS',
      fireArrows: 'FIRE',
      immortals: 'IMMORTALS',
      elephants: 'ELEPHANTS',
      panicLabel: 'PANIC',
      stampedeLabel: 'STAMPEDING!',
      ignitePrompt: '[E] Ignite 5 Fire Arrows at Brazier',
      blocking: 'SHIELD GUARD',
      locked: 'LOCKED',
      hornBtn: 'HORN',
      formations: {
        shield: '1 · SHIELD WALL',
        split: '2 · SPLIT GAP',
        charge: '3 · CHARGE',
      },
      formationShort: {
        shield: 'SHIELD',
        split: 'SPLIT',
        charge: 'CHARGE',
      },
    },
    callouts: {
      fireArrowsLit: '5 FIRE ARROWS IGNITED!',
      oilDetonated: 'OIL JAR DETONATED — ELEPHANTS SCORCHED!',
      towerCollapsed: 'BAMBOO ARCHER TOWER COLLAPSED!',
      elephantPanicked: 'WAR ELEPHANT PANICKED — STAMPEDING BACKWARD!',
      elephantRouted: 'WAR ELEPHANT ROUTED',
      formationShield: 'IMMORTALS: FORM SHIELD WALL!',
      formationSplit: 'IMMORTALS: SPLIT RANKS — LET THE ELEPHANT PASS!',
      formationCharge: 'IMMORTALS: CHARGE FORWARD!',
      hornBlown: 'KARNA WAR HORN — ELEPHANTS STARTLED!',
      rajaDismounted: 'ROYAL ELEPHANT ROUTED — THE RAJA LEAPS INTO DUEL!',
      shieldBlocked: 'BLOCKED WITH ACHAEMENID SHIELD',
      checkpoint: 'CHECKPOINT REACHED · QUIVER REFILLED',
      targetLocked: 'TARGET LOCKED — CIRCLE WITH A / D',
      targetUnlocked: 'LOCK RELEASED',
    },
    introCaptions: [
      [
        0.4,
        '518 BC. Having secured Persia and Babylon, Darius the Great leads tens of thousands of Achaemenid warriors through the narrow jungle gorges of Gandhara toward the Indus River.',
        5800,
      ],
      [
        6.5,
        'Beyond the ravines and river fords of Hindush waits a vast Indian host—dense spearmen phalanxes, bamboo-bow towers, and towering armored war elephants.',
        5800,
      ],
      [
        12.6,
        'Command your Immortals with [1] Shield Wall, [2] Split Formation, and [3] Charge. Ignite Fire Arrows [E] at braziers and break the Indian lines!',
        5600,
      ],
    ],
    narration: {
      startPass:
        'The narrow Gandhara Jungle Gorge! Indian ambushers hold the timber ravine bridges and cliff towers. Use [1] Shield Wall against arrows, ignite Fire Arrows [E], and burn their towers!',
      firstTower:
        'A bamboo tower collapses! Fight across the two ravine bridges and clear the dense gorge garrisons to reach the Indus River valley.',
      indusValleyFord:
        'The Indus Riverbank Valley! Fight across the shallow river ford under tower crossfire—palisade spearmen and vanguard war elephants guard the northern bank!',
      indusPlains:
        'The Great Plains of Hindush! Thousands clash along both flanks as the main War Elephant line advances! Keep pressure with Fire Arrows [Q], Oil Jars, Karna Horn [F], and [2] Split Formation!',
      elephantChargeHint:
        'An elephant’s Panic is rising, but it cools down if you stop attacking—chain Fire Arrows, Oil Jars, and Karna Horn [F] to hit 100% Panic and trigger a stampede!',
      templeGate:
        'The carved sandstone gates of the Hindush Temple Fortress stand open! Refill your Fire Arrows at the braziers before confronting the Raja.',
      rajaPhase1:
        'The Raja of Hindush rides forth atop his gilded Royal War Elephant! Use [2] Split Formation against his charge, detonate the courtyard oil jars, and drive the beast into panic!',
      rajaPhase2:
        'The Royal Elephant has fled! The Raja leaps to the sandstone flagstones with his curved Khanda broadsword—lock on with [Tab] and duel him with shield [RMB] and steel!',
      rajaFalls: 'The Raja of Hindush yields. The Indus Valley enters the Achaemenid Empire.',
    },
    endingCaptions: [
      [
        0.6,
        'Overlooking the rushing waters of the Indus, Darius raises the Derafsh Shahbaz as thousands of imperial soldiers hail the annexation of Hindush—Persia’s richest satrapy.',
        6000,
      ],
      [
        7.0,
        'From the riverbanks of Taxila, Admiral Scylax of Caryanda launches Darius’s exploratory fleet down the Indus toward the Arabian Sea, Persian Gulf, and Egypt.',
        6000,
      ],
      [
        13.5,
        'For thirty months Scylax charted the Indian Ocean all the way to Suez and Canopus, linking India and the Mediterranean under a single Achaemenid crown.',
        6200,
      ],
      [
        20.2,
        'In the stone foundation coffer of the Apadana Palace at Persepolis, Darius sealed a pure Gold Tablet naming Hindush as the eastern jewel of his empire.',
        6800,
      ],
    ],
    mapTitle: 'VOYAGE OF SCYLAX OF CARYANDA · 518–515 BC',
    mapSub: 'From Gandhara & Taxila down the Indus River to the Persian Gulf and Canopus (Egypt)',
  },
  fa: {
    titleMain: 'نبرد درۀ سند',
    titleSub: 'فتح هندوش · ۵۱۸ پیش از میلاد',
    controlsHint:
      'WASD حرکت · Shift دویدن · کلیک چپ شمشیر · نگه‌داشتن کلیک راست سپر · Q کمان (شلیک تیر آتشین در صورت روشن بودن) · E روشن کردن تیر آتشین کنار آتشدان · 1 دیوارۀ سپر · 2 گشودن شکاف · 3 یورش · F شیپور کرنا · Tab قفل هدف · Esc مکث',
    restartFullBtn: 'آغاز دوباره از تنگۀ جنگلی گاندارا',
    deadTitle: 'سقوط در کرانۀ رود سند',
    deadSub: 'سپاهیان هندی و فیل‌های جنگی زرهپوش جلوی پیشروی سپاه به هندوش را گرفتند.',
    victoryTitle: 'لوح زرین آپادانا · فتح هندوش',
    victorySub: '۵۱۸ پیش از میلاد · بیستمین ساتراپی هخامنشی و سفر دریایی اسکیلاس',
    apadanaQuote:
      '«داریوش، شاه بزرگ، شاه شاهان... این است کشورهایی که من دارم: از سکاهای آن‌سوی سغد تا کوش، و از هندوش (سند) تا سارد.» — لوح زرین پی‌گذاری آپادانای تخت‌جمشید (DPh)',
    victoryBody1:
      'با پیروزی در درۀ سند، سرزمین «هندوش» به بیستمین و ثروتمندترین ساتراپی شاهنشاهی هخامنشی تبدیل شد و سالانه ۳۶۰ تالان خاک طلا به خزانۀ تخت‌جمشید می‌فرستاد.',
    victoryBody2:
      'داریوش بزرگ دریانورد خود، اسکیلاس کاریاندی، را مأمور کرد ناوگانی را از رود سند به اقیانوس هند، خلیج فارس و مصر هدایت کند و نخستین راه دریایی میان هند و مدیترانه را بگشاید.',
    playAgainBtn: 'تجربۀ دوباره نبرد درۀ سند',
    objectives: [
      '۱ · تنگۀ جنگلی گاندارا و پل‌های دره‌ای',
      '۲ · درۀ کرانۀ رود سند و گذرگاه آب‌کم‌عمق',
      '۳ · دشت بزرگ هندوش — صف فیل‌های جنگی',
      '۴ · صحن معبد ماسه‌سنگی — نبرد با راجۀ هندوش',
    ],
    bossName: 'راجۀ هندوش · فیل جنگی سلطنتی',
    bossPhases: [
      'مرحله ۱ · فیل جنگی زرین‌زره',
      'مرحله ۲ · دوئل تن‌به‌تن با راجه',
      'مرحله ۳ · آخرین ایستادگی و گارد معبد',
    ],
    bossTelegraphs: {
      elephantCharge: 'یورش فیل سلطنتی — کلید [2] گشودن شکاف را بزنید!',
      trunkSlam: 'کوبش خرطوم در راه است — عقب بروید یا سپر بگیرید!',
      rajaSlash: 'ضربۀ شمشیر خمیدۀ راجه — سپر بگیرید [کلیک راست]',
      rajaLeap: 'جهش برنده — جاخالی دهید یا با A/D بچرخید',
      panicReady: 'تیر آتشین، کوزۀ روغن و شیپور کرنا را پیاپی به کار گیرید!',
    },
    hud: {
      arrows: 'تیر کمان',
      fireArrows: 'آتشین',
      immortals: 'جاویدان',
      elephants: 'فیل جنگی',
      panicLabel: 'وحشت',
      stampedeLabel: 'رم‌کرده!',
      ignitePrompt: '[E] روشن کردن ۵ تیر آتشین در آتشدان',
      blocking: 'سپر بالا',
      locked: 'قفل هدف',
      hornBtn: 'کرنا',
      formations: {
        shield: '1 · دیوارۀ سپر',
        split: '2 · گشودن شکاف',
        charge: '3 · یورش',
      },
      formationShort: {
        shield: 'سپر',
        split: 'شکاف',
        charge: 'یورش',
      },
    },
    callouts: {
      fireArrowsLit: '۵ تیر آتشین روشن شد!',
      oilDetonated: 'کوزۀ روغن منفجر شد — شعله بر فیل‌ها!',
      towerCollapsed: 'برجک کمانداران بامبویی فروریخت!',
      elephantPanicked: 'فیل جنگی وحشت‌زده شد — رم کردن به عقب!',
      elephantRouted: 'فیل جنگی از میدان گریخت',
      formationShield: 'گارد جاویدان: آرایش دیوارۀ سپر!',
      formationSplit: 'گارد جاویدان: صف را بگشایید — راه فیل را باز کنید!',
      formationCharge: 'گارد جاویدان: یورش به پیش!',
      hornBlown: 'آوای شیپور کرنا — فیل‌ها هراسان شدند!',
      rajaDismounted: 'فیل سلطنتی گریخت — راجۀ هندوش به دوئل پیاده آمد!',
      shieldBlocked: 'دفع با سپر هخامنشی',
      checkpoint: 'ایستگاه ذخیره ثبت شد · تیردان پر شد',
      targetLocked: 'قفل هدف فعال — با A و D دور دشمن بچرخید',
      targetUnlocked: 'قفل هدف آزاد شد',
    },
    introCaptions: [
      [
        0.4,
        '۵۱۸ پیش از میلاد. داریوش بزرگ با سپاهی ده‌ها هزار نفری از تنگه‌های جنگلی و پرکمین گاندارا به سوی درۀ رود خروشان سند پیش می‌تازد.',
        5800,
      ],
      [
        6.5,
        'پس از پل‌های چوبی و گذرگاه‌های رود سند، لشکر انبوه هندوش با صفوف فشردۀ نیزه‌داران، برجک‌های بامبویی و فیل‌های جنگی زرهپوش در کمین نشسته است.',
        5800,
      ],
      [
        12.6,
        'گارد جاویدان را با [1] دیوارۀ سپر، [2] گشودن شکاف و [3] یورش فرماندهی کنید؛ کنار آتشدان [E] تیر آتشین روشن کنید و صفوف هندوش را بشکنید!',
        5600,
      ],
    ],
    narration: {
      startPass:
        'تنگۀ جنگلی گاندارا! کمین‌کنندگان هندی پل‌های چوبی دره و برجک‌های صخره‌ای را گرفته‌اند. با [1] دیوارۀ سپر جلوی تیرها را بگیرید و با تیر آتشین [E] برجک‌ها را بسوزانید!',
      firstTower:
        'برجک کمانداران فروریخت! از دو پل چوبی دره بگذرید و صفوف متراکم نگهبانان تنگه را بشکنید تا به درۀ رود سند برسید.',
      indusValleyFord:
        'درۀ کرانۀ رود سند! زیر آتش برجک‌های ساحلی از آب‌کم‌عمق رود بگذرید؛ نیزه‌داران پشت سنگرهای چوبی و نخستین فیل‌های جنگی خط ساحل را بسته‌اند!',
      indusPlains:
        'دشت بزرگ هندوش! هزاران سرباز در دو جناح درگیرند و خط اصلی فیل‌های جنگی پیش می‌آید! با تیر آتشین [Q]، کوزه‌های روغن، کرنا [F] و [2] گشودن شکاف صف آن‌ها را بشکنید!',
      elephantChargeHint:
        'وحشت فیل در حال افزایش است، اما اگر فشار را کم کنید دوباره آرام می‌شود—تیر آتشین، کوزۀ روغن و کرنا [F] را پیاپی بزنید تا به ۱۰۰٪ برسد و به عقب رم کند!',
      templeGate:
        'دروازۀ ماسه‌سنگی معبد هندوش گشوده شده است! پیش از رویارویی با راجه، تیرهای آتشین خود را کنار آتشدان‌ها تازه کنید.',
      rajaPhase1:
        'راجۀ هندوش سوار بر فیل جنگی زرین‌زره وارد صحن شد! هنگام یورش با [2] صف را بشکافید، کوزه‌های روغن صحن را منفجر کنید و فیل سلطنتی را رم دهید!',
      rajaPhase2:
        'فیل سلطنتی گریخت! راجۀ هندوش با شمشیر خمیدۀ خاندا به زمین پرید—با [Tab] روی او قفل کنید و با سپر [کلیک راست] و شمشیر شکستش دهید!',
      rajaFalls: 'راجۀ هندوش تسلیم شد. درۀ سند به قلمرو شاهنشاهی هخامنشی پیوست.',
    },
    endingCaptions: [
      [
        0.6,
        'بر فراز کرانۀ رود خروشان سند، داریوش بزرگ درفش شهباز را برافراشته می‌کند و هزاران سرباز پارسی فتح «هندوش»—ثروتمندترین ساتراپی شاهنشاهی—را فریاد می‌زنند.',
        6000,
      ],
      [
        7.0,
        'از کرانۀ تاکسیلا، دریابد اسکیلاس کاریاندی به فرمان داریوش با ناوگان اکتشافی هخامنشی راهی رود سند، دریای عرب، خلیج فارس و مصر می‌شود.',
        6000,
      ],
      [
        13.5,
        'سفر دریایی اسکیلاس سی ماه به درازا کشید و مسیر آبی هند تا خلیج فارس و بندر کانوپوس مصر را برای نخستین بار در تاریخ ترسیم کرد.',
        6200,
      ],
      [
        20.2,
        'داریوش بزرگ در جعبه سنگی پیِ تالار آپادانای تخت‌جمشید، لوحی از زر ناب نهاد که نام «هندوش» را به‌عنوان گوهر شرقی شاهنشاهی جاودانه ساخت.',
        6800,
      ],
    ],
    mapTitle: 'خط سیر اسکیلاس کاریاندی · ۵۱۸ تا ۵۱۵ پیش از میلاد',
    mapSub: 'از گاندارا و تاکسیلا در امتداد رود سند تا خلیج فارس و بندر کانوپوس مصر',
  },
};
