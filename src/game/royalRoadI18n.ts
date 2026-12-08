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
    sardisGateLocked: string;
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
    victoryTitle: 'PALACE OF SARDIS · THE ROYAL DECREE',
    victorySub: '515 BC · Royal Seal & Gold Daric Delivered to Satrap Artaphernes',
    herodotusQuote:
      '“Neither snow, nor rain, nor heat, nor gloom of night stays these couriers from the swift completion of their appointed rounds.” — Herodotus, Histories 8.98',
    victoryBody1:
      'With Darius’s Cylinder Seal pressed upon the decree, Satrap Artaphernes holds unforgeable imperial authority to mobilize the western Achaemenid army in Lydia—while the newly minted Gold Daric opens the royal treasury to pay the garrison and the 111 Chaparkhaneh stations.',
    victoryBody2:
      'Stretching 2,700 kilometers from Susa to Sardis, the Royal Road carried the King’s command across Persia in seven days instead of ninety, uniting an empire through fresh Nisaean horses, mudbrick relay fortresses, and fearless couriers.',
    playAgainBtn: 'Ride the Royal Road Again',
    objectives: [
      'I · Plains of Susa → Chaparkhaneh I',
      'II · Zagros Storm Pass → Chaparkhaneh II',
      'III · Euphrates & Anatolia → Chaparkhaneh III',
      'IV · Dawn Sprint to the Satrapal Palace of Sardis',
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
      forkPrompt: 'LEFT: Storm Pass (Dense Rockfalls & Cliff Archers)  ·  RIGHT: Caravan Road (Faster + Daric & Supplies · Mounted Raiders)',
      weather: {
        clear: 'CLEAR',
        sandstorm: 'SANDSTORM',
        rainstorm: 'ZAGROS STORM',
        fog: 'NIGHT FOG',
      },
      branch: {
        main: 'ROYAL ROAD',
        weather: 'STORM PASS',
        ambush: 'CARAVAN ROAD',
      },
      distanceLabel: 'TO SARDIS',
      sardisRemaining: 'm',
    },
    callouts: {
      horseSwapped: 'FRESH NISAEAN STEED · +40 HP',
      flyingSwapBonus: 'FLYING RELAY SWAP · +40 HP · +1 GOLD DARIC',
      hornBlown: 'KARNA SIGNAL — SURGE SPEED!',
      checkpoint: 'CHAPARKHANEH REACHED',
      riderDown: 'RAIDER UNHORSED',
      headshot: 'MOUNTED DEADEYE',
      forkWeather: 'STORM PASS — HEAVY LANDSLIDES & CLIFF ARCHERS!',
      forkAmbush: 'IMPERIAL CARAVAN ROAD — FASTER PACE · +1 DARIC · +4 ARROWS · +18 HP!',
      horseWinded: 'STEED EXHAUSTED — EASE PACE OR SWAP AT CHAPARKHANEH!',
      obstacleCleared: 'CLEAN LEAP',
      sardisGateLocked: 'GATE OF SARDIS BARRED — DEFEAT THE REBEL CAPTAIN FIRST!',
      captainDefeated: 'REBEL CAPTAIN DEFEATED — GATE OF SARDIS OPEN! · +2 GOLD DARICS',
    },
    introCaptions: [
      [
        0.5,
        '515 BC. Rebellion threatens the western frontier in Lydia. To reach Sardis in time, King Darius relies on the Royal Road—2,700 km of highway spanning 111 Chaparkhaneh relay fortresses.',
        4800,
      ],
      [
        5.5,
        'Without Darius’s Cylinder Seal, the Satrap of Sardis cannot legally mobilize the imperial army—and without the Gold Daric, the frontier garrison cannot be paid.',
        4600,
      ],
      [
        10.4,
        'At the Palace Gate of Susa, King Darius personally entrusts his Royal Cylinder Seal and Gold Daric to you. Deliver them to Satrap Artaphernes at the Palace of Sardis before dawn!',
        9200,
      ],
    ],
    narration: {
      startSusa:
        'Hold [W] to spur your steed, release or press [S] to halt, [Shift] to gallop, [Space] to leap fallen trunks & boulders, [LMB] saber, [Q / RMB] Persian bow, and [F] Karna horn!',
      fork1Hint:
        'A fork in the Royal Road ahead! Left climbs the treacherous Storm Pass (heavy landslides, cliff archers & storm fatigue); right takes the faster paved Imperial Caravan Road (bonus Daric, arrows & smoother gallop, patrolled by rebel cavalry).',
      chapar1Arrive:
        'Chaparkhaneh I ahead! Your horse is tiring—ride into the adobe courtyard and press [E] to leap onto a fresh Nisaean steed and refill your quiver!',
      zagrosStorm:
        'The Zagros mountain pass darkens with storm rain. Watch for fallen mountain boulders, conserve your horse’s stamina, and beware enemy archers!',
      chapar2Arrive:
        'The lanterns of Chaparkhaneh II glow through the storm! Enter the courtyard and press [E] for a fresh horse and full quiver.',
      anatoliaNight:
        'Beyond the Euphrates, thick Anatolian fog shrouds the plateau. Watch carefully for storm-felled tree trunks and fallen rockslides in the mist!',
      chapar3Arrive:
        'The western frontier relay—Chaparkhaneh III! Mount your final fresh charger before the final rebel blockade at Sardis.',
      sardisSprint:
        'Dawn breaks over the Satrapal Palace of Sardis! The Rebel Captain and his elite cavalry charge head-on to seize Darius’s Seal—break through to the Palace Gate!',
      sardisDelivered: 'The Satrapal Apadana of Sardis! Darius’s Royal Seal and Gold Daric are delivered.',
    },
    endingCaptions: [
      [
        0.6,
        'Within the columned Apadana Palace of Sardis, Satrap Artaphernes—brother of Darius—steps forward beneath the Winged Sun-Disc and Persian Immortals to receive the Royal Dispatch.',
        6400,
      ],
      [
        7.3,
        'Darius’s Cylinder Seal authorizes the mobilization of the western imperial army, while the Gold Daric opens the Lydian treasury—crushing the rebellion before it can ignite.',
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
      'W حرکت اسب · S ترمز و توقف · Shift چهارنعل · Space پرش · کلیک چپ شمشیر سواره · Q / کلیک راست کمان پارسی · E تعویض اسب · F شیپور کرنا · Esc مکث',
    restartFullBtn: 'آغاز دوباره از دروازۀ شوش',
    deadTitle: 'پیام شاهی به مقصد نرسید',
    deadSub: 'مُهر استوانه‌ای و فرمان بسیج سپاه داریوش به ساتراپ سارد نرسید.',
    victoryTitle: 'کاخ ساتراپ سارد · فرمان شاهنشاهی',
    victorySub: '۵۱۵ پیش از میلاد · تحویل مُهر استوانه‌ای و دریک طلا به آرتافرن، ساتراپ سارد',
    herodotusQuote:
      '«نه برف، نه باران، نه گرما و نه تاریکی شب این پیک‌ها را از انجام شتابان مأموریتشان بازنمی‌دارد.» — هرودوت، تاریخ ۸.۹۸',
    victoryBody1:
      'با تحویل مُهر استوانه‌ای داریوش بزرگ، آرتافرن (ساتراپ سارد) فرمان رسمی و بی‌چون‌وچرای بسیج سپاه غرب شاهنشاهی را برای مهار شورش لیدیه دریافت کرد؛ و سکۀ زرین «دریک» مجوز گشودن خزانه برای پرداخت مواجب سپاهیان و ۱۱۱ چاپارخانۀ مسیر بود.',
    victoryBody2:
      'راه شاهی به طول ۲۷۰۰ کیلومتر از شوش تا سارد، فرمان شاهنشاه را با تعویض پیاپی اسب‌های تازه‌نفس نیسایی تنها در هفت روز به مرزهای غربی می‌رساند و شریان حیاتی نخستین نظام پستی جهان را زنده نگه می‌داشت.',
    playAgainBtn: 'تاخت دوباره در راه شاهی',
    objectives: [
      '۱ · دشت شوش ← چاپارخانۀ نخست',
      '۲ · گردنۀ طوفانی زاگرس ← چاپارخانۀ دوم',
      '۳ · گذرگاه فرات و آناتولی ← چاپارخانۀ سوم',
      '۴ · تاخت سپیده‌دم تا کاخ ساتراپ سارد',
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
      forkPrompt: 'چپ: گردنۀ طوفانی (ریزش سنگ شدید، باد مخالف و تیرانداز صخره‌ای)  ·  راست: جادۀ کاروانی (سریع‌تر + ۱ دریک و تیر اضافه · سواران راهزن)',
      weather: {
        clear: 'آسمان صاف',
        sandstorm: 'طوفان شن',
        rainstorm: 'باران زاگرس',
        fog: 'مه شبانه',
      },
      branch: {
        main: 'راه شاهی',
        weather: 'گردنۀ طوفانی',
        ambush: 'جادۀ کاروانی',
      },
      distanceLabel: 'تا سارد',
      sardisRemaining: 'متر',
    },
    callouts: {
      horseSwapped: 'بر اسب تازه‌نفس نیسایی سوار شدید · +۴۰ سلامتی',
      flyingSwapBonus: 'تعویض پرشتاب چاپاری · +۴۰ سلامتی · ۱ دریک طلا',
      hornBlown: 'آوای شیپور کرنا — جهش سرعت!',
      checkpoint: 'رسیدن به چاپارخانه',
      riderDown: 'راهزن از اسب افتاد',
      headshot: 'تیراندازی دقیق سواره',
      forkWeather: 'گردنۀ طوفانی — ریزش سنگ سنگین و کمین تیراندازان کوهستان!',
      forkAmbush: 'جادۀ کاروانی شاهی — سرعت بیشتر · +۱ دریک · +۴ تیر · +۱۸ سلامتی!',
      horseWinded: 'اسب از نفس افتاد — سرعت را کم کنید یا در چاپارخانه تعویض کنید!',
      obstacleCleared: 'پرش بی‌نقص',
      sardisGateLocked: 'دروازۀ سارد بسته است — نخست سرکردۀ شورشیان را شکست دهید!',
      captainDefeated: 'سرکردۀ شورشیان شکست خورد — دروازۀ سارد گشوده شد! · ۲ دریک طلا',
    },
    introCaptions: [
      [
        0.5,
        '۵۱۵ پیش از میلاد. شورش مرزهای غربی لیدیه را تهدید می‌کند. داریوش بزرگ برای رساندن فرمان به سارد، بر «راه شاهی» و ۱۱۱ چاپارخانۀ آن تکیه دارد.',
        4800,
      ],
      [
        5.5,
        'بی مُهر استوانه‌ای داریوش، ساتراپ سارد اجازۀ بسیج سپاه شاهنشاهی را ندارد و بی سکۀ زرین «دریک»، خزانۀ مرزی برای تجهیز سربازان گشوده نمی‌شود.',
        4600,
      ],
      [
        10.4,
        'در برابر دروازۀ کاخ شوش، خود داریوش بزرگ مُهر استوانه‌ای شاهی و نخستین سکۀ دریک طلا را به دست شما می‌سپارد تا پیش از سپیده به آرتافرن در کاخ سارد برسانید!',
        9200,
      ],
    ],
    narration: {
      startSusa:
        'با [W] بتازید و با رها کردن یا [S] اسب را متوقف کنید! [Shift] چهارنعل، [Space] پرش از روی تنۀ درخت و سنگ‌ها، [کلیک چپ] شمشیر، [Q / کلیک راست] کمان و [F] کرنا.',
      fork1Hint:
        'دوراهی راه شاهی پیش روست! مسیر چپ گردنۀ طوفانی با ریزش سنگ‌های پی‌درپی، افت نفس اسب و تیراندازان کوهستانی است؛ مسیر راست جادۀ هموارتر و سریع‌تر کاروانی با پاداش دریک و تیر اضافه است که سواران شورشی در آن گشت می‌زنند.',
      chapar1Arrive:
        'چاپارخانۀ نخست پیداست! اسبتان خسته شده—وارد حیاط خشتی شوید و با [E] روی اسب تازه‌نفس بپرید تا نفستان تازه و تیردانتان پر شود.',
      zagrosStorm:
        'گردنۀ کوهستانی زاگرس در باران و رعدوبرق فرو می‌رود. مراقب سنگ‌های فروافتاده و تیراندازان شورشی باشید و نفس اسب را مدیریت کنید!',
      chapar2Arrive:
        'فانوس‌های چاپارخانۀ دوم در دل باران می‌درخشد! وارد حیاط شوید و با [E] بر اسب تازه‌نفس بپرید.',
      anatoliaNight:
        'پس از گذر از فرات، مه سنگین شبانۀ آناتولی جاده را فرا گرفته است. در دل مه مراقب تنۀ درختان افتاده و ریزش سنگ‌های کوهستان باشید!',
      chapar3Arrive:
        'آخرین چاپارخانۀ مرز لیدیه! پیش از آخرین کمین شورشیان در ورودی سارد، بر تازه‌نفس‌ترین اسب بجهید.',
      sardisSprint:
        'سپیده بر کاخ ساتراپ سارد می‌دمد! سرکردۀ شورشیان با سواران زرهپوش برای ربودن مُهر داریوش از روبه‌رو می‌تازد—صفشان را بشکافید و به کاخ برسید!',
      sardisDelivered: 'تالار آپادانای کاخ ساتراپ سارد! مُهر استوانه‌ای و دریک طلا به آرتافرن رسید.',
    },
    endingCaptions: [
      [
        0.6,
        'در تالار ستون‌دار آپادانای کاخ سارد، آرتافرن—برادر داریوش و ساتراپ لیدیه—زیر نشان فروهر و در میان گارد جاویدان فرمان شاهی را تحویل می‌گیرد.',
        6400,
      ],
      [
        7.3,
        'مُهر استوانه‌ای داریوش فرمان رسمی بسیج سپاه غرب را تأیید می‌کند و سکۀ زرین «دریک» خزانۀ سارد را برای تجهیز سپاه و خاموش کردن شورش می‌گشاید.',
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
