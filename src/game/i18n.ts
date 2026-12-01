import type { Language } from './types';

export interface GameStrings {
  titleMain: string;
  titleSub: string;
  eraTag: string;
  startBtn: string;
  controlsHint: string;
  resumeBtn: string;
  restartCheckpointBtn: string;
  restartFullBtn: string;
  mainMenuBtn: string;
  mainMenuShort: string;
  pausedTitle: string;
  deadTitle: string;
  deadSub: string;
  retryBtn: string;
  victoryTitle: string;
  victorySub: string;
  cylinderQuote: string;
  victoryBody1: string;
  victoryBody2: string;
  playAgainBtn: string;
  clickToLook: string;
  objectives: [string, string, string];
  bossName: string;
  bossPhases: [string, string, string];
  bossGuardText: string;
  bossBrokenText: string;
  bossTelegraphs: {
    cleave: string;
    whirlwind: string;
    shockwave: string;
    charge: string;
    summon: string;
  };
  hud: {
    health: string;
    stamina: string;
    spears: string;
    immortals: string;
    stealth: string;
    sprint: string;
    mounted: string;
    crouched: string;
    alerted: string;
  };
  callouts: {
    stealthKill: string;
    headshot: string;
    guardBreak: string;
    allyFallen: string;
    spearRecovered: string;
    checkpoint: string;
    blocked: string;
  };
  narration: {
    intro1: string;
    intro2: string;
    waterGate: string;
    ishtarGate: string;
    palaceApproach: string;
    palaceEnter: string;
    belshazzarIntro: string;
    belshazzarPhase2: string;
    belshazzarPhase3: string;
    belshazzarFalls: string;
  };
  endingCaptions: Array<[number, string, number]>;
  mapMilestones: Array<[number, string, string, number, number, number]>;
  mapFinal: [string, string];
}

export const STRINGS: Record<Language, GameStrings> = {
  en: {
    titleMain: 'CYRUS THE GREAT',
    titleSub: 'The Gates of Babylon',
    eraTag: '539 BC · Founder of the Achaemenid Empire',
    startBtn: 'Ride to Babylon',
    controlsHint:
      'WASD Move · Shift Sprint · C Stealth · LMB / Space Sword · RMB / Q Throw Spear · Esc Pause',
    resumeBtn: 'Resume Campaign',
    restartCheckpointBtn: 'Restart Checkpoint',
    restartFullBtn: 'Restart from Euphrates',
    mainMenuBtn: 'Return to Main Menu',
    mainMenuShort: 'MENU',
    pausedTitle: 'Campaign Paused',
    deadTitle: 'Fallen Before the Walls',
    deadSub: 'Babylon has not yet opened her gates.',
    retryBtn: 'Ride Again (R)',
    victoryTitle: 'THE CYRUS CYLINDER',
    victorySub: '539 BC · Charter of Babylon',
    cylinderQuote:
      '“I am Cyrus, king of the world, great king, mighty king, king of Babylon… I returned the gods to their sanctuaries and gathered all their peoples and restored their dwellings.”',
    victoryBody1:
      'Unearthed at Babylon in 1879 and preserved in the British Museum, the baked-clay Cyrus Cylinder stands as an enduring monument of ancient tolerance; a replica is displayed at the United Nations.',
    victoryBody2:
      'Cyrus spared Babylon from ruin, honoured its sanctuaries, and—as recounted in the Book of Ezra—freed the Judean exiles to return to Jerusalem with the sacred vessels of their Temple. The Achaemenid Empire became the grandest realm the ancient world had known.',
    playAgainBtn: 'Ride Again',
    clickToLook: 'Click viewport to aim · Drag mouse or use Arrow keys',
    objectives: [
      'I · The Dry Euphrates',
      'II · The Processional Way & Ishtar Gate',
      'III · The Royal Palace of Belshazzar',
    ],
    bossName: 'BELSHAZZAR · REGENT OF BABYLON',
    bossPhases: ['I · Royal Duelist', 'II · Wrath of Marduk', 'III · Last Stand of Babylon'],
    bossGuardText: 'SHIELD RAISED — THROW SPEAR TO BREAK',
    bossBrokenText: 'GUARD SHATTERED — STRIKE NOW',
    bossTelegraphs: {
      cleave: 'HEAVY CLEAVE INCOMING',
      whirlwind: 'WHIRLWIND SLASH — STEP BACK',
      shockwave: 'SEISMIC SLAM — EVADE RING',
      charge: 'SHIELD CHARGE',
      summon: 'ROYAL GUARD REINFORCEMENTS',
    },
    hud: {
      health: 'VITALITY',
      stamina: 'STAMINA',
      spears: 'SPEARS',
      immortals: 'IMMORTALS',
      stealth: 'STEALTH',
      sprint: 'SPRINT',
      mounted: 'MOUNTED',
      crouched: 'HIDDEN',
      alerted: 'ALARM',
    },
    callouts: {
      stealthKill: 'SILENT TAKEDOWN',
      headshot: 'CRITICAL SPEAR',
      guardBreak: 'GUARD SHATTERED',
      allyFallen: 'AN IMMORTAL HAS FALLEN',
      spearRecovered: 'SPEAR RECOVERED',
      checkpoint: 'CHECKPOINT REACHED',
      blocked: 'DEFLECTED BY SHIELD',
    },
    narration: {
      intro1:
        '539 BC. Cyrus of Anshan has united Persia, Media, and Lydia. Before him rises Babylon—greatest city on earth, whose walls have never yielded.',
      intro2:
        'By night, Persian engineers diverted the Euphrates into the desert basin. The river that guarded Babylon is now a road. Ride with your crimson Immortals.',
      waterGate:
        'Beneath the river-wall, the bronze water-gates stand unbarred on a festival night. Leave the horses—advance on foot along the Processional Way.',
      ishtarGate:
        'The Processional Way and the Ishtar Gate—glazed in cobalt lapis, its striding Lions of Ishtar and Mušḫuššu dragons of Marduk gleaming in torchlight.',
      palaceApproach:
        'Beyond the Ishtar Gate lies the heart of Babylon. Strike silently from the shadows, hurl your spear at distant sentries, and keep your Immortals alive.',
      palaceEnter:
        'The Royal Palace of Nebuchadnezzar. Between Cyrus and the liberation of Babylon stands Regent Belshazzar and his cobalt-clad elite.',
      belshazzarIntro:
        'Belshazzar draws his gilded blade. Shatter his raised shield with a thrown Persian spear and evade his sweeping cleaves!',
      belshazzarPhase2:
        'Belshazzar sounds the palace horn! Royal guards rush the hall as his wrath intensifies.',
      belshazzarPhase3:
        'Cornered before his golden throne, Belshazzar unleashes seismic blows—strike during his recovery!',
      belshazzarFalls: 'Belshazzar, Regent of Babylon, falls.',
    },
    endingCaptions: [
      [
        0.5,
        'Belshazzar falls. At dawn, Babylon opens her gates without fire or plunder—her citizens welcome Cyrus with green twigs and songs of peace.',
        6800,
      ],
      [
        7.8,
        'Upon the sunlit royal dais, Cyrus the Great raises the baked-clay Cyrus Cylinder, inscribed in Akkadian cuneiform so every people of Mesopotamia may read his decree.',
        7000,
      ],
      [
        15.2,
        '“I am Cyrus, King of the Universe… I did not allow any to terrorize the land of Sumer and Akkad. I kept in view the needs of Babylon and all its sanctuaries.”',
        6600,
      ],
      [
        22.2,
        'Persian Immortals strike the iron shackles from the Judean captives. After nearly fifty years in exile, their chains shatter in the morning light.',
        6800,
      ],
      [
        29.5,
        'As told in the Book of Ezra, Cyrus restores the sacred golden vessels of the Jerusalem Temple and proclaims that the Judean exiles may return home to rebuild their sanctuary.',
        7200,
      ],
      [
        37.2,
        'Through the cobalt splendor of the Ishtar Gate, liberated families walk into the sunrise while Persian crimson standards wave beside the Lions of Babylon.',
        6800,
      ],
      [
        44.5,
        'The conqueror has become the liberator—honoured across centuries by Persians, Babylonians, Greeks, and Jews alike.',
        6400,
      ],
      [
        51.5,
        'Dawn crowns the Ishtar Gate and the Achaemenid Empire rises across three continents.',
        5800,
      ],
    ],
    mapMilestones: [
      [0, 'Anshan · 559 BC', 'Cyrus inherits his ancestral Persian realm', 52, 30, 2.8],
      [2.2, 'Media · 550 BC', 'Ecbatana yields; Medes and Persians unite', 48.5, 34.8, 4.8],
      [4.5, 'Lydia · 546 BC', 'Sardis falls and the Aegean coast is reached', 28, 38.5, 5.2],
      [6.8, 'The East · 545–540 BC', 'Parthia, Bactria, and Sogdia enter the realm', 64, 36, 8.2],
      [9.2, 'Babylon · 539 BC', 'Cyrus enters Babylon and proclaims the Cylinder', 44.4, 32.5, 6.0],
      [11.4, 'Jerusalem Restored · 538 BC', 'Judean exiles return home to rebuild the Temple', 35.2, 31.8, 3.6],
      [13.4, 'Egypt · 525 BC', 'Cambyses extends the empire along the Nile', 31, 28.5, 5.5],
      [15.4, 'Persepolis · 518 BC', 'Darius raises the ceremonial capital of Persia', 52.9, 29.2, 2.6],
      [17.2, 'Indus to Thrace · 515 BC', 'From the Aegean Sea to the Indus River', 68, 28, 5.2],
      [17.2, '', '', 25.5, 41.2, 3.8],
    ],
    mapFinal: [
      'The Achaemenid Empire',
      'From the Aegean to the Indus — Founded by Cyrus the Great',
    ],
  },
  fa: {
    titleMain: 'کوروش بزرگ',
    titleSub: 'دروازه‌های بابل',
    eraTag: '۵۳۹ پیش از میلاد · بنیان‌گذار شاهنشاهی هخامنشی',
    startBtn: 'تاختن به سوی بابل',
    controlsHint:
      'WASD حرکت · Shift دویدن · C مخفی‌کاری · کلیک چپ/Space شمشیر · کلیک راست/Q پرتاب نیزه · Esc مکث',
    resumeBtn: 'ادامه نبرد',
    restartCheckpointBtn: 'شروع از ایستگاه اخیر',
    restartFullBtn: 'آغاز دوباره از فرات',
    mainMenuBtn: 'بازگشت به منوی اصلی',
    mainMenuShort: 'منوی اصلی',
    pausedTitle: 'توقف نبرد',
    deadTitle: 'سقوط در برابر دیوارها',
    deadSub: 'بابل هنوز گشوده نشده است.',
    retryBtn: 'تلاش دوباره (R)',
    victoryTitle: 'منشور کوروش بزرگ',
    victorySub: '۵۳۹ پیش از میلاد · فرمان آزادی بابل',
    cylinderQuote:
      '«منم کوروش، شاه جهان، شاه بزرگ، شاه بابل... ایزدان را به پرستشگاه‌هایشان بازگرداندم و مردمان پراکنده را گرد آوردم و به خانه‌هایشان بازگرداندم.»',
    victoryBody1:
      'استوانه گِلی منشور کوروش در سال ۱۸۷۹ میلادی در بابل کشف شد و امروز در موزه بریتانیا نگهداری می‌شود؛ نسخه‌ای از آن نیز در سازمان ملل متحد به عنوان نماد رواداری و کرامت انسانی به نمایش درآمده است.',
    victoryBody2:
      'کوروش بابل را از ویرانی مصون داشت، به نیایشگاه‌ها ارج نهاد و بنا بر روایت کتاب عزرا، اسیران یهودی را پس از نیم قرن تبعید آزاد کرد تا با ظروف زرین معبد به اورشلیم بازگردند.',
    playAgainBtn: 'تجربه دوباره',
    clickToLook: 'برای نشانه روی کلیک کنید · یا با کشیدن ماوس نگاه کنید',
    objectives: [
      '۱ · بستر خشک رود فرات',
      '۲ · راه موکب و دروازه ایشتار',
      '۳ · کاخ سلطنتی بابل و بلشصر',
    ],
    bossName: 'بلشصر · نایب‌السلطنه بابل',
    bossPhases: ['مرحله ۱ · شمشیرزن سلطنتی', 'مرحله ۲ · خشم مردوک', 'مرحله ۳ · آخرین نبرد بابل'],
    bossGuardText: 'سپر بالاست — با پرتاب نیزه گاردش را بشکنید',
    bossBrokenText: 'گارد شکسته شد — اکنون ضربه بزنید',
    bossTelegraphs: {
      cleave: 'ضربه سنگین در راه است',
      whirlwind: 'چرخش شمشیر — عقب بروید',
      shockwave: 'موج زمین‌لرزه — از حلقه خارج شوید',
      charge: 'یورش با سپر',
      summon: 'فراخوانی گارد سلطنتی',
    },
    hud: {
      health: 'سلامتی',
      stamina: 'توان دویدن',
      spears: 'نیزه',
      immortals: 'جاویدان',
      stealth: 'مخفی',
      sprint: 'دویدن',
      mounted: 'سوارکار',
      crouched: 'پنهان',
      alerted: 'هشدار',
    },
    callouts: {
      stealthKill: 'ضربه خاموش از پشت',
      headshot: 'پرتاب مرگبار نیزه',
      guardBreak: 'سپر دشمن درهم شکست',
      allyFallen: 'یکی از سربازان جاویدان افتاد',
      spearRecovered: 'نیزه برداشته شد',
      checkpoint: 'ایستگاه ذخیره ثبت شد',
      blocked: 'با سپر دفع شد',
    },
    narration: {
      intro1:
        '۵۳۹ پیش از میلاد. کوروش انشان، پارس و ماد و لیدیه را یکپارچه کرده است. اکنون تنها بابل مانده؛ باشکوه‌ترین شهر جهان با دیوارهایی که هرگز فرو نریخته‌اند.',
      intro2:
        'مهندسان هخامنشی شبانه مسیر فرات را برگردانده‌اند. رودی که بابل را پاس می‌داشت، اکنون راه شماست. با گارد سرخ‌پوش جاویدان به پیش بتازید.',
      waterGate:
        'در شب جشن بابل، دروازه‌های آب زیر دیوار شهر بی‌بند مانده‌اند. اسب‌ها را رها کنید و پیاده وارد راه موکب شوید.',
      ishtarGate:
        'راه موکب و دروازه ایشتار؛ دیوارهای لاجوردی با نقش برجسته شیرهای ایشتار و اژدهای موش‌هوشو در نور مشعل‌ها می‌درخشند.',
      palaceApproach:
        'پس از دروازه ایشتار قلب بابل آغاز می‌شود. در سایه حرکت کنید، با نیزه نگهبانان را از پا درآورید و از سربازان خود محافظت کنید.',
      palaceEnter:
        'کاخ سلطنتی بخت‌النصر. میان کوروش و آزادی بابل، تنها بلشصر و گارد آبی‌پوش او ایستاده‌اند.',
      belshazzarIntro:
        'بلشصر شمشیر زرین خود را می‌کشد. با پرتاب نیزه سپر او را بشکنید و از ضربات سنگینش بگریزید!',
      belshazzarPhase2:
        'بلشصر شیپور کاخ را می‌نوازد! نگهبانان سلطنتی برای دفاع از او به تالار می‌ریزند.',
      belshazzarPhase3:
        'بلشصر در برابر تخت زرین خود آخرین ضربات لرزاننده را فرود می‌آورد—پس از هر ضربه حمله کنید!',
      belshazzarFalls: 'بلشصر، نایب‌السلطنه بابل، از پا درآمد.',
    },
    endingCaptions: [
      [
        0.5,
        'بلشصر سقوط کرد. با دمیدن سپیده، بابل بی‌آتش و غارت دروازه‌هایش را می‌گشاید و مردم با شاخه‌های سبز به استقبال کوروش می‌آیند.',
        6800,
      ],
      [
        7.8,
        'بر ایوان آفتاب‌گیر کاخ، کوروش بزرگ منشور گِلی خود را برمی‌افرازد؛ فرمانی به خط میخی اکدی تا همه مردمان بابل پیام صلح او را بخوانند.',
        7000,
      ],
      [
        15.2,
        '«منم کوروش، شاه جهان… نگذاشتم کسی به سرزمین سومر و اکد هراس افکند. به آرامش بابل و همه نیایشگاه‌های آن اندیشیدم.»',
        6600,
      ],
      [
        22.2,
        'سربازان جاویدان هخامنشی زنجیرهای آهنین اسیران یهودی را می‌شکنند. پس از پنجاه سال تبعید، غل و زنجیرها در نور صبحگاه فرو می‌ریزد.',
        6800,
      ],
      [
        29.5,
        'بنا بر روایت کتاب عزرا، کوروش ظروف زرین و مقدس معبد را بازمی‌گرداند و فرمان می‌دهد یهودیان آزادانه به اورشلیم بازگشته و نیایشگاه خود را بازسازند.',
        7200,
      ],
      [
        37.2,
        'در میان درخشش لاجوردی دروازه ایشتار و پرچم‌های سرخ و طلایی هخامنشی، آزادشدگان در باران گلبرگ به سوی خانه گام برمی‌دارند.',
        6800,
      ],
      [
        44.5,
        'فاتح بابل به رهایی‌بخش آن بدل شد؛ پادشاهی که ایرانیان، بابلیان، یونانیان و یهودیان به نیکی از او یاد کرده‌اند.',
        6400,
      ],
      [
        51.5,
        'خورشید بر فراز دروازه ایشتار طلوع می‌کند و شاهنشاهی هخامنشی در سه قاره شکوفا می‌شود.',
        5800,
      ],
    ],
    mapMilestones: [
      [0, 'انشان · ۵۵۹ پ.م', 'کوروش فرمانروایی پارس را به ارث می‌برد', 52, 30, 2.8],
      [2.2, 'ماد · ۵۵۰ پ.م', 'هگمتانه گشوده می‌شود و ماد و پارس یکی می‌شوند', 48.5, 34.8, 4.8],
      [4.5, 'لیدیه · ۵۴۶ پ.م', 'سارد سقوط می‌کند و مرزها به دریای اژه می‌رسد', 28, 38.5, 5.2],
      [6.8, 'شرق ایران · ۵۴۰–۵۴۵ پ.م', 'پارت، بلخ و سغد به شاهنشاهی می‌پیوندند', 64, 36, 8.2],
      [9.2, 'بابل · ۵۳۹ پ.م', 'ورود صلح‌آمیز کوروش و صدور منشور آزادی', 44.4, 32.5, 6.0],
      [11.4, 'بازگشت به اورشلیم · ۵۳۸ پ.م', 'آزادی اسیران یهودی و بازسازی معبد', 35.2, 31.8, 3.6],
      [13.4, 'مصر · ۵۲۵ پ.م', 'کمبوجیه کرانه‌های نیل را به قلمرو می‌افزاید', 31, 28.5, 5.5],
      [15.4, 'تخت جمشید · ۵۱۸ پ.م', 'داریوش بزرگ پایتخت باشکوه پارسه را بنا می‌کند', 52.9, 29.2, 2.6],
      [17.2, 'از سند تا تراکیه · ۵۱۵ پ.م', 'گستره شاهنشاهی از اژه تا رود سند', 68, 28, 5.2],
      [17.2, '', '', 25.5, 41.2, 3.8],
    ],
    mapFinal: [
      'شاهنشاهی هخامنشی',
      'از دریای اژه تا رود سند — بنیان‌گذاری‌شده توسط کوروش بزرگ',
    ],
  },
};
