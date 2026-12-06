import type { Language } from './types';

export interface EmpireMenuStrings {
  empireTitle: string;
  empireSub: string;
  empireEraTag: string;
  chapter1Tag: string;
  chapter1Title: string;
  chapter1Sub: string;
  chapter1Cta: string;
  chapter1Done: string;
  chapter2Tag: string;
  chapter2Title: string;
  chapter2Sub: string;
  chapter2Cta: string;
  chapter2Done: string;
  chapter2Locked: string;
  chapter2LockedHint: string;
  chapter3Tag: string;
  chapter3Title: string;
  chapter3Sub: string;
  chapter3Cta: string;
  chapter3Done: string;
  chapter3LockedHint: string;
  chapter4Tag: string;
  chapter4Title: string;
  chapter4Sub: string;
  chapter4Cta: string;
  chapter4Done: string;
  chapter4LockedHint: string;
  scrollChaptersHint: string;
  skipIntro: string;
  gameGuideBtn: string;
}

export interface SikayauvatisStrings {
  titleMain: string;
  titleSub: string;
  controlsHint: string;
  restartFullBtn: string;
  deadTitle: string;
  deadSub: string;
  victoryTitle: string;
  victorySub: string;
  behistunQuote: string;
  victoryBody1: string;
  victoryBody2: string;
  playAgainBtn: string;
  objectives: [string, string, string];
  bossName: string;
  bossPhases: [string, string, string];
  bossSmokeText: string;
  bossTelegraphs: {
    slash: string;
    fireball: string;
    fireVolley: string;
    smokeAmbush: string;
    flameNova: string;
  };
  hud: {
    arrows: string;
    shield: string;
    nobles: string;
    inShadow: string;
    lit: string;
    extinguishPrompt: string;
    blocking: string;
    torchesOut: string;
    locked: string;
    lockBtn: string;
  };
  nobles: [string, string, string, string, string, string];
  callouts: {
    stealthKill: string;
    headshot: string;
    arrowKill: string;
    shieldBlocked: string;
    torchDoused: string;
    nobleFallen: (name: string) => string;
    spearRecovered: string;
    checkpoint: string;
    smokeVanish: string;
    targetLocked: string;
    targetUnlocked: string;
  };
  introCaptions: Array<[number, string, number]>;
  narration: {
    startFortress: string;
    gateArchers: string;
    hypostyleHall: string;
    sanctumApproach: string;
    gaumataIntro: string;
    gaumataPhase2: string;
    gaumataPhase3: string;
    gaumataFalls: string;
  };
  endingCaptions: Array<[number, string, number]>;
}

export const EMPIRE_MENU: Record<Language, EmpireMenuStrings> = {
  en: {
    empireTitle: 'THE ACHAEMENID EMPIRE',
    empireSub: 'Chronicles of Persia · 539–515 BC',
    empireEraTag: 'Imperial Chronicles of Ancient Persia',
    chapter1Tag: 'Chapter I · 539 BC',
    chapter1Title: 'Cyrus the Great',
    chapter1Sub: 'The Gates of Babylon',
    chapter1Cta: 'Enter Chapter I',
    chapter1Done: 'Conquered',
    chapter2Tag: 'Chapter II · 522 BC',
    chapter2Title: 'Darius the Great',
    chapter2Sub: 'Fortress of Sikayauvatiš',
    chapter2Cta: 'Enter Chapter II',
    chapter2Done: 'Restored',
    chapter2Locked: 'Locked',
    chapter2LockedHint: 'Complete Chapter I to unlock',
    chapter3Tag: 'Chapter III · 518 BC',
    chapter3Title: 'The Indus Valley',
    chapter3Sub: 'Gandhara Gorge, Indus Ford & War Elephants',
    chapter3Cta: 'Enter Chapter III',
    chapter3Done: 'Conquered',
    chapter3LockedHint: 'Complete Chapter II to unlock',
    chapter4Tag: 'Chapter IV · 515 BC',
    chapter4Title: 'The Royal Road',
    chapter4Sub: 'Chaparkhaneh Relay · Susa to Sardis',
    chapter4Cta: 'Enter Chapter IV',
    chapter4Done: 'Delivered',
    chapter4LockedHint: 'Complete Chapter III to unlock',
    scrollChaptersHint: 'Scroll horizontally to browse imperial chapters',
    skipIntro: 'Skip Prologue',
    gameGuideBtn: 'Game Guide & Controls',
  },
  fa: {
    empireTitle: 'شاهنشاهی هخامنشی',
    empireSub: 'حماسه پارس باستان · ۵۳۹ تا ۵۱۵ پیش از میلاد',
    empireEraTag: 'روایت‌های تاریخی قلمرو هخامنشی',
    chapter1Tag: 'فصل اول · ۵۳۹ پ.م',
    chapter1Title: 'کوروش بزرگ',
    chapter1Sub: 'دروازه‌های بابل',
    chapter1Cta: 'ورود به فصل اول',
    chapter1Done: 'فتح شده',
    chapter2Tag: 'فصل دوم · ۵۲۲ پ.م',
    chapter2Title: 'داریوش بزرگ',
    chapter2Sub: 'نفوذ به دژ سیکَیَووَتیش',
    chapter2Cta: 'ورود به فصل دوم',
    chapter2Done: 'فتح شده',
    chapter2Locked: 'قفل',
    chapter2LockedHint: 'پس از اتمام فصل اول باز می‌شود',
    chapter3Tag: 'فصل سوم · ۵۱۸ پ.م',
    chapter3Title: 'نبرد درۀ سند',
    chapter3Sub: 'تنگۀ گنداره، گذرگاه سند و فیل‌های جنگی',
    chapter3Cta: 'ورود به فصل سوم',
    chapter3Done: 'فتح شده',
    chapter3LockedHint: 'پس از اتمام فصل دوم باز می‌شود',
    chapter4Tag: 'فصل چهارم · ۵۱۵ پ.م',
    chapter4Title: 'راه شاهی و چاپارخانه',
    chapter4Sub: 'پیک سلطنتی · از شوش تا سارد',
    chapter4Cta: 'ورود به فصل چهارم',
    chapter4Done: 'تحویل شد',
    chapter4LockedHint: 'پس از اتمام فصل سوم باز می‌شود',
    scrollChaptersHint: 'برای مشاهدهٔ فصول بعدی به صورت افقی اسکرول کنید',
    skipIntro: 'رد کردن مقدمه',
    gameGuideBtn: 'راهنمای بازی و کنترل‌ها',
  },
};

export const SIKAYAUVATIS_STRINGS: Record<Language, SikayauvatisStrings> = {
  en: {
    titleMain: 'DARIUS THE GREAT',
    titleSub: 'Fortress of Sikayauvatiš',
    controlsHint:
      'WASD Move · Shift Sprint · C Stealth · Tab/R/MMB Lock-On (Wolf-Circle) · LMB/Space Sword · Hold RMB Shield · Q Bow · F Spear · E Douse Torch · Esc Pause',
    restartFullBtn: 'Restart Chapter from Beginning',
    deadTitle: 'Fallen in the Zagros Night',
    deadSub: 'The usurper still sits upon the throne of Cyrus.',
    victoryTitle: 'THE BEHISTUN INSCRIPTION',
    victorySub: '522 BC · Mount Behistun, Media',
    behistunQuote:
      '“I am Darius, the Great King, King of Kings… By the grace of Ahura Mazda I smote Gaumata the Magus in the fortress Sikayauvatiš in Media, and restored the kingdom that had been taken away from our house.”',
    victoryBody1:
      'Carved high into the limestone cliff of Mount Behistun in Old Persian, Elamite, and Babylonian cuneiform, Darius’s monumental relief became the Rosetta Stone of Mesopotamia and proclaimed the renewal of the Achaemenid Empire.',
    victoryBody2:
      'Alongside his six noble Persian companions—Otanes, Gobryas, Hydarnes, Intaphrenes, Megabyzus, and Ardumanish—Darius ended the usurpation, quelled nineteen rebellions in a single year, built the Royal Road, and raised Persepolis.',
    playAgainBtn: 'Replay Chapter II',
    objectives: [
      'I · Mountain Approach & Outer Gatehouse',
      'II · Hypostyle Hall of the Twin Bulls',
      'III · Sanctum of Gaumata the Magus',
    ],
    bossName: 'GAUMATA THE MAGUS · USURPER OF THE THRONE',
    bossPhases: ['I · Deceiver in the Shadows', 'II · Veil of Smoke & Flame', 'III · Wrath of the False King'],
    bossSmokeText: 'VANISHED IN SMOKE — WATCH YOUR FLANK',
    bossTelegraphs: {
      slash: 'CURVED BLADE STRIKE — RAISE SHIELD',
      fireball: 'FIREBALL INCOMING — BLOCK OR EVADE',
      fireVolley: 'TRIPLE FLAME VOLLEY — RAISE SHIELD',
      smokeAmbush: 'SMOKE AMBUSH — TURN AND GUARD',
      flameNova: 'MAGIAN FLAME RING — STEP BACK',
    },
    hud: {
      arrows: 'ARROWS',
      shield: 'SHIELD',
      nobles: 'SIX LORDS',
      inShadow: 'SHADOW',
      lit: 'LIT',
      extinguishPrompt: '[E] Extinguish Torch',
      blocking: 'GUARDING',
      torchesOut: 'TORCHES DOUSED',
      locked: 'LOCKED',
      lockBtn: 'LOCK',
    },
    nobles: ['Otanes', 'Gobryas', 'Hydarnes', 'Intaphrenes', 'Megabyzus', 'Ardumanish'],
    callouts: {
      stealthKill: 'SILENT TAKEDOWN',
      headshot: 'DEADLY SHOT',
      arrowKill: 'ARCHER ELIMINATED',
      shieldBlocked: 'BLOCKED WITH SHIELD',
      torchDoused: 'TORCH EXTINGUISHED',
      nobleFallen: (name: string) => `${name.toUpperCase()} HAS FALLEN`,
      spearRecovered: 'SPEAR RECOVERED',
      checkpoint: 'CHECKPOINT REACHED',
      smokeVanish: 'GAUMATA VANISHED IN SMOKE',
      targetLocked: 'TARGET LOCKED — CIRCLE WITH A / D',
      targetUnlocked: 'LOCK RELEASED',
    },
    introCaptions: [
      [
        0.5,
        '530 BC. After the liberation of Babylon, Cyrus the Great fell on the eastern frontier and was laid to rest in his limestone tomb at Pasargadae.',
        6400,
      ],
      [
        7.3,
        'Following the mysterious death of his son Cambyses, the realm fell into turmoil. A Magian priest named Gaumata seized the crown by impersonating Prince Bardiya.',
        6800,
      ],
      [
        14.5,
        'Fearing exposure, the usurper sealed himself inside the mountain citadel of Sikayauvatiš in Media—guarded by black-cloaked sentries, spearmen, and wall archers.',
        6800,
      ],
      [
        21.7,
        '522 BC. Darius of the Achaemenid house gathers six loyal Persian lords to infiltrate Sikayauvatiš by night and reclaim the throne of Cyrus.',
        6000,
      ],
    ],
    narration: {
      startFortress:
        'The Zagros pass to Sikayauvatiš. Extinguish torches with [E] or your Persian bow [Q] to vanish into shadow, and hold [RMB] to raise your Achaemenid shield against incoming arrows and spears.',
      gateArchers:
        'Usurper archers hold the outer gatehouse battlements! Raise your shield against their volley or pick them off with your Persian bow [Q].',
      hypostyleHall:
        'The Hypostyle Hall of the Twin Bulls. Douse the braziers to blind the patrolling spearmen and watch the upper galleries for archers.',
      sanctumApproach:
        'Beyond these carved reliefs lies the inner Fire Sanctum where Gaumata hides behind his dark-robed guard.',
      gaumataIntro:
        'Gaumata the Magus rises from the stolen throne! Block his fireballs with your shield [RMB] and stay alert when he vanishes in smoke.',
      gaumataPhase2:
        'Gaumata shatters an incense brazier—smoke engulfs the hall as his usurper guards rush in!',
      gaumataPhase3:
        'Cornered before the altar, Gaumata unleashes blazing flame rings and rapid smoke ambushes!',
      gaumataFalls: 'Gaumata the Magus falls. The deceit is ended.',
    },
    endingCaptions: [
      [
        0.6,
        'With Gaumata overthrown inside Sikayauvatiš, the usurper’s dark banners fall and the authentic crimson Derafsh Shahbaz rises once more.',
        6400,
      ],
      [
        7.6,
        'Dawn breaks across the Zagros peaks of Media. Upon the sheer cliff of Mount Behistun, Darius commands his triumph to be carved in three languages for eternity.',
        7000,
      ],
      [
        15.2,
        '“By the grace of Ahura Mazda I am king. I restored to the people their sanctuaries, their lands, and the order founded by Cyrus.”',
        6800,
      ],
      [
        22.5,
        'Under Darius the Great, the Achaemenid Empire enters its golden age of law, roads, and grandeur.',
        5600,
      ],
    ],
  },
  fa: {
    titleMain: 'داریوش بزرگ',
    titleSub: 'دژ سیکَیَووَتیش',
    controlsHint:
      'WASD حرکت · Shift دویدن · C مخفی‌کاری · Tab/R/کلیک وسط قفل هدف (چرخش گرگی) · کلیک چپ/Space شمشیر · نگه‌داشتن کلیک راست سپر · Q کمان · F نیزه · E مشعل · Esc مکث',
    restartFullBtn: 'آغاز دوباره از ابتدای مرحله',
    deadTitle: 'سقوط در شب زاگرس',
    deadSub: 'غاصب هنوز بر تخت کوروش نشسته است.',
    victoryTitle: 'کتیبه بزرگ بیستون',
    victorySub: '۵۲۲ پیش از میلاد · کوه بیستون، ماد',
    behistunQuote:
      '«منم داریوش، شاه بزرگ، شاه شاهان... به خواست اهورامزدا، گئومات مغ را در دژ سیکَیَووَتیش در ماد از میان برداشتم و پادشاهی را که از خاندان ما ربوده شده بود بازگرداندم.»',
    victoryBody1:
      'سنگ‌نبشته سه‌زبانه بیستون (به خط میخی فارسی باستان، ایلامی و بابلی) بر صخره بلند کوه بیستون حکاکی شد و سندی جاودان از بازگشت اقتدار شاهنشاهی هخامنشی و کلید رمزگشایی خط میخی در جهان شد.',
    victoryBody2:
      'داریوش به همراه شش سردار وفادار پارس — اُتانه، گئوبروو، ویدَرنَه، ویندفرنه، بغه‌بوخش و اردومنش — به غصب تاج‌وتخت پایان داد، شورش‌ها را فرونشاند و شکوه اداری و معماری هخامنشیان را بنیان گذاشت.',
    playAgainBtn: 'تجربه دوباره فصل دوم',
    objectives: [
      '۱ · گذرگاه کوهستانی و دروازه بیرونی دژ',
      '۲ · تالار ستون‌های گاو و حیاط درونی',
      '۳ · تالار آتش و تخت‌گاه گئومات مغ',
    ],
    bossName: 'گئومات مغ · غاصب تاج‌وتخت',
    bossPhases: ['مرحله ۱ · فریبکار در سایه', 'مرحله ۲ · پرده دود و آتش', 'مرحله ۳ · خشم شاه دروغین'],
    bossSmokeText: 'در دود ناپدید شد — مراقب پشت سر باشید',
    bossTelegraphs: {
      slash: 'ضربه تیغ خمیده — سپر بگیرید',
      fireball: 'گلوله آتش در راه است — سپر بگیرید یا جاخالی دهید',
      fireVolley: 'رگبار سه گلوله آتش — سپر بگیرید',
      smokeAmbush: 'کمین از میان دود — برگردید و سپر بگیرید',
      flameNova: 'حلقه آتش مغ — عقب بروید',
    },
    hud: {
      arrows: 'تیر کمان',
      shield: 'سپر',
      nobles: 'شش سردار',
      inShadow: 'در سایه',
      lit: 'روشن',
      extinguishPrompt: '[E] خاموش کردن مشعل',
      blocking: 'سپر بالا',
      torchesOut: 'مشعل خاموش‌شده',
      locked: 'قفل هدف',
      lockBtn: 'قفل',
    },
    nobles: ['اُتانه', 'گئوبروو', 'ویدَرنَه', 'ویندفرنه', 'بغه‌بوخش', 'اردومنش'],
    callouts: {
      stealthKill: 'ضربه خاموش از سایه',
      headshot: 'تیر مرگبار',
      arrowKill: 'کماندار دشمن افتاد',
      shieldBlocked: 'دفع با سپر هخامنشی',
      torchDoused: 'مشعل خاموش شد',
      nobleFallen: (name: string) => `${name} در نبرد افتاد`,
      spearRecovered: 'نیزه برداشته شد',
      checkpoint: 'ایستگاه ذخیره ثبت شد',
      smokeVanish: 'گئومات در دود ناپدید شد',
      targetLocked: 'قفل هدف فعال — با A و D دور هدف بچرخید',
      targetUnlocked: 'قفل هدف آزاد شد',
    },
    introCaptions: [
      [
        0.5,
        '۵۳۰ پیش از میلاد. سال‌ها پس از آزادی بابل، کوروش بزرگ در مرزهای شرقی چشم از جهان فروبست و پیکرش در آرامگاه سنگی پاسارگاد آرام گرفت.',
        6400,
      ],
      [
        7.3,
        'پس از مرگ مرموز پسرش کمبوجیه، شاهنشاهی دچار آشوب شد؛ مُغی به نام گئومات با فریب و به نام بردیا بر تخت نشست و قدرت را غصب کرد.',
        6800,
      ],
      [
        14.5,
        'گئومات از ترس افشا شدن در دژ کوهستانی «سیکَیَووَتیش» در سرزمین ماد سنگر گرفت؛ دژی با نگهبانان سیاه‌پوش، نیزه‌اندازان و کمانداران بر فراز برج‌ها.',
        6800,
      ],
      [
        21.7,
        '۵۲۲ پیش از میلاد. داریوش همراه با شش سردار وفادار پارس در دل شب از صخره‌های زاگرس بالا می‌رود تا دژ را تسخیر کرده و تاج هخامنشی را بازپس گیرد.',
        6000,
      ],
    ],
    narration: {
      startFortress:
        'گذرگاه کوهستانی دژ سیکَیَووَتیش. برای مخفی‌کاری مشعل‌ها را با کلید [E] یا تیر کمان [Q] خاموش کنید، و با نگه‌داشتن کلیک راست سپر هخامنشی خود را در برابر تیرها و نیزه‌ها بالا بیاورید.',
      gateArchers:
        'کمانداران گئومات بر فراز دروازه کمین کرده‌اند! با سپر [کلیک راست] تیرها را دفع کنید یا با کمان پارسی [Q] آن‌ها را از پا درآورید.',
      hypostyleHall:
        'تالار ستون‌های گاو دژ. مشعل‌دان‌ها را خاموش کنید تا دید نیزه‌اندازان کاهش یابد و مراقب کمانداران روی بالکن‌های سنگی باشید.',
      sanctumApproach:
        'پشت این نقش‌برجسته‌های سنگی، تالار آتش و تخت‌گاه گئومات قرار دارد. برای نبرد نهایی آماده شوید.',
      gaumataIntro:
        'گئومات مغ از تخت غصب‌شده برمی‌خیزد! گلوله‌های آتش او را با سپر [کلیک راست] دفع کنید و هنگام ناپدید شدنش در دود، مراقب اطراف باشید.',
      gaumataPhase2:
        'گئومات آتشدان دود را می‌شکند؛ تالار در دود فرو می‌رود و گارد ویژه او به نبرد می‌پیوندد!',
      gaumataPhase3:
        'گئومات در آخرین نبرد خود حلقه‌های آتش و کمین‌های پیاپی از میان دود را رها می‌کند!',
      gaumataFalls: 'گئومات مغ از پا درآمد؛ فریب پایان یافت.',
    },
    endingCaptions: [
      [
        0.6,
        'با سقوط گئومات در دژ سیکَیَووَتیش، پرچم‌های تیره غاصب فرومی‌ریزد و درفش اصیل شهباز هخامنشی بار دیگر برافراشته می‌شود.',
        6400,
      ],
      [
        7.6,
        'سپیده بر قله‌های زاگرس و کوه بیستون می‌دمد. داریوش فرمان می‌دهد روایت پیروزی و بازگشت نظم به شاهنشاهی در سه زبان بر صخره بیستون حک شود.',
        7000,
      ],
      [
        15.2,
        '«به خواست اهورامزدا من شاهم؛ نیایشگاه‌ها، سرزمین‌ها و نظمی را که کوروش بنیاد نهاده بود به مردمان بازگرداندم.»',
        6800,
      ],
      [
        22.5,
        'بدین‌گونه دوران طلایی داریوش بزرگ و شکوفایی شاهنشاهی هخامنشی آغاز می‌شود.',
        5600,
      ],
    ],
  },
};
