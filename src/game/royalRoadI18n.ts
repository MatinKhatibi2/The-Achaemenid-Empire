import type { Language, RoyalBranch, RoyalWeather } from './types';

export interface RoyalRoadStrings {
  titleMain: string;
  titleSub: string;
  controlsHint: string;
  restartFullBtn: string;
  deadTitle: string;
  deadSub: string;
  victoryTitle: string;
  victorySub: string;
  herodotusQuote: string;
  victoryBody1: string;
  victoryBody2: string;
  playAgainBtn: string;
  objectives: [string, string, string, string];
  hud: {
    horseStamina: string;
    speed: string;
    kmh: string;
    relays: string;
    arrows: string;
    darics: string;
    swapPrompt: string;
    hornBtn: string;
    jumpBtn: string;
    forkPrompt: string;
    weather: Record<RoyalWeather, string>;
    branch: Record<RoyalBranch, string>;
    distanceLabel: string;
    sardisRemaining: string;
  };
  callouts: {
    horseSwapped: string;
    flyingSwapBonus: string;
    hornBlown: string;
    checkpoint: string;
    riderDown: string;
    headshot: string;
    forkWeather: string;
    forkAmbush: string;
    horseWinded: string;
    obstacleCleared: string;
    captainDefeated: string;
  };
  introCaptions: Array<[number, string, number]>;
  narration: {
    startSusa: string;
    fork1Hint: string;
    chapar1Arrive: string;
    zagrosStorm: string;
    chapar2Arrive: string;
    anatoliaNight: string;
    chapar3Arrive: string;
    sardisSprint: string;
    sardisDelivered: string;
  };
  endingCaptions: Array<[number, string, number]>;
  mapTitle: string;
  mapSub: string;
}

export const ROYAL_ROAD_STRINGS: Record<Language, RoyalRoadStrings> = {
  en: {
    titleMain: 'THE ROYAL ROAD',
    titleSub: 'Chaparkhaneh Relay · Susa to Sardis',
    controlsHint:
      'WASD Ride · Shift Full Gallop · Space Jump · LMB Cavalry Saber · Q / RMB Persian Bow · E Swap Horse at Chaparkhaneh · F Karna Horn · Esc Pause',
    restartFullBtn: 'Restart Journey from Susa',
    deadTitle: 'The Royal Dispatch Fell Short',
    deadSub: 'The sealed tablet of Darius never reached the satrap of Sardis.',
    victoryTitle: 'THE ROYAL ROAD OF DARIUS',
    victorySub: '515 BC · Imperial Decree Delivered to Sardis',
    herodotusQuote:
      '“Neither snow, nor rain, nor heat, nor gloom of night stays these couriers from the swift completion of their appointed rounds.” — Herodotus, Histories 8.98',
    victoryBody1:
      'Stretching nearly 2,700 kilometers from Susa to Sardis across 111 fortified Chaparkhaneh relay stations, Darius the Great’s Royal Road bound the vast Achaemenid Empire together in seven days—a journey that took ordinary caravans ninety.',
    victoryBody2:
      'Bearing the crimson Derafsh Shahbaz standard and the cylindrical royal seal of Darius, Persian couriers leapt onto fresh Nisaean horses at every relay courtyard, turning speed, discipline, and imperial engineering into the lifeblood of Persia.',
    playAgainBtn: 'Ride the Royal Road Again',
    objectives: [
      'I · Plains of Susa → Chaparkhaneh I',
      'II · Zagros Storm Pass → Chaparkhaneh II',
      'III · Euphrates & Anatolia → Chaparkhaneh III',
      'IV · Dawn Sprint to the Gates of Sardis',
    ],
    hud: {
      horseStamina: 'STEED',
      speed: 'SPEED',
      kmh: 'km/h',
      relays: 'RELAYS',
      arrows: 'ARROWS',
      darics: 'DARICS',
      swapPrompt: '[E] Leap onto Fresh Relay Horse',
      hornBtn: 'HORN',
      jumpBtn: 'JUMP',
      forkPrompt: 'LEFT: Storm Pass (Shorter · Weather & Obstacles)  ·  RIGHT: Caravan Road (Bandit Ambush)',
      weather: {
        clear: 'CLEAR',
        sandstorm: 'SANDSTORM',
        rainstorm: 'ZAGROS STORM',
        fog: 'NIGHT FOG',
      },
      branch: {
        main: 'ROYAL ROAD',
        weather: 'STORM PASS',
        ambush: 'AMBUSH ROAD',
      },
      distanceLabel: 'TO SARDIS',
      sardisRemaining: 'm',
    },
    callouts: {
      horseSwapped: 'FRESH NISAEAN STEED MOUNTED',
      flyingSwapBonus: 'FLYING RELAY SWAP · +1 GOLD DARIC',
      hornBlown: 'KARNA SIGNAL — SURGE SPEED!',
      checkpoint: 'CHAPARKHANEH REACHED',
      riderDown: 'RAIDER UNHORSED',
      headshot: 'MOUNTED DEADEYE',
      forkWeather: 'STORM PASS — MANAGE STEED & OBSTACLES',
      forkAmbush: 'CARAVAN ROAD — PREPARE FOR BANDIT RAIDERS',
      horseWinded: 'STEED WINDED — EASE GALLOP OR SWAP AT CHAPARKHANEH',
      obstacleCleared: 'CLEAN LEAP',
      captainDefeated: 'REBEL CAPTAIN DEFEATED · +2 GOLD DARICS',
    },
    introCaptions: [
      [
        0.5,
        '515 BC. King Darius the Great has forged the Royal Road—2,700 kilometers of paved highway linking Susa in Elam to Sardis on the Aegean frontier.',
        6000,
      ],
      [
        6.8,
        'Along its length stand 111 mudbrick Chaparkhaneh relay fortresses, where fresh Nisaean horses wait saddled day and night for the King’s couriers.',
        6200,
      ],
      [
        13.3,
        'Unrest brews in Lydia. Carry Darius’s sealed decree beneath the crimson Derafsh Shahbaz—choose between storm-swept shortcuts or bandit-infested highways, and reach Sardis before dawn!',
        6400,
      ],
    ],
    narration: {
      startSusa:
        'Depart Susa! Hold [Shift] to gallop, leap obstacles with [Space], loose your Persian bow with [Q / RMB], slash pursuers with [LMB], and sound the Karna horn with [F].',
      fork1Hint:
        'A fork in the Royal Road ahead! Left climbs the shorter Storm Ridge (fierce crosswinds & rockslides); right follows the Caravan Road (faster footing, heavier bandit raids).',
      chapar1Arrive:
        'Chaparkhaneh I ahead! Ride into the adobe courtyard and press [E] near the fresh relay horses to swap steeds without losing momentum.',
      zagrosStorm:
        'The Zagros mountain pass darkens with storm rain. Watch your horse’s stamina on the slick stone and guard the sealed tablet from rebel outriders!',
      chapar2Arrive:
        'The lanterns of Chaparkhaneh II glow through the storm! Enter the courtyard and press [E] for a fresh horse and full quiver.',
      anatoliaNight:
        'Beyond the Euphrates, thick Anatolian fog shrouds the plateau. Sound your Karna horn [F] to surge ahead and watch for timber barricades.',
      chapar3Arrive:
        'The western frontier relay—Chaparkhaneh III! Mount your final fresh charger for the dawn dash into Lydia.',
      sardisSprint:
        'Dawn breaks over Sardis! The Rebel Captain rides to intercept you at the final approach—fight him off and thunder through the Imperial Gate!',
      sardisDelivered: 'The Gates of Sardis! The sealed decree of Darius is delivered.',
    },
    endingCaptions: [
      [
        0.6,
        'Through sandstorm, Zagros rain, nocturnal fog, and rebel steel, the Royal Courier delivers Darius’s sealed decree to the Satrap of Sardis.',
        6400,
      ],
      [
        7.3,
        'In tribute to the relay’s speed, the Gold Daric and Royal Cylinder Seal of Darius proclaim peace and imperial law from the Indus to the Aegean.',
        6800,
      ],
      [
        14.5,
        '“Neither snow, nor rain, nor heat, nor gloom of night stays these couriers from the swift completion of their appointed rounds.”',
        6600,
      ],
    ],
    mapTitle: 'THE ROYAL ROAD · SUSA TO SARDIS',
    mapSub: '111 Chaparkhaneh Relay Stations · 2,700 Kilometers of Imperial Highway',
  },
  fa: {
    titleMain: 'راه شاهی و چاپارخانه',
    titleSub: 'پیک سلطنتی هخامنشی · از شوش تا سارد',
    controlsHint:
      'WASD تاخت · Shift چهارنعل · Space پرش اسب · کلیک چپ شمشیر سواره · Q / کلیک راست کمان پارسی · E تعویض اسب در چاپارخانه · F شیپور کرنا · Esc مکث',
    restartFullBtn: 'آغاز دوباره از دروازۀ شوش',
    deadTitle: 'پیام شاهی به مقصد نرسید',
    deadSub: 'فرمان مُهروموم‌شدۀ داریوش بزرگ به ساتراپ سارد نرسید.',
    victoryTitle: 'راه شاهی داریوش بزرگ',
    victorySub: '۵۱۵ پیش از میلاد · فرمان شاهی به سارد رسید',
    herodotusQuote:
      '«نه برف، نه باران، نه گرما و نه تاریکی شب این پیک‌ها را از انجام شتابان مأموریتشان بازنمی‌دارد.» — هرودوت، تاریخ ۸.۹۸',
    victoryBody1:
      'راه شاهی داریوش بزرگ به طول نزدیک به ۲۷۰۰ کیلومتر از شوش تا سارد و با ۱۱۱ چاپارخانۀ مجهز، شرق و غرب شاهنشاهی هخامنشی را تنها در هفت روز به هم پیوند می‌داد؛ مسیری که کاروان‌های عادی نود روز در راه بودند.',
    victoryBody2:
      'چاپارهای سلطنتی زیر درفش سرخ شهباز و با طومار مُهرشده به مُهر استوانه‌ای داریوش، در هر چاپارخانه بر اسب تازه‌نفس نیسایی می‌جهیدند و شریان ارتباطی نخستین نظام پستی جهان را زنده نگه می‌داشتند.',
    playAgainBtn: 'تاخت دوباره در راه شاهی',
    objectives: [
      '۱ · دشت شوش ← چاپارخانۀ نخست',
      '۲ · گردنۀ طوفانی زاگرس ← چاپارخانۀ دوم',
      '۳ · گذرگاه فرات و آناتولی ← چاپارخانۀ سوم',
      '۴ · تاخت سپیده‌دم تا دروازۀ سارد',
    ],
    hud: {
      horseStamina: 'نفس اسب',
      speed: 'سرعت',
      kmh: 'ک‌م/س',
      relays: 'چاپارخانه',
      arrows: 'تیر کمان',
      darics: 'دریک طلا',
      swapPrompt: '[E] پرش روی اسب تازه‌نفس چاپارخانه',
      hornBtn: 'کرنا',
      jumpBtn: 'پرش',
      forkPrompt: 'چپ: گردنۀ طوفانی (کوتاه‌تر · باد و موانع)  ·  راست: جادۀ کاروانی (کمین راهزنان)',
      weather: {
        clear: 'آسمان صاف',
        sandstorm: 'طوفان شن',
        rainstorm: 'باران زاگرس',
        fog: 'مه شبانه',
      },
      branch: {
        main: 'راه شاهی',
        weather: 'مسیر طوفانی',
        ambush: 'کمین‌گاه راهزنان',
      },
      distanceLabel: 'تا سارد',
      sardisRemaining: 'متر',
    },
    callouts: {
      horseSwapped: 'بر اسب تازه‌نفس نیسایی سوار شدید',
      flyingSwapBonus: 'تعویض پرشتاب چاپاری · ۱ دریک طلا',
      hornBlown: 'آوای شیپور کرنا — جهش سرعت!',
      checkpoint: 'رسیدن به چاپارخانه',
      riderDown: 'راهزن از اسب افتاد',
      headshot: 'تیراندازی دقیق سواره',
      forkWeather: 'مسیر طوفانی — مراقب نفس اسب و موانع باشید',
      forkAmbush: 'جادۀ کاروانی — آمادۀ نبرد با سواران راهزن باشید',
      horseWinded: 'اسب خسته شد — سرعت را کم کنید یا در چاپارخانه تعویض کنید',
      obstacleCleared: 'پرش بی‌نقص',
      captainDefeated: 'سرکردۀ شورشیان شکست خورد · ۲ دریک طلا',
    },
    introCaptions: [
      [
        0.5,
        '۵۱۵ پیش از میلاد. داریوش بزرگ «راه شاهی» را بنیان نهاده است؛ شاهراهی سنگفرش به طول ۲۷۰۰ کیلومتر که شوش را به سارد در کرانۀ اژه پیوند می‌دهد.',
        6000,
      ],
      [
        6.8,
        'در امتداد این مسیر، ۱۱۱ چاپارخانۀ خشتی و سنگی برپاست که در حیاط آن‌ها اسب‌های تازه‌نفس نیسایی شبانه‌روز زین‌شده در انتظار پیک شاهی‌اند.',
        6200,
      ],
      [
        13.3,
        'آشوبی در لیدیه در شرف وقوع است. زیر پرچم درفش شهباز و با فرمان مُهرشدۀ داریوش بتازید؛ میان میان‌بُرهای طوفانی یا جاده‌های پرکمین راه خود را برگزینید و پیش از طلوع به سارد برسید!',
        6400,
      ],
    ],
    narration: {
      startSusa:
        'از دروازۀ شوش بتازید! با [Shift] چهارنعل بروید، با [Space] از روی موانع بپرید، با [Q / کلیک راست] کمان پارسی بکشید، با [کلیک چپ] شمشیر سواره بزنید و با [F] شیپور کرنا بنوازید.',
      fork1Hint:
        'دوراهی راه شاهی پیش روست! مسیر چپ گردنۀ کوتاه‌تر اما طوفانی و پرمانع است؛ مسیر راست جادۀ هموارتر اما پر از کمین راهزنان و سواران شورشی است.',
      chapar1Arrive:
        'چاپارخانۀ نخست پیداست! وارد حیاط خشتی شوید و کنار اسب تازه‌نفس کلید [E] را بزنید تا بی‌درنگ اسب عوض کنید و تیرهایتان پر شود.',
      zagrosStorm:
        'گردنۀ کوهستانی زاگرس در باران و رعدوبرق فرو می‌رود. در مسیر لغزنده نفس اسب را مدیریت کنید و از فرمان شاهی در برابر سواران شورشی دفاع کنید!',
      chapar2Arrive:
        'فانوس‌های چاپارخانۀ دوم در دل باران می‌درخشد! وارد حیاط شوید و با [E] بر اسب تازه‌نفس بپرید.',
      anatoliaNight:
        'پس از گذر از فرات، مه سنگین شبانۀ آناتولی جاده را فرا گرفته است. با شیپور کرنا [F] سرعت بگیرید و از روی موانع چوبی بپرید.',
      chapar3Arrive:
        'آخرین چاپارخانۀ مرز لیدیه! بر تازه‌نفس‌ترین اسب بجهید و برای آخرین تاخت تا سارد آماده شوید.',
      sardisSprint:
        'سپیده بر سارد می‌دمد! سرکردۀ شورشیان با سوارانش برای متوقف کردن شما می‌تازد—او را از پا درآورید و از دروازۀ بزرگ سارد بگذرید!',
      sardisDelivered: 'دروازۀ سارد! فرمان مُهرشدۀ داریوش بزرگ به سلامت رسید.',
    },
    endingCaptions: [
      [
        0.6,
        'پیک شاهی از دل طوفان شن، باران زاگرس، مه شبانه و تیغ راهزنان گذشت و فرمان مُهرشدۀ داریوش را پیش از سپیده به ساتراپ سارد رساند.',
        6400,
      ],
      [
        7.3,
        'سکۀ زرین «دریک» و مُهر استوانه‌ای داریوش بزرگ، نماد امنیت، سرعت و نظم شاهنشاهی هخامنشی از سند تا دریای اژه جاودانه شدند.',
        6800,
      ],
      [
        14.5,
        '«نه برف، نه باران، نه گرما و نه تاریکی شب این پیک‌ها را از انجام شتابان مأموریتشان بازنمی‌دارد.»',
        6600,
      ],
    ],
    mapTitle: 'راه شاهی هخامنشی · از شوش تا سارد',
    mapSub: '۱۱۱ چاپارخانۀ مجهز · ۲۷۰۰ کیلومتر شاهراه شاهنشاهی',
  },
};
