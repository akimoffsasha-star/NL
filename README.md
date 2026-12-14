# NeedsList

Статичний багатосторінковий застосунок (Supabase + GitHub Pages / будь-який статичний хостинг).

## Структура

```
index.html … reports.html, forma.html   сторінки (корінь: URL, PWA, GitHub Pages)
service-worker.js                       PWA-кеш
manifest.webmanifest                    PWA-маніфест
assets/
  css/                                  стилі
  js/config.js, common.js, export-forma.js, pwa.js
  templates/forma.xlsx                  шаблон Порталу проєктів (4 аркуші)
  icons/
sql/, tests/, scripts/, docs/
.github/workflows/pages.yml
```

### Форма проєктів (admin, v3.2.19)
- Меню → **Форма проєктів** (`forma.html`): відбір потреб → редагування на екрані → Excel.
- На «Звіти / запити»: червона **Форма (Excel)** (швидкий експорт) і **Редактор Форми →**.


## Швидкий старт

- Windows: `scripts\open-needslist.bat` · macOS/Linux: `scripts/open-needslist.sh`
- База даних: один раз виконайте `sql/needslist_full.sql` у Supabase SQL Editor (схема + RLS + перевірка).
- Перевірка: `python3 tests/smoke-check.py`; RLS: `PGHOST=… tests/rls-test.sh` (потрібен локальний Postgres ≥ 14).

Деталі — у `docs/`.
