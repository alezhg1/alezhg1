# VOID OSINT EXTRACTION ENGINE

<img width="1280" height="713" alt="VOID — интерфейс HTML-отчета" src="https://github.com/user-attachments/assets/5de43077-3f02-46b3-8143-b3d7cab1d1de" />

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.9%2B-3572A5.svg)
![Platforms](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20WSL-lightgrey.svg)

VOID — консольный движок цифровой криминалистики и OSINT-анализа отдельного файла. Он объединяет ExifTool, Exiv2, MediaInfo, Binwalk, `strings` и собственные эвристики, формирует консольную сводку, JSON-отчет и автономное HTML-досье с геолокацией.

> **Правовое примечание.** Используйте инструмент только для анализа файлов, на которые у вас есть право доступа и исследования, с соблюдением применимого законодательства и политик организации. Не запускайте разбор недоверенных файлов на рабочей системе — используйте изолированную ВМ или одноразовый контейнер.

---

## Содержание

- [Русская документация](#русская-документация)
  - [Назначение VOID](#назначение-void)
  - [Возможности](#возможности)
  - [Архитектура и конвейер](#архитектура-и-конвейер)
  - [Структура проекта](#структура-проекта)
  - [Установка](#установка)
  - [Использование](#использование)
  - [Выходные файлы](#выходные-файлы)
  - [Схема отчета JSON](#схема-отчета-json)
  - [Извлекаемые артефакты](#извлекаемые-артефакты)
  - [Детали эвристик](#детали-эвристик)
  - [Ограничения и известные особенности](#ограничения-и-известные-особенности)
  - [Безопасность и OPSEC](#безопасность-и-opsec)
  - [Диагностика](#диагностика)
  - [Лицензия](#лицензия)
- [English Documentation](#english-documentation)

---

## РУССКАЯ ДОКУМЕНТАЦИЯ

### Назначение VOID

VOID анализирует один указанный файл и собирает максимально полный набор метаданных и криминалистических артефактов:

1. Детерминированно фиксирует целостность файла через SHA-256.
2. Определяет MIME-тип и базовые атрибуты файла.
3. Запускает несколько внешних движков для перекрестной проверки метаданных.
4. Применяет эвристики для геолокации, Android-артефактов, macOS-атрибутов, стеганографии и истории редактирования XMP.
5. Сохраняет машиночитаемый JSON и визуальное HTML-досье.

Инструмент ориентирован на Linux и macOS; на Windows рекомендуется использовать WSL2. Большинство функций работает локально, но обратное геокодирование Nominatim и подгрузка Leaflet/OSM-плиток в HTML-отчете требуют сети.

### Возможности

- **Мультидвижковая оркестрация.** ExifTool, Exiv2, MediaInfo, Binwalk, `strings` и `python-magic` запускаются последовательно, а результаты складываются в секцию `engines` единого отчета.
- **Целостность и идентификация файла.** Потоковый SHA-256 (блоками по 4 КиБ), MIME через `libmagic`, человекочитаемый размер, расширение и время сканирования.
- **Критические находки.** Краткая сводка устройства, ПО, даты, GPS-координат и ключевых параметров съемки (`ExposureTime`, `FNumber`, `ISO`, `MaxPicAverageLightLevel`).
- **Геолокация.** Перевод GPS из формата градусы-минуты-секунды в десятичные градусы, обратное геокодирование через Nominatim OSM, ссылка Google Maps и интерактивная карта Leaflet в HTML.
- **Android-эвристики.** Поиск WhatsApp/Telegram-идентификаторов в имени файла, телефонных номеров в `UserComment`/`ImageDescription`, производителя и серийного номера Samsung в `MakerNotes`, внутренних путей Android и сторонних камерных приложений.
- **macOS-артефакты и сетевой след.** Чтение расширенных атрибутов `com.apple.metadata:kMDItemWhereFroms` (бинарный plist) и `com.apple.quarantine`; прочие `com.apple.*` атрибуты сохраняются в `macos_attrs`.
- **Стеганография и встроенные данные.** Эвристики для хвостовых байтов PNG после `IEND`, аномального окончания JPEG, сигнатур Binwalk и извлечение встроенных файлов через `binwalk -e`.
- **История редактирования XMP.** Извлечение пар «действие — программный агент» из полей, содержащих `History`.
- **Извлечение превью.** Встроенный thumbnail из EXIF сохраняется в `thumb_extracted.jpg`; для HTML-превью изображение пережимается в JPEG (до 800 px по большей стороне) и кодируется в Base64.
- **Автономный HTML-отчет.** Темная одностраничная тема, встроенное Base64-превью, блоки сетевого следа, Android-форензики и сырых метаданных. Сама страница автономна, но Leaflet и карта подгружаются с CDN.

### Архитектура и конвейер

```text
python3 void.py <file>
        │
        ▼
VoidHunter(file_path)
  └─ инициализация структуры отчета
        │
        ▼
run()
  ├─ _extract_all()
  │   ├─ потоковый SHA-256 ─────────────────► integrity.sha256
  │   ├─ meta: размер, MIME, расширение, дата
  │   ├─ ExifTool -json -a -G -ee -b ───────► engines.exiftool
  │   │     ├─ критические находки ─────────► critical, geo
  │   │     ├─ история XMP ─────────────────► extracts.history
  │   │     └─ Android-эвристики ───────────► forensics.android_forensics
  │   ├─ macOS xattr ───────────────────────► forensics.network_trace, macos_attrs
  │   ├─ эвристики PNG/JPEG + Binwalk ──────► forensics.steganography
  │   ├─ Binwalk -e --dd=.* ────────────────► <file>.extracted/
  │   ├─ ExifTool ThumbnailImage ───────────► thumb_extracted.jpg
  │   ├─ Exiv2 / MediaInfo / Binwalk / strings
  │   └─ os.stat ───────────────────────────► forensics.system_info
  ├─ вывод сводки в консоль
  ├─ запись void_report.json
  └─ HTMLGenerator.generate() ──────────────► void_report.html
```

Внешние команды запускаются без оболочки с таймаутом 15 секунд на вызов; ошибки выполнения перехватываются, чтобы падение одного движка не прерывало анализ.

| Движок / источник | Команда или способ | Назначение | Секция отчета |
|---|---|---|---|
| ExifTool | `exiftool -json -a -G -ee -b <file>` | Полный дамп тегов с группами, MakerNotes, XMP | `engines.exiftool`, `critical`, `extracts.history`, `android_forensics` |
| Exiv2 | `exiv2 -p a <file>` | Дополнительный срез метаданных (первые 10 строк) | `engines.exiv2` |
| MediaInfo | `mediainfo --Output=JSON <file>` | Медиаконтейнеры, кодеки, параметры потоков | `engines.mediainfo` |
| Binwalk | `binwalk <file>` | Сигнатуры и встроенные данные | `engines.binwalk`, `forensics.steganography` |
| Binwalk extraction | `binwalk -e --dd=.* <file>` | Извлечение встроенных файлов | `<file>.extracted/` |
| strings | `strings -n 8 <file>` | Строки с `http`/`user`, не более 10 | `engines.strings` |
| python-magic | `magic.from_file(..., mime=True)` | MIME-тип | `meta.mime` |
| Pillow | открытие изображения, ресайз, JPEG q=85 | Base64-превью для HTML | HTML-отчет |
| Nominatim OSM | HTTP GET `/reverse`, `format=jsonv2`, `zoom=18` | Адрес по координатам | `geo.address` |

### Структура проекта

```text
void/
├── void.py                  # CLI, оркестрация движков и эвристики
├── html_generator.py        # Генератор автономного HTML-отчета
├── requirements.txt         # Python-зависимости
├── system_requirements.txt  # Системные пакеты (Debian/Ubuntu)
├── README.md
└── LICENSE                  # MIT
```

### Установка

**Требования:** Python 3.9+ (рекомендуется), `pip`, системные утилиты ExifTool, Exiv2, MediaInfo, Binwalk, `strings`. `libmagic` нужен для `python-magic`.

#### Debian / Ubuntu / WSL2

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip libmagic1
cat system_requirements.txt | xargs sudo apt install -y

python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

На некоторых версиях Ubuntu для корректной работы `venv` также нужен пакет `python3-full` (или `python3-venv` на старых выпусках).

Состав `system_requirements.txt`:

| Пакет | Назначение |
|---|---|
| `libimage-exiftool-perl` | ExifTool |
| `exiv2` | Exiv2 |
| `mediainfo` | MediaInfo |
| `binwalk` | Сигнатурный анализ и извлечение встроенных файлов |
| `coreutils` | `strings` и базовые утилиты |
| `python3-pip` | Установка Python-пакетов |
| `libheif-dev` | Поддержка HEIC/HEIF |
| `tesseract-ocr`, `tesseract-ocr-rus` | Заявлены в манифесте; текущий конвейер OCR не вызывает |

Python-зависимости (`requirements.txt`): `Pillow`, `python-magic`, `exifread`, `xattr`, `pillow-heif`, `pytesseract`, `requests`.

- `pillow-heif` включает чтение HEIC/HEIF через Pillow.
- `xattr` фактически используется для macOS-атрибутов; при отсутствии модуля соответствующие поля остаются пустыми, анализ продолжается.
- `pytesseract`/`tesseract` объявлены в зависимостях, но в текущей версии `void.py` OCR не выполняется.

#### macOS

```bash
brew install exiftool exiv2 mediainfo binwalk
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

`strings` входит в Xcode Command Line Tools. Модуль `xattr` на macOS доступен через `pip` и используется для чтения `com.apple.*`.

#### Windows

Нативная поддержка ограничена: нет `xattr`-артефактов macOS, а Binwalk и `strings` требуют отдельных установок. Рекомендуется WSL2 с Ubuntu и установка по инструкции для Debian/Ubuntu. Для `python-magic` вне WSL потребуется DLL `libmagic`.

### Использование

```bash
python3 void.py <file_path>
```

Примеры:

```bash
python3 void.py photo.jpg
python3 void.py /mnt/evidence/IMG-20241013-WA0012.jpg
```

- Флагов, подкоманд и пакетного режима нет; если аргумент не передан, выводится строка `Usage: python3 void.py <file_path>`.
- Запускайте инструмент из каталога с анализируемым файлом: генератор HTML открывает превью по имени файла относительно текущего каталога. Выходные файлы также создаются в текущем каталоге.
- Для недоверенных образцов работайте с копией в изолированной ВМ/контейнере без доступа к важным данным.

Пример консольного вывода:

```text
🌌 Initializing Void scan for: IMG-20241013-WA0012.jpg
[🌍] Resolving GPS: 55.755826, 37.617300...

--- 🔍 CRITICAL FINDINGS ---
[Device] Pixel 7
[Software] GCam
[GPS] 55.755826, 37.617300
[🌐 Source] https://example.org/download/photo.jpg
[ Agent] com.google.Chrome
[🤖 ANDROID DETECTED]
   > WhatsApp ID: 1234567890
   > Device: Google
[🔐] SHA256: e3b0c44298fc1c14...
💾 JSON report saved to void_report.json
🎨 HTML report saved to void_report.html
```

### Выходные файлы

| Файл / поток | Содержимое |
|---|---|
| `stdout` | Сводка критических находок: устройство, ПО, GPS, сетевой след, Android-артефакты, стеганография, SHA-256. |
| `void_report.json` | Полный отчет, сериализованный с отступом 4. Байтовые значения декодируются в UTF-8 с заменой ошибок, примитивы преобразуются в строки, `None` — в `"N/A"`. |
| `void_report.html` | Одностраничный HTML-отчет: превью в Base64, карта Leaflet (CDN), ссылка Google Maps, сетевой след, Android-форензика, таблица сырых метаданных, полный SHA-256. |
| `thumb_extracted.jpg` | Встроенное EXIF-превью, если ExifTool вернул более 100 байт данных. |
| `<file>.extracted/` | Каталог с извлеченными Binwalk файлами (создается, только если извлечение дало результат). |

Файлы в текущем каталоге перезаписываются при каждом запуске.

### Схема отчета JSON

Логическая структура отчета (до нормализации `_safe_str`; в сохраненном JSON числа, булевы значения и `null` становятся строками):

```json
{
  "meta": {
    "filename": "IMG-20241013-WA0012.jpg",
    "size_human": "2.34 MB",
    "mime": "image/jpeg",
    "ext": "JPG",
    "scan_date": "2026-06-04 22:22:41",
    "sha256": "e3b0c44298fc1c14..."
  },
  "integrity": {
    "sha256": "<полный 64-символьный hex>"
  },
  "critical": {
    "device": "Pixel 7",
    "software": "GCam",
    "gps": "55.755826, 37.617300",
    "date": "2024:10:13 12:30:00",
    "tech_specs": {
      "MaxPicAverageLightLevel": "0",
      "ExposureTime": "1/120",
      "FNumber": "1.85",
      "ISO": "100"
    }
  },
  "geo": {
    "lat": 55.755826,
    "lon": 37.6173,
    "address": "Москва, Россия"
  },
  "engines": {
    "exiftool": { "SourceFile": "...", "EXIF:Make": "...", "XMP:CreatorTool": "..." },
    "exiv2": ["..."],
    "mediainfo": { "media": { "track": [] } },
    "binwalk": ["..."],
    "strings": ["https://example.org/..."]
  },
  "forensics": {
    "macos_attrs": {},
    "system_info": { "uid": 1000, "gid": 1000, "inode": 123456, "perms": "644" },
    "structure": {},
    "steganography": ["Clean"],
    "network_trace": {
      "download_url": null,
      "referrer": null,
      "quarantine_agent": null
    },
    "android_forensics": {
      "messenger_id": null,
      "phone_number": null,
      "device_manufacturer": null,
      "internal_path": null,
      "camera_app": null,
      "is_android": false
    }
  },
  "extracts": {
    "thumbnail": null,
    "history": ["No editing history found"]
  }
}
```

Примечания к полям:

- `meta.sha256` — первые 16 символов хеша и `...`; полный хеш хранится в `integrity.sha256`.
- `engines.exiftool` — наиболее полный источник метаданных; ключи имеют групповые префиксы (`EXIF:`, `XMP:`, `ICC_Profile:`, `QuickTime:` и т. д.).
- `forensics.structure` зарезервировано и в текущей версии остается пустым объектом.
- `forensics.network_trace.referrer` зарезервировано; сейчас заполняются `download_url` и `quarantine_agent`.
- `forensics.system_info.perms` — последние три цифры восьмеричного представления `st_mode`.
- После записи JSON все скалярные значения — строки; для повторного использования чисел/булевых значений учитывайте это при разборе.

### Извлекаемые артефакты

Состав полей зависит от формата файла и установленных движков. Ниже — что именно делает сам код и какие данные попадают в отчет из внешних движков.

- **Файл и система:** имя, размер в человекочитаемом виде, MIME-тип, расширение в верхнем регистре, дата сканирования, полный SHA-256, `uid`, `gid`, номер inode, права доступа.
- **EXIF и устройство:** производитель, модель, ПО, `DateTimeOriginal`, `File:ModifyDate`, `ExposureTime`, `FNumber`, `ISO`, `QuickTime:MaxPicAverageLightLevel`, MakerNotes, объектив, вспышка, баланс белого и другие теги — в `engines.exiftool`.
- **GPS:** `EXIF:GPSLatitude`, `EXIF:GPSLongitude` и ref-поля для сводки и карты; телеметрия (высота, курс, скорость, погрешность, UTC-время и т. д.) доступна в сыром дампе ExifTool.
- **XMP-история:** поля, в имени которых есть `History` и значением которых является список словарей; для каждого элемента извлекаются `xmpMM:Action` и `xmpMM:SoftwareAgent`.
- **Android:** идентификаторы мессенджеров из имени файла, телефон из `UserComment`/`ImageDescription`, производитель из `Make`, серийный номер Samsung из `MakerNotes`, внутренние пути из XMP/EXIF, камерные приложения из `Software`.
- **macOS:** `com.apple.metadata:kMDItemWhereFroms` → первый URL из бинарного plist; `com.apple.quarantine` → агент из третьего поля; остальные `com.apple.*` (кроме двух перечисленных) → `forensics.macos_attrs`.
- **Стеганография:** хвостовые байты PNG после маркера `IEND` (проверяются байты после `iend + 8`), нестандартное окончание JPEG (не `FF D9`), строки вывода Binwalk, извлечение встроенных файлов.
- **Медиа и цвет:** параметры контейнеров и кодеков, ICC-профили, QuickTime/HEVC-теги — в `engines.mediainfo` и `engines.exiftool` без отдельного кастомного парсинга.
- **Строки:** до 10 строк длиной от 8 символов, содержащих `http` или `user`.

### Детали эвристик

#### Android

| Артефакт | Источник | Правило | Значение в отчете |
|---|---|---|---|
| ID мессенджера | Имя файла | `(?:WA\|VID)[-_](\d{10,15})` → `WhatsApp ID: ...` | `android_forensics.messenger_id` |
| ID мессенджера | Имя файла | `_(-?\d{10,15})_` → `Telegram Chat ID: ...` | `android_forensics.messenger_id` |
| Телефон | `EXIF:UserComment`, затем `EXIF:ImageDescription` | `\+?[1-9]\d{9,14}` | `android_forensics.phone_number` |
| Производитель | `EXIF:Make` | Подстроки `samsung`, `xiaomi`, `huawei`, `oneplus`, `pixel`, `motorola` | `android_forensics.device_manufacturer` |
| Серийный номер Samsung | Ключи `MakerNotes`/`Samsung`, содержащие `Serial` или `DeviceID` | Первое значение, обрезается до 20 символов и добавляется как `(SN: ...)` | `android_forensics.device_manufacturer` |
| Внутренний путь | `XMP:OriginalDocumentID`, `EXIF:RelatedSoundFile`, `XMP:Source` | Содержит `/storage/emulated/` или `/sdcard/` | `android_forensics.internal_path` |
| Камерное приложение | `EXIF:Software` | `gcam`, `opencamera`, `footej`, `manual camera` | `android_forensics.camera_app` |

Любое срабатывание правила выставляет `android_forensics.is_android = true`. Эвристики основаны на регулярных выражениях и подстроках, поэтому возможны как ложные срабатывания, так и пропуски.

#### Сетевой след macOS

| Атрибут xattr | Обработка | Результат |
|---|---|---|
| `com.apple.metadata:kMDItemWhereFroms` | Поиск сигнатуры `bplist00`, `plistlib.loads`, первый элемент списка | `network_trace.download_url` |
| `com.apple.quarantine` | Разбиение строки по `;`, элемент с индексом 2 | `network_trace.quarantine_agent` |
| Прочие `com.apple.*` | Исключая `WhereFroms` и `quarantine` | `forensics.macos_attrs` |

Если модуль `xattr` недоступен или файл не имеет атрибутов, секция остается пустой и ошибка не прерывает сканирование.

#### Геолокация

1. Значения `Composite:GPSLatitude` / `Composite:GPSLongitude` передаются в парсер DMS вместе с `EXIF:GPSLatitudeRef` (по умолчанию `N`) и `EXIF:GPSLongitudeRef` (по умолчанию `E`).
2. Парсер удаляет `deg`, кавычки и разбивает строку по пробелам; требуется не менее трех числовых частей. Формула: `градусы + минуты/60 + секунды/3600`, округление до 6 знаков; для `S`/`W`/`South`/`West` значение отрицательное.
3. Если обе координаты найдены, выполняется запрос к Nominatim: `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=...&lon=...&zoom=18`, `User-Agent: VoidHunter/1.0`, таймаут 5 секунд. Адрес берется из `display_name`; при ошибке или не-200 статусе записывается `Lookup failed`.
4. В HTML-отчете создается карта Leaflet 1.9.4 (CDN unpkg) с центром в точке и zoom 15, слой `tile.openstreetmap.org` и маркер, а также ссылка Google Maps.

### Ограничения и известные особенности

- **Один файл за запуск.** Нет рекурсивного обхода, пакетного режима, конфигурационных файлов и CLI-флагов.
- **Ошибки движков подавляются.** Если ExifTool, Exiv2, MediaInfo, Binwalk или `strings` не установлены, соответствующие секции будут пустыми без явного предупреждения.
- **Сеть и приватность.** Nominatim получает координаты файла; при открытии HTML браузер загружает Leaflet с unpkg и тайлы OSM. Без сети карта и адрес не появятся, поля помечаются как `Lookup failed` или остаются пустыми.
- **xattr только на macOS.** Логики для Windows NTFS ADS, `Zone.Identifier` или Linux xattr в текущем коде нет, несмотря на прежние формулировки в документации.
- **Координаты 0.** Проверки используют истинность значения, поэтому координата ровно `0` (экватор/нулевой меридиан) считается отсутствующей и не геокодируется.
- **Формат GPS.** Парсер рассчитан на DMS из трех частей; десятичные координаты в исходном поле могут не преобразоваться.
- **Эвристики приблизительны.** Шаблоны имен файлов чувствительны к формату (например, `WA-1234567890` подходит, а `WA0012` — нет); телефонный regex может дать ложное срабатывание на длинных числовых строках; разбор XMP-истории ожидает список словарей и может не сработать на файлах с другой структурой тегов.
- **HTML не экранирует метаданные.** Имена файлов, URL и значения тегов вставляются в разметку как есть. Открывайте отчеты по недоверенным образцам в изолированном окружении.
- **Превью.** Для встраивания превью в HTML запускайте инструмент из каталога с файлом; не-изображения и форматы, не поддерживаемые Pillow/`pillow-heif`, получают внешний placeholder. Для HEIC нужен `pillow-heif`.
- **SHA-256 фиксируется до сбора метаданных.** Повторная проверка после анализа выполняется только вручную; для цепи сохранности пересчитайте хеш внешним инструментом до и после.
- **Извлечение Binwalk.** `binwalk -e --dd=.*` пишет файлы в текущий каталог; извлеченные данные могут быть опасны. Ожидаемый каталог — `<file>.extracted`.
- **Зарезервированные поля.** `forensics.structure` всегда `{}`, `network_trace.referrer` сейчас всегда `null`; OCR-зависимости объявлены, но не используются.
- **Странность сериализации.** `_safe_str` превращает все скаляры в строки и `None` в `"N/A"`, что упрощает просмотр, но требует приведения типов при программной обработке JSON.
- **Лимиты вывода.** Exiv2 сохраняет только первые 10 строк, `strings` — только 10 подходящих строк; полные данные доступны в `engines.exiftool` и `engines.mediainfo`.

### Безопасность и OPSEC

- **Правовая база.** Анализируйте только те файлы, на которые у вас есть законные права и разрешения. Учитывайте требования GDPR и локальных законов о персональных данных.
- **Изоляция.** Парсеры метаданных и Binwalk обрабатывают потенциально вредоносные структуры. Используйте одноразовую ВМ, отключите общие папки и не запускайте извлеченные файлы.
- **Сохранность доказательств.** Работайте с копией, фиксируйте SHA-256 оригинала и копии независимыми средствами, ведите журнал действий и храните оригинал неизменным.
- **Сетевая гигиена.** Для чувствительных исследований отключайте сеть или блокируйте обращения к Nominatim, unpkg и OSM: инструмент деградирует без падения, а координаты не покинут машину. Для воздушно-изолированных средей рассмотрите локальный тайловый сервер и локальное геокодирование.
- **HTML-отчеты.** Из-за отсутствия экранирования открывайте отчет по недоверенному файлу в отдельном браузерном профиле/контейнере либо просматривайте JSON.

### Диагностика

| Проблема | Причина и решение |
|---|---|
| `ModuleNotFoundError: No module named 'magic'` | Не установлен `libmagic`/`python-magic`. Установите `libmagic1` и `pip install -r requirements.txt`; на Windows используйте WSL или DLL `libmagic`. |
| `ModuleNotFoundError: No module named 'PIL'` / `'requests'` | Активируйте `.venv` и выполните `pip install -r requirements.txt`. |
| Пустые секции `engines` | Проверьте наличие `exiftool`, `exiv2`, `mediainfo`, `binwalk`, `strings` в `PATH`; ошибки запуска не выводятся. |
| `xattr` не найден | Ожидаемо на Linux/Windows. Функция необязательна; на macOS установите пакет `xattr`. |
| Нет карты в HTML | Нет GPS-координат, либо браузер не может загрузить Leaflet/тайлы с CDN. |
| `Lookup failed` в адресе | Nominatim недоступен, таймаут 5 секунд или превышен лимит запросов. Повторите позже или отключите геокодирование. |
| Нет превью в HTML | Файл не изображение, Pillow не умеет его читать (для HEIC установите `pillow-heif`), либо запуск выполнен не из каталога с файлом. |
| В JSON числа и `null` стали строками | Штатное поведение `_safe_str`: `None` → `"N/A"`, числа и булевы значения → строки. |
| `Lookup failed` при координатах `0` | Нулевые широта/долгота считаются отсутствующими из-за проверки истинности. |

### Лицензия

Проект распространяется по лицензии MIT. См. [LICENSE](LICENSE). © 2026 ALEZ.

---

## ENGLISH DOCUMENTATION

### What VOID Does

VOID is a command-line digital forensics and OSINT engine for analyzing a single file. It combines ExifTool, Exiv2, MediaInfo, Binwalk, `strings`, and custom heuristics, then produces a console summary, a JSON report, and a standalone HTML dossier with geolocation.

> **Legal notice.** Use this tool only on files you are authorized to access and examine, in compliance with applicable laws and organizational policies. Never process untrusted files on a production workstation — use an isolated VM or disposable container.

VOID runs the following pipeline:

1. Records file integrity with SHA-256.
2. Detects MIME type and basic file attributes.
3. Runs external metadata engines for cross-checking.
4. Applies heuristics for geolocation, Android artifacts, macOS attributes, steganography, and XMP editing history.
5. Writes a machine-readable JSON report and a visual HTML dossier.

The tool targets Linux and macOS; on Windows, WSL2 is recommended. Most processing is local, but Nominatim reverse geocoding and Leaflet/OSM map tiles require network access.

### Capabilities

- **Multi-engine orchestration.** ExifTool, Exiv2, MediaInfo, Binwalk, `strings`, and `python-magic` results are aggregated under `engines`.
- **Integrity and file identification.** Streaming SHA-256 in 4 KiB chunks, MIME via `libmagic`, human-readable size, extension, and scan timestamp.
- **Critical findings.** Device, software, date, GPS coordinates, and key capture parameters (`ExposureTime`, `FNumber`, `ISO`, `MaxPicAverageLightLevel`).
- **Geolocation.** DMS-to-decimal GPS conversion, Nominatim OSM reverse geocoding, Google Maps link, and an interactive Leaflet map in HTML.
- **Android heuristics.** WhatsApp/Telegram identifiers in filenames, phone numbers in `UserComment`/`ImageDescription`, Samsung manufacturer and serial hints from `MakerNotes`, internal Android paths, and third-party camera apps.
- **macOS artifacts and network trace.** Reads `com.apple.metadata:kMDItemWhereFroms` (binary plist) and `com.apple.quarantine`; other `com.apple.*` attributes go to `macos_attrs`.
- **Steganography and embedded data.** PNG trailing bytes after `IEND`, anomalous JPEG EOF, Binwalk signatures, and extraction via `binwalk -e`.
- **XMP editing history.** Extracts `xmpMM:Action` and `xmpMM:SoftwareAgent` pairs from list-valued fields whose names contain `History`.
- **Thumbnail extraction.** Embedded EXIF thumbnails are written to `thumb_extracted.jpg`; HTML previews are resized to at most 800 px and embedded as Base64 JPEG.
- **Standalone HTML report.** Dark single-page layout with embedded preview, network trace, Android forensics, and raw metadata sections. The page itself is self-contained, while Leaflet and map tiles load from CDNs.

### Architecture and Pipeline

```text
python3 void.py <file>
        │
        ▼
VoidHunter(file_path)
  └─ initialize report skeleton
        │
        ▼
run()
  ├─ _extract_all()
  │   ├─ streaming SHA-256 ─────────────────► integrity.sha256
  │   ├─ meta: size, MIME, extension, date
  │   ├─ ExifTool -json -a -G -ee -b ───────► engines.exiftool
  │   │     ├─ critical findings ───────────► critical, geo
  │   │     ├─ XMP history ─────────────────► extracts.history
  │   │     └─ Android heuristics ──────────► forensics.android_forensics
  │   ├─ macOS xattr ───────────────────────► forensics.network_trace, macos_attrs
  │   ├─ PNG/JPEG heuristics + Binwalk ─────► forensics.steganography
  │   ├─ Binwalk -e --dd=.* ────────────────► <file>.extracted/
  │   ├─ ExifTool ThumbnailImage ───────────► thumb_extracted.jpg
  │   ├─ Exiv2 / MediaInfo / Binwalk / strings
  │   └─ os.stat ───────────────────────────► forensics.system_info
  ├─ console summary
  ├─ write void_report.json
  └─ HTMLGenerator.generate() ──────────────► void_report.html
```

External commands run without a shell and have a 15-second timeout per invocation. Failures are swallowed so one missing engine does not abort analysis.

| Engine / source | Command or method | Purpose | Report section |
|---|---|---|---|
| ExifTool | `exiftool -json -a -G -ee -b <file>` | Full grouped tag dump, MakerNotes, XMP | `engines.exiftool`, `critical`, `extracts.history`, `android_forensics` |
| Exiv2 | `exiv2 -p a <file>` | Additional metadata slice (first 10 lines) | `engines.exiv2` |
| MediaInfo | `mediainfo --Output=JSON <file>` | Containers, codecs, stream parameters | `engines.mediainfo` |
| Binwalk | `binwalk <file>` | Signatures and embedded data | `engines.binwalk`, `forensics.steganography` |
| Binwalk extraction | `binwalk -e --dd=.* <file>` | Extract embedded files | `<file>.extracted/` |
| strings | `strings -n 8 <file>` | Lines containing `http`/`user`, up to 10 | `engines.strings` |
| python-magic | `magic.from_file(..., mime=True)` | MIME type | `meta.mime` |
| Pillow | open image, resize, JPEG q=85 | Base64 preview for HTML | HTML report |
| Nominatim OSM | HTTP GET `/reverse`, `format=jsonv2`, `zoom=18` | Address from coordinates | `geo.address` |

### Project Structure

```text
void/
├── void.py                  # CLI, engine orchestration, heuristics
├── html_generator.py        # Standalone HTML report generator
├── requirements.txt         # Python dependencies
├── system_requirements.txt  # System packages (Debian/Ubuntu)
├── README.md
└── LICENSE                  # MIT
```

### Installation

**Requirements:** Python 3.9+ (recommended), `pip`, and system tools ExifTool, Exiv2, MediaInfo, Binwalk, and `strings`. `libmagic` is needed by `python-magic`.

#### Debian / Ubuntu / WSL2

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip libmagic1
cat system_requirements.txt | xargs sudo apt install -y

python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Some Ubuntu releases also require `python3-full` for a complete `venv` (older releases use `python3-venv`).

System packages in `system_requirements.txt`:

| Package | Purpose |
|---|---|
| `libimage-exiftool-perl` | ExifTool |
| `exiv2` | Exiv2 |
| `mediainfo` | MediaInfo |
| `binwalk` | Signature analysis and embedded file extraction |
| `coreutils` | `strings` and base utilities |
| `python3-pip` | Python package installation |
| `libheif-dev` | HEIC/HEIF support |
| `tesseract-ocr`, `tesseract-ocr-rus` | Listed in the manifest; the current pipeline does not invoke OCR |

Python dependencies (`requirements.txt`): `Pillow`, `python-magic`, `exifread`, `xattr`, `pillow-heif`, `pytesseract`, `requests`.

- `pillow-heif` enables HEIC/HEIF decoding through Pillow.
- `xattr` is used for macOS attributes; if unavailable, those fields stay empty and analysis continues.
- `pytesseract`/`tesseract` are declared dependencies, but the current `void.py` does not run OCR.

#### macOS

```bash
brew install exiftool exiv2 mediainfo binwalk
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

`strings` is part of Xcode Command Line Tools. The `xattr` Python module is installed via `pip` and reads `com.apple.*` attributes.

#### Windows

Native support is limited: macOS `xattr` artifacts are unavailable, and Binwalk/`strings` need separate installation. Use WSL2 with Ubuntu and follow the Debian/Ubuntu steps. Native `python-magic` requires a `libmagic` DLL.

### Usage

```bash
python3 void.py <file_path>
```

Examples:

```bash
python3 void.py photo.jpg
python3 void.py /mnt/evidence/IMG-20241013-WA0012.jpg
```

- There are no flags, subcommands, or batch mode. Without an argument, the tool prints `Usage: python3 void.py <file_path>`.
- Run from the directory containing the target file: the HTML generator opens the preview by filename relative to the current directory. Output files are also written to the current directory.
- For untrusted samples, work on a copy in an isolated VM/container with no access to sensitive data.

Example console output:

```text
🌌 Initializing Void scan for: IMG-20241013-WA0012.jpg
[🌍] Resolving GPS: 55.755826, 37.617300...

--- 🔍 CRITICAL FINDINGS ---
[Device] Pixel 7
[Software] GCam
[GPS] 55.755826, 37.617300
[🌐 Source] https://example.org/download/photo.jpg
[ Agent] com.google.Chrome
[🤖 ANDROID DETECTED]
   > WhatsApp ID: 1234567890
   > Device: Google
[🔐] SHA256: e3b0c44298fc1c14...
💾 JSON report saved to void_report.json
🎨 HTML report saved to void_report.html
```

### Output Files

| File / stream | Contents |
|---|---|
| `stdout` | Critical findings summary: device, software, GPS, network trace, Android artifacts, steganography, SHA-256. |
| `void_report.json` | Full report with 4-space indentation. Bytes are decoded as UTF-8 with replacement, primitives are converted to strings, and `None` becomes `"N/A"`. |
| `void_report.html` | Single-page report: Base64 preview, Leaflet map (CDN), Google Maps link, network trace, Android forensics, raw metadata table, full SHA-256. |
| `thumb_extracted.jpg` | Embedded EXIF thumbnail when ExifTool returns more than 100 bytes. |
| `<file>.extracted/` | Directory with Binwalk-extracted files (created only when extraction yields results). |

Files in the current directory are overwritten on every run.

### JSON Report Schema

Logical report structure (before `_safe_str` normalization; in the written JSON, numbers, booleans, and `null` become strings):

```json
{
  "meta": {
    "filename": "IMG-20241013-WA0012.jpg",
    "size_human": "2.34 MB",
    "mime": "image/jpeg",
    "ext": "JPG",
    "scan_date": "2026-06-04 22:22:41",
    "sha256": "e3b0c44298fc1c14..."
  },
  "integrity": {
    "sha256": "<full 64-character hex>"
  },
  "critical": {
    "device": "Pixel 7",
    "software": "GCam",
    "gps": "55.755826, 37.617300",
    "date": "2024:10:13 12:30:00",
    "tech_specs": {
      "MaxPicAverageLightLevel": "0",
      "ExposureTime": "1/120",
      "FNumber": "1.85",
      "ISO": "100"
    }
  },
  "geo": {
    "lat": 55.755826,
    "lon": 37.6173,
    "address": "Moscow, Russia"
  },
  "engines": {
    "exiftool": { "SourceFile": "...", "EXIF:Make": "...", "XMP:CreatorTool": "..." },
    "exiv2": ["..."],
    "mediainfo": { "media": { "track": [] } },
    "binwalk": ["..."],
    "strings": ["https://example.org/..."]
  },
  "forensics": {
    "macos_attrs": {},
    "system_info": { "uid": 1000, "gid": 1000, "inode": 123456, "perms": "644" },
    "structure": {},
    "steganography": ["Clean"],
    "network_trace": {
      "download_url": null,
      "referrer": null,
      "quarantine_agent": null
    },
    "android_forensics": {
      "messenger_id": null,
      "phone_number": null,
      "device_manufacturer": null,
      "internal_path": null,
      "camera_app": null,
      "is_android": false
    }
  },
  "extracts": {
    "thumbnail": null,
    "history": ["No editing history found"]
  }
}
```

Field notes:

- `meta.sha256` is the first 16 hash characters plus `...`; the full hash is stored in `integrity.sha256`.
- `engines.exiftool` is the most complete metadata source; keys carry group prefixes (`EXIF:`, `XMP:`, `ICC_Profile:`, `QuickTime:`, etc.).
- `forensics.structure` is reserved and currently remains an empty object.
- `forensics.network_trace.referrer` is reserved; currently only `download_url` and `quarantine_agent` are populated.
- `forensics.system_info.perms` is the last three digits of the octal `st_mode`.
- After JSON serialization, all scalar values are strings; cast them when consuming the report programmatically.

### Extracted Artifacts

Available fields depend on the file format and installed engines. Below is what the code itself does and which data comes from external engines.

- **File and system:** filename, human-readable size, MIME type, uppercase extension, scan date, full SHA-256, `uid`, `gid`, inode, permissions.
- **EXIF and device:** make, model, software, `DateTimeOriginal`, `File:ModifyDate`, `ExposureTime`, `FNumber`, `ISO`, `QuickTime:MaxPicAverageLightLevel`, MakerNotes, lens, flash, white balance, and other tags in `engines.exiftool`.
- **GPS:** `EXIF:GPSLatitude`, `EXIF:GPSLongitude`, and ref tags for the summary and map; telemetry (altitude, bearing, speed, positioning error, UTC time, etc.) is available in the raw ExifTool dump.
- **XMP history:** fields whose names contain `History` and whose value is a list of dicts; `xmpMM:Action` and `xmpMM:SoftwareAgent` are extracted from each item.
- **Android:** messenger IDs from filenames, phone from `UserComment`/`ImageDescription`, manufacturer from `Make`, Samsung serial hints from `MakerNotes`, internal paths from XMP/EXIF, camera apps from `Software`.
- **macOS:** `com.apple.metadata:kMDItemWhereFroms` → first URL from the binary plist; `com.apple.quarantine` → agent from the third field; other `com.apple.*` attributes (excluding those two) → `forensics.macos_attrs`.
- **Steganography:** trailing PNG bytes after `IEND` (bytes after `iend + 8`), non-standard JPEG ending (not `FF D9`), Binwalk output lines, and embedded file extraction.
- **Media and color:** container/codec parameters, ICC profiles, QuickTime/HEVC tags in `engines.mediainfo` and `engines.exiftool` without custom parsing.
- **Strings:** up to 10 lines, at least 8 characters long, containing `http` or `user`.

### Heuristic Details

#### Android

| Artifact | Source | Rule | Report field |
|---|---|---|---|
| Messenger ID | Filename | `(?:WA\|VID)[-_](\d{10,15})` → `WhatsApp ID: ...` | `android_forensics.messenger_id` |
| Messenger ID | Filename | `_(-?\d{10,15})_` → `Telegram Chat ID: ...` | `android_forensics.messenger_id` |
| Phone | `EXIF:UserComment`, then `EXIF:ImageDescription` | `\+?[1-9]\d{9,14}` | `android_forensics.phone_number` |
| Manufacturer | `EXIF:Make` | Substrings `samsung`, `xiaomi`, `huawei`, `oneplus`, `pixel`, `motorola` | `android_forensics.device_manufacturer` |
| Samsung serial | `MakerNotes`/`Samsung` keys containing `Serial` or `DeviceID` | First value, truncated to 20 chars and appended as `(SN: ...)` | `android_forensics.device_manufacturer` |
| Internal path | `XMP:OriginalDocumentID`, `EXIF:RelatedSoundFile`, `XMP:Source` | Contains `/storage/emulated/` or `/sdcard/` | `android_forensics.internal_path` |
| Camera app | `EXIF:Software` | `gcam`, `opencamera`, `footej`, `manual camera` | `android_forensics.camera_app` |

Any matching rule sets `android_forensics.is_android = true`. These heuristics rely on regexes and substrings, so both false positives and misses are possible.

#### macOS Network Trace

| xattr attribute | Processing | Result |
|---|---|---|
| `com.apple.metadata:kMDItemWhereFroms` | Find `bplist00` signature, `plistlib.loads`, first list item | `network_trace.download_url` |
| `com.apple.quarantine` | Split by `;`, take index 2 | `network_trace.quarantine_agent` |
| Other `com.apple.*` | Excluding `WhereFroms` and `quarantine` | `forensics.macos_attrs` |

If the `xattr` module is unavailable or the file has no attributes, the section stays empty and scanning continues.

#### Geolocation

1. `Composite:GPSLatitude` / `Composite:GPSLongitude` are passed to the DMS parser with `EXIF:GPSLatitudeRef` (default `N`) and `EXIF:GPSLongitudeRef` (default `E`).
2. The parser strips `deg` and quote characters and splits on whitespace; at least three numeric parts are required. Formula: `degrees + minutes/60 + seconds/3600`, rounded to 6 decimals; `S`/`W`/`South`/`West` produce a negative value.
3. When both coordinates resolve, Nominatim is queried: `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=...&lon=...&zoom=18`, `User-Agent: VoidHunter/1.0`, 5-second timeout. The address is taken from `display_name`; failures or non-200 responses yield `Lookup failed`.
4. The HTML report creates a Leaflet 1.9.4 map (unpkg CDN) centered on the point at zoom 15, with the `tile.openstreetmap.org` layer and a marker, plus a Google Maps link.

### Limitations and Known Behavior

- **One file per run.** No recursive traversal, batch mode, config files, or CLI flags.
- **Engine failures are suppressed.** If ExifTool, Exiv2, MediaInfo, Binwalk, or `strings` is missing, the corresponding sections are empty with no explicit warning.
- **Network and privacy.** Nominatim receives the file's coordinates; opening the HTML report loads Leaflet from unpkg and tiles from OSM. Offline, the map and address are missing, fields show `Lookup failed`, or stay empty.
- **xattr is macOS-only.** The current code has no Windows NTFS ADS, `Zone.Identifier`, or Linux xattr handling, despite earlier documentation claims.
- **Zero coordinates.** Truthiness checks treat exactly `0` latitude/longitude (equator/prime meridian) as missing, so those points are not geocoded.
- **GPS format.** The parser expects three-part DMS; decimal coordinates in the source field may not convert.
- **Approximate heuristics.** Filename patterns are format-sensitive (for example, `WA-1234567890` matches, while `WA0012` does not); the phone regex can false-positive on long numeric strings; XMP history parsing expects a list of dicts and may miss files with different tag structures.
- **HTML is not escaped.** Filenames, URLs, and tag values are inserted into markup as-is. Open reports for untrusted samples in an isolated environment.
- **Preview.** Run from the file's directory to embed the HTML preview; non-images and formats unsupported by Pillow/`pillow-heif` fall back to an external placeholder. HEIC requires `pillow-heif`.
- **SHA-256 is recorded before metadata collection.** Re-verification after analysis is manual; for chain of custody, hash externally before and after.
- **Binwalk extraction.** `binwalk -e --dd=.*` writes files into the current directory; extracted data may be dangerous. The expected directory is `<file>.extracted`.
- **Reserved fields.** `forensics.structure` is always `{}`, `network_trace.referrer` is currently always `null`; OCR dependencies are declared but unused.
- **Serialization quirk.** `_safe_str` converts every scalar to a string and `None` to `"N/A"`, which is convenient for reading but requires type casting in downstream code.
- **Output caps.** Exiv2 keeps only the first 10 lines, and `strings` keeps only 10 matching lines; full data remains available in `engines.exiftool` and `engines.mediainfo`.

### Security and OPSEC

- **Legal basis.** Analyze only files you are lawfully authorized to examine, and comply with GDPR and local data-protection laws.
- **Isolation.** Metadata parsers and Binwalk process potentially malicious structures. Use a disposable VM, disable shared folders, and never execute extracted files.
- **Evidence handling.** Work on a copy, independently record SHA-256 for the original and the copy, keep an action log, and preserve the original unchanged.
- **Network hygiene.** For sensitive investigations, disable networking or block requests to Nominatim, unpkg, and OSM: the tool degrades gracefully and coordinates stay on the machine. For air-gapped environments, consider a local tile server and local geocoding.
- **HTML reports.** Because metadata is not HTML-escaped, open reports for untrusted files in a separate browser profile/container, or review the JSON instead.

### Troubleshooting

| Problem | Cause and fix |
|---|---|
| `ModuleNotFoundError: No module named 'magic'` | `libmagic`/`python-magic` is missing. Install `libmagic1` and run `pip install -r requirements.txt`; on Windows use WSL or provide a `libmagic` DLL. |
| `ModuleNotFoundError: No module named 'PIL'` / `'requests'` | Activate `.venv` and run `pip install -r requirements.txt`. |
| Empty `engines` sections | Check that `exiftool`, `exiv2`, `mediainfo`, `binwalk`, and `strings` are on `PATH`; execution errors are silent. |
| `xattr` not found | Expected on Linux/Windows. The feature is optional; on macOS install the `xattr` package. |
| No map in HTML | No GPS coordinates, or the browser cannot load Leaflet/tiles from the CDN. |
| `Lookup failed` in address | Nominatim is unreachable, the 5-second timeout expired, or the rate limit was hit. Retry later or disable geocoding. |
| No preview in HTML | The file is not an image, Pillow cannot decode it (install `pillow-heif` for HEIC), or the tool was not run from the file's directory. |
| Numbers and `null` became strings in JSON | Expected `_safe_str` behavior: `None` → `"N/A"`, numbers/booleans → strings. |
| `Lookup failed` at coordinates `0` | Zero latitude/longitude is treated as missing due to truthiness checks. |

### License

Released under the MIT License. See [LICENSE](LICENSE). © 2026 ALEZ.
