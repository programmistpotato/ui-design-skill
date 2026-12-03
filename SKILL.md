---
name: apple-design
description: >-
  Creates, redesigns, and audits UI/UX 1:1 like native Apple apps and Apple.com
  across iOS, iPadOS, macOS, watchOS, tvOS, visionOS, and Web. Enforces Apple
  Human Interface Guidelines (HIG 2025–2026), Liquid Glass, Smart Diffusion,
  Concentricity, SF Pro typography, semantic colors, Bento grids, Inset Grouped
  Lists, macOS Split View, spring physics, and accessibility. Use when the user
  asks to design or build an interface "like Apple", "в стиле Apple", "1 в 1
  как iOS/macOS", apply HIG/Liquid Glass, or audit UI against Apple standards.
---

# Apple Design Skill (`apple-design`)

Создавай интерфейсы **1 в 1 как нативные приложения Apple и сайт Apple.com** — от правильного расположения зон и концентрических радиусов до семантических цветов, типографики `SF Pro`, `Liquid Glass` (HIG 2025–2026) и пружинной физики.

## Суть подхода Apple в одном абзаце

В дизайне Apple **контент всегда на первом месте (`Content-First`)**, а элементы управления (`Bars`, `Toolbars`, `Tab Bars`) образуют отдельный парящий слой из полупрозрачного материала (`Liquid Glass`) с умным рассеиванием фона (`Smart Diffusion`). Все размеры подчинены сетке `4pt / 8pt`, вложенные элементы повторяют скругления друг друга по закону концентричности (`Concentricity`: $R_{\text{inner}} = R_{\text{outer}} - \text{padding}$), цвет используется экономно (один акцентный цвет + семантическая палитра для Светлой и Тёмной тем), а анимации работают на живых пружинах (`Spring Physics`), которые сохраняют импульс при прерывании.

---

## Быстрый выбор архетипа (1:1 под задачу)

Перед тем как рисовать или верстать экран, выбери ближайший эталон Apple из таблицы — его структура и расположение элементов уже доказали интуитивность:

| Задача пользователя | Эталон Apple 1:1 | Ключевая структура расположения |
| :--- | :--- | :--- |
| Профиль, настройки, анкеты, конфиги | **Settings** | `Large Title` + `Inset Grouped List` + иконки `29×29pt` в скруглённых квадратах |
| Заметки, база знаний, документы, CRM | **Notes / Mail / Finder** | 2- или 3-колоночный `Split View`: `Sidebar (200–260pt)` → Список → Канвас + `Inspector` |
| Медиа, музыка, каталог, маркетплейс | **App Store / Music / Photos** | Редакционные карточки `Today`, карусели, `Mini-Player` над парящим `Tab Bar` |
| Дашборд, аналитика, трекер, погода | **Health / Fitness / Weather** | Модульные карточки `Bento`, `tabular-nums`, кольца/графики, живой фон |
| Карты, доставка, локации, такси | **Maps** | Полноэкранный канвас + парящие пилюли управления + многоуровневый `Sheet` снизу |
| Чат, мессенджер, поддержка, ИИ-ассистент | **Messages** | Закреплённые круги сверху, пузыри сообщений (`#007AFF` / `#E9E9EB`), поле ввода с `+` |
| Финансы, карты, билеты, кошелёк | **Wallet** | Стопка карт с пространственной глубиной (`Stacked Cards`) + `Sheet` транзакций |
| Продуктовый лендинг, витрина, промо | **Apple.com Web** | Липкий навбар `44px` + `52px`, гигантский заголовок `-0.025em`, `Bento Grid` (`#F5F5F7`) |

---

## Пошаговый алгоритм создания дизайна 1 в 1

Выполняй эти 6 шагов строго по порядку — ничего не угадано, каждая деталь зафиксирована в базе знаний:

1. **Выбери платформу и архетип экрана.**
   Открой [Платформы экосистемы Apple](./references/06-platforms-ecosystem.md) и найди готовый ASCII-макет нужного приложения в [Каталоге 24 дизайнов Apple](./references/07-apple-apps-catalog.md).
2. **Построй скелет и правильное расположение (`Safe Area` + зоны).**
   Раздели экран на слой контента и парящий слой навигации. Сверь высоты баров, отступы `Safe Area`, правила `Large Title → Inline Title` и модальных окон (`Sheet`, `Popover`, `Alert`) по [Схеме расположения и навигации](./references/03-layout-and-navigation.md).
3. **Подключи точные токены (цвет, шрифт, радиусы, материалы).**
   Не подбирай цвета и отступы «на глаз». Используй готовые токены из [apple-tokens.css](./resources/apple-tokens.css), [apple-tokens.json](./resources/apple-tokens.json) или [swiftui-starter.swift](./resources/swiftui-starter.swift), а формулы — из [Фундаментальных токенов](./references/02-foundations-tokens.md).
4. **Собери компоненты с точной анатомией.**
   Проверь отступы разделителей в списках (`60pt` слева — под текстом, а не под иконкой), размеры переключателей (`51×31pt`), стили кнопок (`Plain / Gray / Tinted / Filled / Glass`) и рендер-режимы `SF Symbols` в [Каталоге компонентов 1:1](./references/04-components-1to1.md).
5. **Добавь пружинную физику, состояния и доступность.**
   Замени линейные анимации на `.smooth`, `.snappy` или `.bouncy`, добавь фокусные/активные состояния, `tabular-nums` для счётчиков и поддержку `prefers-reduced-motion` + `prefers-reduced-transparency` по [Физике, хаптике и доступности](./references/05-motion-haptics-sound.md).
6. **Проведи жёсткий аудит качества.**
   Пройдись по 25 пунктам в [Чеклисте аудита 1:1](./references/08-audit-checklist.md) и для веб/CSS/Swift-проектов запусти авто-проверку:
   ```bash
   python3 scripts/audit_apple_design.py <путь_к_файлу_или_папке>
   ```

---

## Шпаргалка «12 священных цифр Apple»

| Параметр | Точное значение | Где применяется |
| :--- | :--- | :--- |
| Минимальная зона нажатия (`Hit Target`) | **`44 × 44 pt`** (`60 × 60 pt` visionOS) | Все кнопки, иконки, строки на iOS / iPadOS / watchOS |
| Боковые поля экрана на iPhone | **`16 pt`** (или `20 pt` на широких iPhone) | Отступы карточек `Inset Grouped` и контента от краёв |
| Основной текст (`Body`) | **`17 pt`** iOS/visionOS · **`13 pt`** macOS | Базовый размер читаемого текста |
| Крупный заголовок (`Large Title`) | **`34 pt Bold`** → коллапс в **`17 pt Semibold`** | Верх экрана при скролле переходит в центр `Navigation Bar` |
| Формула концентричности | **`R_inner = max(0, R_outer - padding)`** | Вложенные кнопки, бейджи, карточки внутри карточек |
| Сглаживание углов (`Squircle`) | **Continuous curve (`60%` в Figma)** | Все карточки, иконки, модалки, кнопки (без резкого шва) |
| Бейдж иконки в `Settings` | **`29 × 29 pt`**, радиус `6.5–7 pt` | Левая колонка каждой строки настроек |
| Смещение разделителя в списке | **`0.5 pt`** линия с отступом **`60 pt` слева** | Начинается ровно под текстом, оставляя иконку чистой |
| Переключатель (`iOS Switch`) | **`51 × 31 pt`**, бегунок `27 × 27 pt` | Включён: `#34C759` (Light) / `#30D158` (Dark) |
| Захват модального окна (`Grabber`) | **`36 × 5 pt`**, отступ сверху `5–8 pt` | Верхний центр выдвижных `Sheet` |
| Боковая панель (`macOS Sidebar`) | **`200–260 pt`** ширина по умолчанию | Слева в `Finder`, `Notes`, `Mail` под «светофором» (`12pt`) |
| Охранная зона ТВ (`tvOS Overscan`) | **`90 pt`** по бокам · **`60 pt`** сверху/снизу | Всё кликабельное внутри зоны `1920 × 1080` |

---

## Топ-10 табу («Чего Apple НИКОГДА не делает»)

1. **Никакого `Liquid Glass` на контенте.** Стекло — только для парящих баров, пилюль навигации и контролов поверх канваса. Карточки, строки таблиц и статьи — непрозрачные или тонированные поверхности.
2. **Никакого «стекла поверх стекла».** Поповеры, меню и кнопки поверх уже стеклянного контейнера используют сплошные, тонированные или контрастные подложки.
3. **Никакого чистого `#000000` текста на белом фоне в вебе.** На светлой стороне `Apple.com` основной текст — `#1D1D1F`, а в нативных тёмных темах Elevation строится **осветлением поверхности** (`#000000` → `#1C1C1E` → `#2C2C2E`), а не чёрными тенями.
4. **Не больше 5 вкладок в `Tab Bar` на iPhone.** Оптимально 3–4 вкладки + отдельная парящая кнопка поиска (`Search Role`).
5. **Никаких случайных радиусов у вложенных блоков.** Если внешняя карточка `24px`, а отступ `12px`, внутренняя обязана быть `12px`, иначе интерфейс выглядит «дёшево».
6. **Никаких линейных анимаций (`linear`) для UI.** Только пружины (`.smooth`, `.snappy`, `.bouncy`) с сохранением скорости при прерывании.
7. **Никаких тяжёлых, грязных или неоновых теней.** В светлой теме — мягкие многослойные тени с прозрачностью `0.04–0.12`; в тёмной теме — светлее слой + тонкий `1px`/`0.5px` бордер `rgba(255,255,255,0.08)`.
8. **Не перекрашивай фон `Navigation Bar` и `Tab Bar` яркими плашками.** Оставь им прозрачность/стекло, чтобы контент мягко просвечивал при скролле.
9. **Не делай текст меньше `11 pt` на iOS** и не отключай `Dynamic Type` / масштабирование.
10. **Не игнорируй `Safe Area` и не ставь кликабельные элементы ближе `44×44 pt`.**

---

## Навигация по базе знаний скилла

Читай нужный файл по запросу, чтобы не перегружать контекст:

| Файл | Когда открывать |
| :--- | :--- |
| [01-principles-and-evolution.md](./references/01-principles-and-evolution.md) | Нужно понять философию Apple (1984–2026), классические принципы + `Liquid Glass` (WWDC 2025/2026) и отличить настоящий стиль от подделки |
| [02-foundations-tokens.md](./references/02-foundations-tokens.md) | Нужны точные hex/RGB цвета для Light/Dark, шкалы `SF Pro` для всех ОС, формулы `Concentricity` и спецификации материалов |
| [03-layout-and-navigation.md](./references/03-layout-and-navigation.md) | Нужно правильно расположить `Navigation Bar`, парящий `Tab Bar`, `Split View`, `Inspector`, `Sheet`, `Popover` и `Alert` |
| [04-components-1to1.md](./references/04-components-1to1.md) | Нужно сверстать 1:1 `Settings`-списки, кнопки, тумблеры, сегмент-контролы, поля поиска, `Bento`-карточки и `SF Symbols` |
| [05-motion-haptics-sound.md](./references/05-motion-haptics-sound.md) | Нужны точные пружины (`.smooth`, `.snappy`, `.bouncy`), кривые Безье для CSS, переходы, хаптика и доступность |
| [06-platforms-ecosystem.md](./references/06-platforms-ecosystem.md) | Делаешь интерфейс под конкретную ОС: `iOS`, `iPadOS`, `macOS`, `watchOS`, `tvOS`, `visionOS` или `Apple.com Web` |
| [07-apple-apps-catalog.md](./references/07-apple-apps-catalog.md) | Нужно скопировать структуру 1:1 любого конкретного приложения Apple (24 приложения и системные поверхности) |
| [08-audit-checklist.md](./references/08-audit-checklist.md) | Нужна финальная приёмка макета или кода по 25 критериям и таблица быстрых исправлений |
| [apple-tokens.css](./resources/apple-tokens.css) / [.json](./resources/apple-tokens.json) | Готовые CSS-переменные (Light/Dark + `Liquid Glass` + утилиты) и JSON-токены для Tailwind/Figma/React |
| [swiftui-starter.swift](./resources/swiftui-starter.swift) | Эталонный стартовый код на `SwiftUI` (iOS/macOS 26+ с поддержкой `glassEffect`, пружин и хаптики) |
| [ios-app-blueprint.html](./examples/ios-app-blueprint.html) | Живой интерактивный эталон 1:1 iPhone (Settings + Bento + Music + Sheet + Light/Dark) |
| [macos-app-blueprint.html](./examples/macos-app-blueprint.html) | Живой эталон 1:1 macOS 3-колоночного окна (Traffic Lights, Sidebar, Unified Toolbar, Inspector) |
| [apple-web-bento.html](./examples/apple-web-bento.html) | Живой эталон 1:1 лендинга Apple.com с Bento-сеткой и липким стеклянным навбаром |
| [audit_apple_design.py](./scripts/audit_apple_design.py) | Python-скрипт автоматического аудита HTML/CSS/JS/Swift на соответствие стандартам Apple |
