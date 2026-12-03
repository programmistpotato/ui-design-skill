# Apple Design Skill (`apple-design`)

Полный, интуитивно понятный и актуальный скилл для ИИ-агентов (Antigravity, Claude Code, Cursor и др.), который учит проектировать, верстать и проверять интерфейсы **1 в 1 как нативные приложения Apple и сайт Apple.com** — с учётом классических принципов HIG и новейшей архитектуры **`Liquid Glass` (WWDC 2025–2026)**.

---

## Что внутри

* **Все принципы Apple HIG (1984–2026):** `Clarity`, `Deference`, `Depth` + `Hierarchy`, `Harmony`, `Consistency` + правила `Liquid Glass`, `Smart Diffusion` и `Black Glass` (WWDC 2026).
* **Точные токены 1:1:** все 12 системных цветов и 6 серых оттенков для Light/Dark, семантические поверхности, шкала `SF Pro` для всех ОС, формула концентричности $R_{\text{inner}} = R_{\text{outer}} - \text{padding}$ и `Apple.com` палитра.
* **Все 7 платформ экосистемы:** `iOS`, `iPadOS`, `macOS`, `watchOS`, `tvOS`, `visionOS` и `Apple.com Web`.
* **Полный каталог 24 дизайнов Apple 1:1:** `Settings`, `Finder`, `Files`, `Notes`, `Mail`, `Reminders`, `Calendar`, `Freeform`, `Journal`, `App Store`, `Music`, `Photos`, `Podcasts`, `TV/Books`, `Weather`, `Maps`, `Safari`, `Clock/Calculator`, `Voice Memos`, `Health`, `Fitness`, `Wallet`, `Messages/FaceTime`, `iWork/Pro Apps`, `Dynamic Island`, `Control Center`, `Widgets`, `Spotlight`.
* **Готовые ассеты для копирования:** CSS-переменные (`resources/apple-tokens.css`), JSON-токены (`resources/apple-tokens.json`) и `SwiftUI` стартер (`resources/swiftui-starter.swift`).
* **3 живых интерактивных 1:1 эталона в браузере:** iOS с коллапсом `Large Title`, парящим `Liquid Glass Tab Bar` и `Modal Sheet`; macOS 3-колоночный `Split View` со «светофором»; и лендинг `Apple.com Bento`.
* **Автоматический Python-аудитор (`scripts/audit_apple_design.py`):** проверяет HTML/CSS/JS/Swift на соответствие стандартам Apple за секунду.

---

## Быстрый старт (Установка за 10 секунд)

Корень репозитория содержит `SKILL.md` напрямую, поэтому скилл устанавливается одним `git clone` без лишней вложенности:

### Для Antigravity (в проект или глобально)
```bash
# В текущий проект:
git clone https://github.com/educationhome/Apple-Design-Skill.git .agents/skills/apple-design

# Или глобально для всех проектов на машине:
git clone https://github.com/educationhome/Apple-Design-Skill.git ~/.gemini/config/skills/apple-design
```

### Для Claude Code / Cursor
```bash
# Claude Code (проект):
git clone https://github.com/educationhome/Apple-Design-Skill.git .claude/skills/apple-design

# Cursor (проект):
git clone https://github.com/educationhome/Apple-Design-Skill.git .cursor/skills/apple-design
```

---

## Структура репозитория

```text
Apple-Design-Skill/
├── SKILL.md                             # Главная точка входа скилла (алгоритм + шпаргалка)
├── README.md                            # Документация и быстрая установка
├── references/
│   ├── 01-principles-and-evolution.md   # Философия Apple (1984–2026) и правила Liquid Glass
│   ├── 02-foundations-tokens.md         # Цвета (Light/Dark), SF Pro, сетка, концентричность
│   ├── 03-layout-and-navigation.md      # Safe Area, Navigation Bar, Tab Bar, Split View, Sheets
│   ├── 04-components-1to1.md            # Settings-строки, кнопки, тумблеры, Bento, SF Symbols
│   ├── 05-motion-haptics-sound.md       # Пружинная физика, переходы, Taptic Engine, A11y
│   ├── 06-platforms-ecosystem.md        # iOS, iPadOS, macOS, watchOS, tvOS, visionOS, Web
│   ├── 07-apple-apps-catalog.md         # Разбор 24 приложений и системных поверхностей 1:1
│   └── 08-audit-checklist.md            # Чеклист приёмки из 25 пунктов + быстрые фиксы
├── resources/
│   ├── apple-tokens.css                 # Готовые CSS-токены + Liquid Glass + Dark Mode
│   ├── apple-tokens.json                # JSON-токены для Tailwind / Figma / React Native
│   └── swiftui-starter.swift            # Современный эталон SwiftUI (iOS/macOS 26+)
├── examples/
│   ├── ios-app-blueprint.html           # Живой iOS 1:1 прототип (Settings + Bento + Music + Sheet)
│   ├── macos-app-blueprint.html         # Живое 3-колоночное окно macOS со «светофором»
│   └── apple-web-bento.html             # Живой лендинг в стиле Apple.com с Bento-сеткой
└── scripts/
    └── audit_apple_design.py            # Авто-аудитор кода по правилам Apple HIG
```

---

## Как пользоваться с ИИ-агентом (примеры запросов)

* *«Используй скилл `apple-design` и сверстай экран настроек профиля 1 в 1 как `Settings` на iOS с тёмной темой и `Inset Grouped` списками».*
* *«Спроектируй веб-приложение в стиле `macOS Notes / Finder` по гайдам `apple-design`: полупрозрачный сайдбар, `Unified Toolbar`, `13pt` типографика и инспектор справа».*
* *«Сделай продуктовый лендинг с `Bento`-сеткой и липкой стеклянной шапкой 1 в 1 как на `Apple.com`».*
* *«Проверь мои CSS/HTML файлы через `scripts/audit_apple_design.py` и чеклист `08-audit-checklist.md`, исправь всё, что выбивается из стиля Apple».*

---

## Проверка живых 1:1 примеров и запуск аудита

Открой любой HTML-эталон прямо в браузере (работают полностью оффлайн без сторонних CDN):

```bash
open examples/ios-app-blueprint.html
open examples/macos-app-blueprint.html
open examples/apple-web-bento.html
```

Запусти автоматический аудит на своём проекте или на встроенных примерах:

```bash
python3 scripts/audit_apple_design.py examples/ resources/apple-tokens.css
```
