<div align="center">

# THE ACHAEMENID EMPIRE
### *Chronicles of Persia · 539–522 BC*
#### شاهنشاهی هخامنشی · حماسه پارس باستان

[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-0b1b40?style=flat-square&logo=threedotjs&logoColor=e8c76a)](https://threejs.org/)
[![React](https://img.shields.io/badge/React-19-0b1b40?style=flat-square&logo=react&logoColor=e8c76a)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0b1b40?style=flat-square&logo=typescript&logoColor=e8c76a)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-0b1b40?style=flat-square&logo=tailwindcss&logoColor=e8c76a)](https://tailwindcss.com/)
[![Bilingual](https://img.shields.io/badge/Languages-English%20%7C%20%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-7c1215?style=flat-square)](#نسخه-فارسی)

*A browser-based 3D historical action-stealth chronicle set in Ancient Persia, rendered in real-time WebGL with procedural PBR architecture, sculpted glazed-brick bas-reliefs, dynamic torchlight stealth, and synthesized ancient soundscapes.*

[English Overview](#chapters) · [Controls](#controls) · [Tech & Architecture](#technical-highlights) · [Run Locally](#getting-started) · [توضیحات فارسی](#نسخه-فارسی)

</div>

---

## Chapters

### Chapter I · 539 BC — Cyrus the Great: *The Gates of Babylon*
Experience the historic autumn night when **Cyrus the Great** diverted the Euphrates River to march beneath the walls of Babylon:
- **Act I — The Dry Euphrates Riverbed**: Ride mounted into the drained riverbed past reeds, remnant pools, mudbrick embankments, and the monumental glazed-brick bridge toward the open bronze Water-Gate.
- **Act II — The Processional Way & Ishtar Gate**: Fight alongside Persian Immortals down the iconic cobalt-lapis Processional Way lined with **3D sculpted, beveled glazed-ceramic bas-reliefs** of the **Lion of Ishtar** and **Mushhushshu Dragon**, flanked by twin Lamassu guardians beneath the towering Ishtar Gate and Etemenanki Ziggurat.
- **Act III — Palace of Nebuchadnezzar & Belshazzar**: Engage Regent Belshazzar in a multi-phase throne-room boss duel featuring guard breaks, telegraphed cleaves, whirlwinds, and shockwaves.
- **Liberation Finale**: Witness dawn breaking over Babylon, the unchaining of the Judean exiles with their sacred vessels, a rotating 3D **Cyrus Cylinder** showcase, and an animated **Achaemenid Empire Expansion Map**.

---

### Chapter II · 522 BC — Darius the Great: *Fortress of Sikayauvatiš*
*Unlocked automatically upon conquering Babylon in Chapter I (saved via `localStorage`).*

Ascend into the moonlit Zagros mountains of Media with **Darius** and his **six noble Persian companions** (*Otanes, Gobryas, Hydarnes, Intaphrenes, Megabyzus, and Ardumanish*) to overthrow the usurper **Gaumata the Magus**:
- **Dynamic Torchlight & Shadow Stealth**: Approach wall sconces and braziers (`E`) to extinguish flames in real time—physically darkening nearby halls and reducing enemy detection ranges. Extinguished torches, remaining arrows, spears, and surviving companions persist across checkpoint retries for heightened tactical tension.
- **Expanded Combat Arsenal**: Combine close-quarters akinakes sword strikes, stamina-based **shield blocking** (`Hold RMB`), **Persian composite bow** archery (`Q`), and recoverable **thrown spears** (`F`).
- **Achaemenid Mountain Architecture**: Infiltrate the mountain approach, outer gatehouse, and the torchlit **Hypostyle Hall of the Twin Bulls** crowned with double-bull Persian column capitals.
- **Boss Duel — Gaumata the Magus**: Face the usurper across three escalating phases featuring smoke-veil ambushes, curved blade strikes, fireballs, triple flame volleys, and Magian flame rings.
- **Behistun Finale**: Commemorate the restoration of the Achaemenid throne with the **Behistun Inscription** showcase.

---

## Controls

### Chapter I — *Cyrus the Great*
| Action | Input |
| :--- | :--- |
| Move | `W` `A` `S` `D` |
| Look / Aim | Mouse (click viewport to lock) or `Arrow Keys` |
| Sprint | `Shift` |
| Stealth / Crouch | `C` |
| Sword Strike | `Left Click` or `Space` |
| Throw Spear | `Right Click` or `Q` |
| Mute / Unmute Audio | `M` |
| Retry (when fallen) | `R` |
| Pause / Menu | `Esc` |

### Chapter II — *Darius the Great*
| Action | Input |
| :--- | :--- |
| Move | `W` `A` `S` `D` |
| Look / Aim | Mouse (click viewport to lock) or `Arrow Keys` |
| Sprint | `Shift` |
| Stealth / Crouch | `C` |
| Sword Strike | `Left Click` or `Space` |
| Raise Shield (Block) | `Hold Right Click` |
| Fire Persian Bow | `Q` |
| Throw Spear | `F` |
| Extinguish Nearby Torch | `E` |
| Mute / Unmute Audio | `M` |
| Pause / Menu | `Esc` |

> **Mobile & Tablet Support**: Touch devices automatically display an on-screen virtual joystick, swipe-to-look controls, and context-sensitive combat/stealth action buttons.

---

## Technical Highlights

- **Real-Time 3D WebGL Engine (`Three.js`)**: Two isolated, lifecycle-safe 3D game engines (`BabylonGameEngine` and `SikayauvatisGameEngine`) with ACES Filmic tone mapping, procedural `RoomEnvironment` PBR reflections, horizon-matched atmospheric fog, and automatic software-WebGL detection & frame pacing.
- **Procedural 3D Models & `InstancedMesh` Optimization**: Articulated characters (Immortals, Babylonian guards, Persian nobles, cavalry mount, Cyrus, Belshazzar, Gaumata), monumental Lamassu statues, double-bull Persepolis capitals, and **32 beveled 3D bas-relief Lions & Mushhushshu Dragons** rendered in just 7 `InstancedMesh` draw calls.
- **Procedural Canvas PBR Textures**: Kiln-glazed lapis bricks, rosette friezes, baked mudbrick, carved limestone, cuneiform clay bump maps, and dynamic Faravahar gold emblem processing generated on the fly with `CanvasTexture` + anisotropic filtering.
- **Synthesized Ancient Soundscape (`Web Audio API`)**: Zero-dependency procedural audio engine generating nocturnal desert winds, crackling torches, daf/frame-drum war percussion, blade clashes, bow releases, spear impacts, and liberation fanfare.
- **Complete Bilingual Localization (`EN` / `فارسی`)**: Instant live switching between English (Cinzel & Cormorant typography) and Persian (Vazirmatn typography with full RTL support) across menus, HUD, historical subtitles, and victory chronicles.

---

## Project Structure

```text
├── public/assets/aistudio/      # Static emblem & historical artwork assets
├── src/
│   ├── components/
│   │   └── EmpireMapCanvas.tsx  # Animated Achaemenid Empire expansion map (Ch. I finale)
│   ├── game/
│   │   ├── audio.ts             # Procedural Web Audio API sound & music synthesizer
│   │   ├── babylonReliefs.ts    # 3D extruded beveled Lion & Mushhushshu InstancedMesh reliefs
│   │   ├── engine.ts            # Chapter I 3D gameplay loop, combat, stealth & cutscenes
│   │   ├── i18n.ts              # Chapter I English & Persian localization
│   │   ├── level.ts             # Chapter I Babylon world builder (Euphrates, Ishtar Gate, Palace)
│   │   ├── models.ts            # Chapter I procedural 3D characters, Lamassu, Cyrus Cylinder
│   │   ├── textures.ts          # Chapter I procedural PBR canvas textures & bump maps
│   │   ├── sikayauvatisEngine.ts    # Chapter II 3D engine (shadow stealth, torch dousing, bow/shield)
│   │   ├── sikayauvatisI18n.ts      # Empire Hub & Chapter II English/Persian localization
│   │   ├── sikayauvatisLevel.ts     # Chapter II Zagros fortress & Hypostyle Hall builder
│   │   ├── sikayauvatisModels.ts    # Chapter II characters, twin-bull capitals & Gaumata boss
│   │   ├── sikayauvatisTextures.ts  # Chapter II stone, relief & nocturnal PBR textures
│   │   └── types.ts             # Shared TypeScript interfaces & HUD state contracts
│   ├── App.tsx                  # Empire Hub menu, HUD overlays, touch controls & modals
│   ├── index.css                # Tailwind CSS v4 & typography setup
│   └── main.tsx                 # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (or **Bun**)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm run dev
```

### Build & Typecheck

```bash
# TypeScript type-check
npm run lint

# Production build
npm run build

# Preview production build
npm run preview
```

---

## Historical Inspiration

- **The Cyrus Cylinder** (*539 BC*, British Museum) — primary inspiration for Chapter I's liberation narrative and finale showcase.
- **The Ishtar Gate & Processional Way of Babylon** — inspiration for the cobalt glazed-brick walls, daisy rosette friezes, and sculpted Lion & Mushhushshu reliefs.
- **The Behistun Inscription** (*522–520 BC*, Kermanshah, Iran) & **Herodotus' *Histories* (Book III)** — inspiration for Chapter II's assault on Sikayauvatiš by Darius and the six Persian nobles.

---

<div id="نسخه-فارسی" dir="rtl">

## شاهنشاهی هخامنشی · حماسه پارس باستان (۵۳۹ تا ۵۲۲ پیش از میلاد)

یک بازی سه‌بعدی تاریخی در سبک **اکشن و مخفی‌کاری** تحت وب (ساخته‌شده با **Three.js**، **React** و **TypeScript**) که دو رویداد سرنوشت‌ساز تاریخ ایران باستان را با نورپردازی پویا، معماری سه‌بعدی، موسیقی و صداگذاری سنتزشده (Web Audio API) و پشتیبانی کامل از **زبان فارسی و انگلیسی** بازآفرینی می‌کند.

### فصل‌های بازی

1. **فصل اول (۵۳۹ پیش از میلاد) — کوروش بزرگ: دروازه‌های بابل**
   - پیشروی سواره‌نظام در بستر خشک‌شده رود فرات و عبور از دروازه آبی بابل.
   - نبرد در کنار گارد جاویدان در **راه تشریفات بابل** با دیوارهای آجر لعاب‌دار لاجوردی و نقش‌برجسته‌های سه‌بعدی **شیر بابل** و **موشحوشو**، مجسمه‌های لاماسو و **دروازه ایشتار**.
   - نبرد چندمرحله‌ای با **بلشصر** در تالار تختگاه کاخ نبوکدنصر.
   - سکانس پایانی طلوع آزادی بابل، رهایی تبعیدیان، نمایش سه‌بعدی **منشور کوروش** و نقشۀ پویا از گسترش قلمرو هخامنشی.

2. **فصل دوم (۵۲۲ پیش از میلاد) — داریوش بزرگ: نفوذ به دژ سیکَیَووَتیش** *(پس از فتح بابل باز می‌شود)*
   - نفوذ شبانه به دژ کوهستانی ماد همراه با شش نجیب‌زادۀ پارسی (**هوتن، گئوبرووه، ویدرنه، ویندفرنه، بغابوخش و اردومنش**).
   - مکانیک **خاموش کردن مشعل‌ها (`E`)** با کاهش واقعی نور محیط و حفظ وضعیت مشعل‌ها و مهمات هنگام بازگشت به چک‌پوینت.
   - مبارزه با شمشیر اکیناکس، **دفاع با سپر (نگه‌داشتن کلیک راست)**، **تیراندازی با کمان پارسی (`Q`)** و پرتاب نیزه (`F`).
   - نبرد نهایی چندمرحله‌ای با **گئومات مغ** (مه دود، حملات آتشین و شمشیر خمیده) و نمایش **کتیبۀ بیستون** در پایان.

### اجرای محلی پروژه

<div dir="ltr">

```bash
npm install
npm run dev
```

</div>

سپس بازی روی نشانی `http://localhost:3000` در مرورگر اجرا می‌شود.

</div>
