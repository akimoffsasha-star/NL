/* Експорт обраних потреб у шаблон «форма.xlsx» (Портал проєктів: зміни та нові проєкти) */
(function (global) {
  'use strict';

  const EM_DASH = '\u2014'; // довге тире «—»
  const TEMPLATE_PATH = 'assets/templates/forma.xlsx';
  const DEPARTMENT_DEFAULT = 'Департамент морського та внутрішнього водного транспорту';

  // За потреби можете додати точну відповідність коду або назви підприємства до регіону
  const ENTERPRISE_REGION_OVERRIDES = {
    // 'CODE': 'Одеська область',
  };

  // Визначення регіону за назвою/кодом підприємства
  const REGION_RULES = [
    // Спочатку специфічні філії, порти та міста
    { re: /дельта[-\s]?лоцман|миколаїв|ольві[яї]|октябрьск/i, region: 'Миколаївська область' },
    { re: /одес|чорноморськ|іллічівськ|південн|южн|ізмаїл|рені|усть[-\s]?дунай|білгород[-\s]?дністров|дунайськ|удп\b|мпрс|пошуково[-\s]?рятувальн/i, region: 'Одеська область' },
    { re: /херсон|скадовськ/i, region: 'Херсонська область' },
    { re: /бердянськ|запоріж|запоріз/i, region: 'Запорізька область' },
    { re: /маріупол|донецьк/i, region: 'Донецька область' },
    { re: /дніпро|дніпропетров|кам.?янськ|нікопол|кривор|кривий ріг/i, region: 'Дніпропетровська область' },
    { re: /черкас|канів/i, region: 'Черкаська область' },
    { re: /кременчу|полтав|горішн/i, region: 'Полтавська область' },
    { re: /світловодськ|кіровоград|кропивницьк/i, region: 'Кіровоградська область' },
    { re: /севастопол/i, region: 'м. Севастополь' },
    { re: /керч|феодос|ялт|євпатор|крим/i, region: 'АР Крим' },
    { re: /львів/i, region: 'Львівська область' },
    { re: /вінниц/i, region: 'Вінницька область' },
    { re: /волин|луцьк/i, region: 'Волинська область' },
    { re: /житомир/i, region: 'Житомирська область' },
    { re: /закарпат|ужгород/i, region: 'Закарпатська область' },
    { re: /івано-франків/i, region: 'Івано-Франківська область' },
    { re: /рівнен|рівн/i, region: 'Рівненська область' },
    { re: /сумськ|суми/i, region: 'Сумська область' },
    { re: /тернопіл/i, region: 'Тернопільська область' },
    { re: /харків/i, region: 'Харківська область' },
    { re: /хмельниц/i, region: 'Хмельницька область' },
    { re: /чернігів/i, region: 'Чернігівська область' },
    { re: /чернівец/i, region: 'Чернівецька область' },
    { re: /луганськ/i, region: 'Луганська область' },
    { re: /київська\s+обл|вишгород|бориспіл|українка|ржищів/i, region: 'Київська область' },
    // Центральні установи у м. Києві
    { re: /київ|ампу\b|адміністрація морських портів|держгідрографі|укрводшлях|адміністрація судноплавства|регістр судноплавства|моррічсервіс|річков.*інформаційн/i, region: 'м. Київ' }
  ];

  function resolveEnterpriseRegion(enterprise, need) {
    if (enterprise && enterprise.region) return String(enterprise.region).trim();

    const code = String(enterprise && enterprise.code || '').trim();
    const name = String(enterprise && enterprise.name || '').trim();
    const executor = String(need && need.executor || '').trim();

    if (code && ENTERPRISE_REGION_OVERRIDES[code]) return ENTERPRISE_REGION_OVERRIDES[code];
    if (name && ENTERPRISE_REGION_OVERRIDES[name]) return ENTERPRISE_REGION_OVERRIDES[name];

    const haystack = [name, executor, code].filter(Boolean).join(' ');
    for (const rule of REGION_RULES) {
      if (rule.re.test(haystack)) return rule.region;
    }
    return '';
  }

  // Тематичні правила формування «Очікуваного результату» на основі «Обґрунтування потреби»
  const RESULT_RULES = [
    {
      re: /навігац|судноплав|гідрограф|маяк|буй|радіолокац|рлс\b|аіс\b|ais\b|vts\b|лоцман|промір|глибин|ехолот|зв.?язк/i,
      result: 'Підвищення безпеки судноплавства, точності навігаційно-гідрографічного забезпечення та безаварійності проходу суден'
    },
    {
      re: /рятувал|аварійн|пожеж|розлив|нафтопродукт|водолаз|оповіщ|укритт|безпек.*персонал|захист.*персонал|брон/i,
      result: 'Підвищення оперативної готовності до аварійно-рятувальних робіт, локалізації надзвичайних ситуацій та захисту персоналу'
    },
    {
      re: /перевантаж|кран|навантажувач|тягач|термінал|пропускн|вантаж|логіст|експорт|контейнер|зерн|обробк.*суд/i,
      result: 'Збільшення перевантажувальної спроможності порту, скорочення часу обробки суден і забезпечення стабільності експортно-імпортної логістики'
    },
    {
      re: /судн|буксир|катер|барж|земснаряд|днопоглибл|флот|двигун|докуван|ремонт.*суд/i,
      result: 'Відновлення технічної готовності та надійної експлуатації службово-допоміжного й технічного флоту і підтримання проєктних глибин'
    },
    {
      re: /енерг|електропостач|генератор|блекаут|резервн.*живл|підстанц|освітлен|сонячн|акумулятор|безперебійн.*живл/i,
      result: 'Забезпечення автономного та безперебійного енергоживлення критично важливих об’єктів інфраструктури в умовах перебоїв електропостачання'
    },
    {
      re: /пошкоджен|руйнуван|обстріл|відновлен|причальн|під.?їзн|залізнич|акватор|реконструкц/i,
      result: 'Відновлення експлуатаційної придатності пошкодженої інфраструктури та забезпечення безперервної роботи об’єкта'
    },
    {
      re: /цифров|програмн|сервер|кібер|відеоспостереж|сканер|isps|охорон|контрол.*доступ|автоматизац|ріс\b|ris\b/i,
      result: 'Підвищення рівня цифровізації, інформаційної безпеки, контролю доступу та операційної ефективності процесів'
    },
    {
      re: /еколог|викид|очисн|стічн|відход|довкілл|забруднен/i,
      result: 'Зменшення негативного впливу на довкілля та забезпечення дотримання екологічних стандартів'
    },
    {
      re: /зношен|застаріл|вичерпан.*ресурс|відпрацюв|замін|дефіцит|відсутн|нестач|полом/i,
      result: 'Оновлення матеріально-технічної бази, зменшення експлуатаційних витрат і зниження ризику аварійних простоїв'
    }
  ];

  function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function extractExplicitOutcome(text) {
    const m = text.match(/(?:дозволить|забезпечить|сприятиме|підвищить|дасть змогу|призведе до|з метою)\s+([^.;!\n]{15,220})/i);
    if (!m) return '';
    let phrase = m[1].trim().replace(/\s+/g, ' ');
    if (phrase.length < 15) return '';
    // Перетворюємо дієслово інфінітиву після «дозволить / з метою» на іменникову форму, де можливо
    const verbToNoun = [
      [/^забезпечити\s+/i, 'Забезпечення '],
      [/^підвищити\s+/i, 'Підвищення '],
      [/^зменшити\s+/i, 'Зменшення '],
      [/^скоротити\s+/i, 'Скорочення '],
      [/^покращити\s+/i, 'Покращення '],
      [/^відновити\s+/i, 'Відновлення '],
      [/^підтримати\s+/i, 'Підтримання '],
      [/^збільшити\s+/i, 'Збільшення '],
      [/^прискорити\s+/i, 'Прискорення '],
      [/^оптимізувати\s+/i, 'Оптимізація '],
      [/^запобігти\s+/i, 'Запобігання ']
    ];
    for (const [re, rep] of verbToNoun) {
      if (re.test(phrase)) {
        phrase = phrase.replace(re, rep);
        break;
      }
    }
    return capitalizeFirst(phrase);
  }

  function buildExpectedResult(need) {
    const just = String((need && (need.justification || need.justification_en)) || '').trim();
    const fallbackText = [just, need && need.specs, need && need.name].filter(Boolean).join(' ');

    // 1. Шукаємо тематичні збіги в обґрунтуванні (або в описі/назві, якщо обґрунтування коротке)
    const primaryMatches = [];
    const targetText = just.length >= 12 ? just : fallbackText;
    for (const rule of RESULT_RULES) {
      if (rule.re.test(targetText)) {
        primaryMatches.push(rule.result);
        if (primaryMatches.length >= 2) break;
      }
    }

    if (primaryMatches.length) {
      return primaryMatches.join('; ') + '.';
    }

    // 2. Якщо тематичні ключові слова не спрацювали — пробуємо виділити явний наслідок із тексту обґрунтування
    const explicit = extractExplicitOutcome(just);
    if (explicit) {
      return explicit.replace(/[.;]+$/, '') + '.';
    }

    // 3. Базовий результат, якщо обґрунтування нетипове або порожнє
    const itemName = String((need && (need.name || need.name_en)) || '').trim();
    if (itemName) {
      return 'Забезпечення підрозділу необхідним ресурсом («' + itemName + '») для безперебійного виконання виробничих завдань та підвищення надійності роботи підприємства.';
    }
    return 'Забезпечення стабільної та безпечної роботи об’єктів морського й внутрішнього водного транспорту.';
  }

  function needTotalUsd(need) {
    // total_usd з БД (generated), або quantity × unit_price_usd / unit_price
    if (!need) return NaN;
    if (need.total_usd != null && need.total_usd !== '') {
      const t = Number(need.total_usd);
      if (Number.isFinite(t) && t >= 0) return t;
    }
    const qty = Number(need.quantity);
    const price = Number(
      need.unit_price_usd != null && need.unit_price_usd !== ''
        ? need.unit_price_usd
        : need.unit_price
    );
    if (Number.isFinite(qty) && Number.isFinite(price) && qty >= 0 && price >= 0) {
      return Math.round(qty * price * 100) / 100;
    }
    return NaN;
  }

  function needTotalThousands(need) {
    // У формі суми — у тисячах одиниць валюти
    const totalUsd = needTotalUsd(need);
    if (!Number.isFinite(totalUsd) || totalUsd <= 0) return EM_DASH;
    return Math.round((totalUsd / 1000) * 100) / 100;
  }

  function mapNeedToFormRow(need, entMap) {
    const ent = entMap[String(need.enterprise_id)] || null;
    const entName = ent ? (ent.name || ent.name_en || '') : '';
    const executor = String(need.executor || '').trim() || entName;
    const justification = String(need.justification || need.justification_en || '').trim();

    return [
      'Новий',                                          // 1. A: Новий чи зміни
      String(need.name || need.name_en || '').trim(),   // 2. B: Назва проєкту (наявного – як на порталі)
      'Морські порти та водні шляхи',                  // 3. C: Напрям
      executor,                                         // 4. D: Виконавець
      'Не розпочато',                                   // 5. E: Стан реалізації
      '',                                               // 6. F: Строки (початок – завершення) — не заповнюється
      'USD',                                            // 7. G: Валюта
      needTotalThousands(need),                          // 8. H: Загальна потреба, тис. (з БД)
      EM_DASH,                                          // 9. I: Забезпечено, тис.
      EM_DASH,                                          // 10. J: Джерело фінансування / партнер
      '',                                               // 11. K: Що змінилося, результати, коментар
      resolveEnterpriseRegion(ent, need),               // 12. L: Регіон
      justification,                                    // 13. M: Обґрунтування потреби
      EM_DASH,                                          // 14. N: Попередні домовленості
      buildExpectedResult(need)                         // 15. O: Очікуваний результат
    ];
  }

  function cloneCellStyle(src, dst) {
    if (src.style) dst.style = JSON.parse(JSON.stringify(src.style));
    if (src.numFmt) dst.numFmt = src.numFmt;
  }

  /**
   * Увімкнути перенесення тексту та підібрати висоту рядків під вміст.
   * Ширину колонок НЕ змінює.
   * @param {Object} ws - ExcelJS worksheet
   * @param {number} startRow - перший рядок даних (1-based)
   * @param {number} rowCount - кількість рядків даних
   * @param {number} [colCount=15]
   */
  function applyWrapAndAutoRowHeight(ws, startRow, rowCount, colCount) {
    if (!ws || !rowCount || rowCount <= 0) return;
    const cols = colCount || 15;
    const LINE_PX = 15; // приблизно 1 рядок тексту (pt)
    const MIN_H = 18;
    const MAX_H = 180;
    const PAD = 6;

    // Ширини колонок (символів) — беремо з аркуша, без змін
    const colWidths = [];
    for (let c = 1; c <= cols; c++) {
      const col = ws.getColumn(c);
      const w = col && col.width ? Number(col.width) : 12;
      colWidths[c] = Math.max(4, w);
    }

    for (let i = 0; i < rowCount; i++) {
      const r = ws.getRow(startRow + i);
      let maxLines = 1;

      for (let c = 1; c <= cols; c++) {
        const cell = r.getCell(c);
        // Перенесення тексту, не чіпаючи горизонтальне вирівнювання
        const prev = cell.alignment || {};
        cell.alignment = {
          horizontal: prev.horizontal || 'left',
          vertical: 'top',
          wrapText: true,
          shrinkToFit: false
        };

        const raw = cell.value;
        const text = raw == null ? '' : String(typeof raw === 'object' && raw.text != null ? raw.text : raw);
        if (!text) continue;

        const widthChars = colWidths[c] || 12;
        // Приблизно 1 символ ≈ 1 одиниця ширини Excel; враховуємо явні \n
        const paragraphs = text.split(/\r?\n/);
        let lines = 0;
        paragraphs.forEach(p => {
          const len = p.length || 1;
          lines += Math.max(1, Math.ceil(len / Math.max(1, widthChars * 0.95)));
        });
        if (lines > maxLines) maxLines = lines;
      }

      const height = Math.min(MAX_H, Math.max(MIN_H, maxLines * LINE_PX + PAD));
      r.height = height;
    }
  }

  function setMetaCellValue(ws, rowNum, value) {
    if (!value) return;
    const bCell = ws.getCell(rowNum, 2);
    // Якщо в оригінальному шаблоні A4:B4 об'єднані, значення пишемо в C4
    const targetCol = (bCell.isMerged && bCell.master && bCell.master.address === ws.getCell(rowNum, 1).address) ? 3 : 2;
    ws.getCell(rowNum, targetCol).value = value;
  }

  async function tryLoadTemplateWorkbook() {
    if (typeof fetch !== 'function' || location.protocol === 'file:') return null;
    try {
      const res = await fetch(TEMPLATE_PATH, { cache: 'no-store' });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buf);
      return wb;
    } catch (_) {
      return null;
    }
  }

  function fillTemplateWorksheet(ws, rowsData, meta) {
    setMetaCellValue(ws, 4, meta.department);
    setMetaCellValue(ws, 5, meta.responsible);
    setMetaCellValue(ws, 6, meta.dateStr);

    const startRow = 9;
    const templateSlots = 16; // рядки 9..24 у шаблоні, підвал починається з рядка 25
    const extra = Math.max(0, rowsData.length - templateSlots);

    if (extra > 0) {
      // Зберігаємо тексти підвалу з рядків 25 та 26 і знімаємо з них merge перед зсувом
      const f1Text = ws.getCell(25, 1).value;
      const f2Text = ws.getCell(26, 1).value;
      [25, 26].forEach(r => {
        try { ws.unMergeCells(r, 1, r, 15); } catch (_) {}
      });

      const emptyRows = Array.from({ length: extra }, () => Array(15).fill(null));
      ws.spliceRows(25, 0, ...emptyRows);

      // Копіюємо форматування рядка 9 у новостворені рядки
      const refRow = ws.getRow(startRow);
      for (let idx = 0; idx < extra; idx++) {
        const targetRowNum = 25 + idx;
        const targetRow = ws.getRow(targetRowNum);
        if (refRow.height) targetRow.height = refRow.height;
        for (let c = 1; c <= 15; c++) {
          cloneCellStyle(refRow.getCell(c), targetRow.getCell(c));
        }
      }

      // Відновлюємо об'єднання та тексти підвалу на нових позиціях
      const newF1 = 25 + extra;
      const newF2 = 26 + extra;
      ws.getCell(newF1, 1).value = f1Text;
      ws.getCell(newF2, 1).value = f2Text;
      try { ws.mergeCells(newF1, 1, newF1, 15); } catch (_) {}
      try { ws.mergeCells(newF2, 1, newF2, 15); } catch (_) {}
    }

    // Еталон стилю — перший рядок даних шаблону (рядок 9).
    // Деякі останні слоти шаблону (напр. 24) можуть втрачати border після spliceRows.
    const styleRef = ws.getRow(startRow);
    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    // Записуємо рядки даних у 9..9+rowsData.length-1 і вирівнюємо форматування
    rowsData.forEach((vals, idx) => {
      const r = ws.getRow(startRow + idx);
      vals.forEach((v, colIdx) => {
        const col = colIdx + 1;
        const cell = r.getCell(col);
        const refCell = styleRef.getCell(col);
        // Копіюємо стиль з еталону (border, numFmt, font, fill)
        cloneCellStyle(refCell, cell);
        // Гарантуємо рамку, навіть якщо в еталоні/шаблоні її немає
        if (!cell.border || !cell.border.top || !cell.border.top.style) {
          cell.border = thinBorder;
        }
        cell.value = v;
      });
    });

    // Перенесення тексту + автовисота рядків (ширину колонок не змінюємо)
    applyWrapAndAutoRowHeight(ws, startRow, rowsData.length, 15);
  }

  function buildWorkbookFromScratch(rowsData, meta) {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'NeedsList';
    wb.created = new Date();

    const ws = wb.addWorksheet('Проєкти');
    const widths = [16, 36, 28, 30, 18, 22, 10, 18, 16, 26, 28, 24, 42, 22, 42];
    ws.columns = widths.map(w => ({ width: w }));

    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    ws.mergeCells('A1:O1');
    const c1 = ws.getCell('A1');
    c1.value = 'Портал проєктів: зміни та нові проєкти';
    c1.font = { name: 'Calibri', size: 14, bold: true };
    c1.alignment = { vertical: 'middle', horizontal: 'left' };
    ws.getRow(1).height = 24;

    ws.mergeCells('A2:O2');
    const c2 = ws.getCell('A2');
    c2.value = 'Вносьте лише нові проєкти та проєкти, у яких є зміни. Для змін досить назви й того, що змінилося. Чотири останні стовпці – лише для нових. Суми – у тисячах одиниць валюти.';
    c2.font = { name: 'Calibri', size: 10, italic: true };
    c2.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    ws.getRow(2).height = 28;

    const metaRows = [
      [4, 'Структурний підрозділ:', meta.department],
      [5, 'Відповідальна особа:', meta.responsible],
      [6, 'Дата подання:', meta.dateStr]
    ];
    metaRows.forEach(([rowNum, label, val]) => {
      const lblCell = ws.getCell(rowNum, 1);
      lblCell.value = label;
      lblCell.font = { name: 'Calibri', size: 11, bold: true };
      ws.mergeCells(rowNum, 2, rowNum, 15);
      const valCell = ws.getCell(rowNum, 2);
      valCell.value = val || '';
      valCell.font = { name: 'Calibri', size: 11 };
    });

    const headers = [
      'Новий чи зміни',
      'Назва проєкту (наявного – як на порталі)',
      'Напрям',
      'Виконавець',
      'Стан реалізації',
      'Строки (початок – завершення)',
      'Валюта',
      'Загальна потреба, тис.',
      'Забезпечено, тис.',
      'Джерело фінансування / партнер',
      'Що змінилося, результати, коментар',
      'Регіон',
      'Обґрунтування потреби',
      'Попередні домовленості',
      'Очікуваний результат'
    ];

    const hr = ws.getRow(8);
    hr.height = 36;
    headers.forEach((h, i) => {
      const cell = hr.getCell(i + 1);
      cell.value = h;
      cell.font = { name: 'Calibri', size: 10, bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: i >= 11 ? 'FFEDEDED' : 'FFD9D9D9' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.border = thinBorder;
    });

    const totalSlots = Math.max(16, rowsData.length);
    const centeredCols = new Set([1, 5, 6, 7, 8, 9, 10, 14]);
    for (let i = 0; i < totalSlots; i++) {
      const vals = rowsData[i] || Array(15).fill('');
      const r = ws.getRow(9 + i);
      for (let col = 1; col <= 15; col++) {
        const cell = r.getCell(col);
        cell.value = vals[col - 1] ?? '';
        cell.font = { name: 'Calibri', size: 10 };
        cell.border = thinBorder;
        cell.alignment = {
          vertical: 'top',
          horizontal: centeredCols.has(col) ? 'center' : 'left',
          wrapText: true
        };
      }
    }
    // Автовисота лише для заповнених рядків даних
    applyWrapAndAutoRowHeight(ws, 9, rowsData.length, 15);

    const f1Row = 9 + totalSlots;
    const f2Row = 10 + totalSlots;
    ws.mergeCells(f1Row, 1, f1Row, 15);
    ws.getCell(f1Row, 1).value = 'По інших проєктах підрозділу – без змін. Якщо таблицю не заповнено, змін немає.';
    ws.getCell(f1Row, 1).font = { name: 'Calibri', size: 10, italic: true };

    ws.mergeCells(f2Row, 1, f2Row, 15);
    ws.getCell(f2Row, 1).value = 'Подана інформація не містить відомостей з обмеженим доступом і може бути оприлюднена.';
    ws.getCell(f2Row, 1).font = { name: 'Calibri', size: 10, bold: true };

    ws.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    return wb;
  }

  /** Fill «Угоди» sheet (headers at row 4, data from row 5, footer ~21–22) */
  function fillAgreementsWorksheet(ws, rowsData) {
    if (!ws || !Array.isArray(rowsData) || !rowsData.length) return;
    const startRow = 5;
    const templateSlots = 16; // rows 5..20
    const extra = Math.max(0, rowsData.length - templateSlots);

    if (extra > 0) {
      const f1Text = ws.getCell(21, 1).value;
      const f2Text = ws.getCell(22, 1).value;
      [21, 22].forEach(r => {
        try { ws.unMergeCells(r, 1, r, 15); } catch (_) {}
      });
      const emptyRows = Array.from({ length: extra }, () => Array(15).fill(null));
      ws.spliceRows(21, 0, ...emptyRows);
      const refRow = ws.getRow(startRow);
      for (let idx = 0; idx < extra; idx++) {
        const targetRowNum = 21 + idx;
        const targetRow = ws.getRow(targetRowNum);
        if (refRow.height) targetRow.height = refRow.height;
        for (let c = 1; c <= 15; c++) {
          cloneCellStyle(refRow.getCell(c), targetRow.getCell(c));
        }
      }
      const newF1 = 21 + extra;
      const newF2 = 22 + extra;
      ws.getCell(newF1, 1).value = f1Text;
      ws.getCell(newF2, 1).value = f2Text;
      try { ws.mergeCells(newF1, 1, newF1, 15); } catch (_) {}
      try { ws.mergeCells(newF2, 1, newF2, 15); } catch (_) {}
    }

    const styleRef = ws.getRow(startRow);
    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    rowsData.forEach((vals, idx) => {
      const r = ws.getRow(startRow + idx);
      vals.forEach((v, colIdx) => {
        const col = colIdx + 1;
        const cell = r.getCell(col);
        cloneCellStyle(styleRef.getCell(col), cell);
        if (!cell.border || !cell.border.top || !cell.border.top.style) {
          cell.border = thinBorder;
        }
        cell.value = v;
      });
    });

    // Перенесення тексту + автовисота рядків (ширину колонок не змінюємо)
    applyWrapAndAutoRowHeight(ws, startRow, rowsData.length, 15);
  }

  /**
   * Export form Excel (Проєкти + optionally Угоди).
   * @param {Array} chosenNeeds - needs objects OR pre-mapped project row arrays
   * @param {Array} enterprisesList - enterprises for mapping
   * @param {Object} options - {
   *   department, responsible, dateStr,
   *   preMapped: true,
   *   agreementRows: Array of 15-cell arrays for «Угоди»
   * }
   */
  async function exportNeedsFormExcel(chosenNeeds, enterprisesList, options) {
    const notify = (msg, type) => {
      if (typeof global.toast === 'function') global.toast(msg, type);
      else alert(msg);
    };

    const opts = options || {};
    const agreementRows = Array.isArray(opts.agreementRows)
      ? opts.agreementRows.map(r => (Array.isArray(r) ? r.slice(0, 15) : Array(15).fill('')))
      : [];

    let rowsData = [];
    if (opts.preMapped) {
      if (Array.isArray(chosenNeeds) && chosenNeeds.length) {
        rowsData = chosenNeeds.map(row => Array.isArray(row) ? row.slice(0, 15) : mapNeedToFormRow(row, {}));
      }
    } else {
      if (!Array.isArray(chosenNeeds) || !chosenNeeds.length) {
        if (!agreementRows.length) {
          notify('Позначте галочками хоча б одну потребу або додайте рядки угод.', 'warn');
          return;
        }
      } else {
        const entMap = Object.fromEntries((enterprisesList || []).map(e => [String(e.id), e]));
        rowsData = chosenNeeds.map(n => mapNeedToFormRow(n, entMap));
      }
    }

    if (!rowsData.length && !agreementRows.length) {
      notify('Немає рядків для експорту (ні проєктів, ні угод).', 'warn');
      return;
    }

    const meta = {
      department: opts.department || DEPARTMENT_DEFAULT,
      responsible: opts.responsible || '',
      dateStr: opts.dateStr || new Date().toLocaleDateString('uk-UA')
    };

    const stamp = new Date().toISOString().slice(0, 10);
    const filename = 'Forma_proekty_' + stamp + '.xlsx';

    if (typeof global.ExcelJS !== 'undefined') {
      let wb = await tryLoadTemplateWorkbook();
      if (wb) {
        if (rowsData.length) {
          const ws = wb.getWorksheet('Проєкти') || wb.worksheets[0];
          fillTemplateWorksheet(ws, rowsData, meta);
        }
        if (agreementRows.length) {
          const wsA = wb.getWorksheet('Угоди');
          if (wsA) fillAgreementsWorksheet(wsA, agreementRows);
        }
      } else {
        wb = buildWorkbookFromScratch(rowsData.length ? rowsData : [Array(15).fill('')], meta);
      }
      const buf = await wb.xlsx.writeBuffer();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      const parts = [];
      if (rowsData.length) parts.push(rowsData.length + ' проєкт(ів)');
      if (agreementRows.length) parts.push(agreementRows.length + ' угод(и)');
      notify('Документ Форми сформовано (' + parts.join(', ') + ')', 'success');
      return;
    }

    if (typeof global.XLSX !== 'undefined') {
      const header = global.FORMA_HEADERS || [];
      const padCount = Math.max(0, 16 - rowsData.length);
      const emptyPad = Array.from({ length: padCount }, () => Array(15).fill(''));
      const aoa = [
        ['Портал проєктів: зміни та нові проєкти'],
        ['Вносьте лише нові проєкти та проєкти, у яких є зміни.'],
        [],
        ['Структурний підрозділ:', meta.department],
        ['Відповідальна особа:', meta.responsible],
        ['Дата подання:', meta.dateStr],
        [],
        header,
        ...rowsData,
        ...emptyPad,
        ['По інших проєктах підрозділу – без змін. Якщо таблицю не заповнено, змін немає.'],
        ['Подана інформація не містить відомостей з обмеженим доступом і може бути оприлюднена.']
      ];
      const wb = global.XLSX.utils.book_new();
      global.XLSX.utils.book_append_sheet(wb, global.XLSX.utils.aoa_to_sheet(aoa), 'Проєкти');
      if (agreementRows.length) {
        const ah = global.UGOODY_HEADERS || [];
        const aoaA = [ah, ...agreementRows];
        global.XLSX.utils.book_append_sheet(wb, global.XLSX.utils.aoa_to_sheet(aoaA), 'Угоди');
      }
      global.XLSX.writeFile(wb, filename);
      notify('Документ Форми сформовано', 'success');
      return;
    }

    notify('Бібліотека Excel недоступна.', 'error');
  }

  global.exportNeedsFormExcel = exportNeedsFormExcel;
  global.mapNeedToFormRow = mapNeedToFormRow;
  global.resolveEnterpriseRegion = resolveEnterpriseRegion;
  global.buildExpectedResultFromJustification = buildExpectedResult;
  global.FORMA_HEADERS = [
    'Новий чи зміни',
    'Назва проєкту (наявного – як на порталі)',
    'Напрям',
    'Виконавець',
    'Стан реалізації',
    'Строки (початок – завершення)',
    'Валюта',
    'Загальна потреба, тис.',
    'Забезпечено, тис.',
    'Джерело фінансування / партнер',
    'Що змінилося, результати, коментар',
    'Регіон',
    'Обґрунтування потреби',
    'Попередні домовленості',
    'Очікуваний результат'
  ];
  global.UGOODY_HEADERS = [
    'Нова чи зміни',
    'Назва проєкту (наявного – як на порталі)',
    'Напрям',
    'Виконавець',
    'Фінансовий партнер',
    'Тип допомоги',
    'Дата підписання',
    'Валюта',
    'Сума угоди, млн',
    'Вибірка, млн',
    'Бюджетна програма',
    'План на поточний рік, тис. грн',
    'Касові видатки, тис. грн',
    'Вибірка та видатки станом на',
    'Що змінилося, примітки'
  ];
  global.FORMA_DIRECTION_DEFAULT = 'Морські порти та водні шляхи';
  global.FORMA_DIRECTIONS = [
    'Автомобільні дороги та мости',
    'Залізниця',
    'Морські порти та водні шляхи',
    'Авіація',
    'Пункти пропуску',
    'Міський громадський транспорт',
    'Водопостачання та водовідведення',
    'Теплопостачання та енергостійкість',
    'Благоустрій, відходи, укриття',
    'Поштовий зв’язок',
    'Цифровізація',
    'Житло',
    'Інше'
  ];
  global.UGOODY_AID_TYPES = [
    'Грант',
    'Кредит',
    'Технічна допомога',
    'Змішане фінансування',
    'Інше'
  ];
})(window);
