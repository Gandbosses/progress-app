(function () {
  const ACCOUNTS_KEY = 'progress_v3_accounts';
  const SESSION_KEY = 'progress_v3_session';
  const PREFS_KEY = 'progress_v3_prefs';

  /* ===================== HELPERS & I18N ===================== */
  const G = window.PROGRESS_GAME;
  let prefs = loadJSON(PREFS_KEY, { theme: 'dark', lang: 'ru' });
  let accounts = loadJSON(ACCOUNTS_KEY, {});
  let session = loadJSON(SESSION_KEY, { email: null, authMode: 'login', pendingOnb: null });
  let shopPreview = null; // { cat, id } for Live Preview in Shop

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
      return structuredClone(fallback);
    }
  }
  function saveAll() {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function L() {
    return window.PROGRESS_I18N[prefs.lang] || window.PROGRESS_I18N.kk;
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function initials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'P';
    const parts = clean.split(/\s+/);
    return parts.length > 1
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : clean[0].toUpperCase();
  }

  function makeSvgAvatar(bg1, bg2, innerSvg) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/>${innerSvg}</svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const AVATAR_PRESETS = [
    {
      id: 'preset:astro',
      label: 'Astro',
      src: makeSvgAvatar('#5B21B6', '#A855F7', '<circle cx="60" cy="56" r="30" fill="#fff"/><rect x="38" y="44" width="44" height="24" rx="12" fill="#1E1B4B"/><circle cx="50" cy="54" r="3.5" fill="#A855F7"/><circle cx="70" cy="54" r="3.5" fill="#38BDF8"/><path d="M34 98c4-14 15-20 26-20s22 6 26 20" fill="#fff"/>'),
    },
    {
      id: 'preset:cat',
      label: 'Cat',
      src: makeSvgAvatar('#7C3AED', '#EC4899', '<polygon points="32,52 38,24 54,42" fill="#fff"/><polygon points="88,52 82,24 66,42" fill="#fff"/><circle cx="60" cy="64" r="28" fill="#fff"/><circle cx="50" cy="60" r="4" fill="#1F2937"/><circle cx="70" cy="60" r="4" fill="#1F2937"/><polygon points="56,68 64,68 60,73" fill="#EC4899"/><path d="M52 76q8 6 16 0" stroke="#1F2937" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    },
    {
      id: 'preset:fox',
      label: 'Fox',
      src: makeSvgAvatar('#EA580C', '#9333EA', '<polygon points="28,50 38,22 56,44" fill="#FDBA74"/><polygon points="92,50 82,22 64,44" fill="#FDBA74"/><circle cx="60" cy="66" r="28" fill="#FFF7ED"/><path d="M34 56c10 0 18 8 26 20 8-12 16-20 26-20-2-14-13-22-26-22S36 42 34 56z" fill="#FB923C"/><circle cx="49" cy="62" r="3.8" fill="#1F2937"/><circle cx="71" cy="62" r="3.8" fill="#1F2937"/><circle cx="60" cy="76" r="4.5" fill="#1F2937"/>'),
    },
    {
      id: 'preset:owl',
      label: 'Owl',
      src: makeSvgAvatar('#312E81', '#7C3AED', '<circle cx="60" cy="64" r="30" fill="#E0E7FF"/><circle cx="48" cy="58" r="11" fill="#fff"/><circle cx="72" cy="58" r="11" fill="#fff"/><circle cx="48" cy="58" r="5" fill="#312E81"/><circle cx="72" cy="58" r="5" fill="#312E81"/><polygon points="55,68 65,68 60,77" fill="#F59E0B"/>'),
    },
    {
      id: 'preset:rocket',
      label: 'Rocket',
      src: makeSvgAvatar('#4C1D95', '#2563EB', '<path d="M60 22c14 12 18 30 14 48H46c-4-18 0-36 14-48z" fill="#fff"/><circle cx="60" cy="50" r="8" fill="#7C3AED"/><polygon points="45,58 32,74 46,70" fill="#F472B6"/><polygon points="75,58 88,74 74,70" fill="#F472B6"/><path d="M52 72l8 22 8-22z" fill="#FBBF24"/>'),
    },
    {
      id: 'preset:bolt',
      label: 'Energy',
      src: makeSvgAvatar('#111827', '#7C3AED', '<circle cx="60" cy="60" r="36" fill="rgba(255,255,255,0.12)"/><polygon points="66,22 36,64 58,64 52,98 84,54 62,54" fill="#FDE047"/>'),
    },
    {
      id: 'preset:lotus',
      label: 'Mind',
      src: makeSvgAvatar('#059669', '#6366F1', '<path d="M60 28c10 14 12 30 0 46-12-16-10-32 0-46z" fill="#fff"/><path d="M60 74c-16-4-28-16-28-30 14 2 24 12 28 30z" fill="#A7F3D0"/><path d="M60 74c16-4 28-16 28-30-14 2-24 12-28 30z" fill="#A7F3D0"/><rect x="38" y="80" width="44" height="6" rx="3" fill="#fff"/>'),
    },
    {
      id: 'preset:star',
      label: 'Star',
      src: makeSvgAvatar('#7C3AED', '#F59E0B', '<polygon points="60,22 70,46 96,48 76,65 82,90 60,76 38,90 44,65 24,48 50,46" fill="#FEF08A"/>'),
    },
  ];

  function resolveAvatarSrc(avatarVal) {
    if (!avatarVal) return null;
    if (avatarVal.startsWith('preset:')) {
      const found = AVATAR_PRESETS.find((p) => p.id === avatarVal);
      return found ? found.src : null;
    }
    if (avatarVal.startsWith('data:image/')) return avatarVal;
    return null;
  }

  function renderAvatarContent(user) {
    const src = resolveAvatarSrc(user?.avatar);
    if (src) return `<img class="avatar-img" src="${src}" alt="" />`;
    return esc(initials(user?.name));
  }

  function cropFileToAvatarDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Not an image'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read error'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image'));
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function formatToday() {
    const d = new Date();
    const dict = L();
    return `${d.getDate()} ${dict.months[d.getMonth()]}, ${dict.weekdays[d.getDay()]}`;
  }
  function catLabel(catKey) {
    const dict = L().categories;
    return dict[catKey] || catKey;
  }

  function formatFreezes(count) {
    const n = Math.max(0, Number(count) || 0);
    if (prefs.lang !== 'ru') return `${n} мұздату қолжетімді`;
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return `${n} заморозка доступна`;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} заморозки доступны`;
    return `${n} заморозок доступно`;
  }

  function formatTasksWord(count) {
    const n = Math.max(0, Number(count) || 0);
    if (prefs.lang !== 'ru') return 'тапсырма';
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'задача';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'задачи';
    return 'задач';
  }

  function timeToMinutes(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return 720;
    const h = Math.min(23, Math.max(0, parseInt(m[1], 10)));
    const mins = Math.min(59, Math.max(0, parseInt(m[2], 10)));
    return h * 60 + mins;
  }

  function minutesToTime(totalMins) {
    const clamped = Math.min(1439, Math.max(0, Math.round(totalMins)));
    const h = String(Math.floor(clamped / 60)).padStart(2, '0');
    const m = String(clamped % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  function toast(msg) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(msg)}</span><button type="button" class="toast-close-btn" data-dismiss-toast aria-label="Close">✕</button>`;
    stack.appendChild(el);
    setTimeout(() => {
      if (!el.isConnected) return;
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function showRebalanceSnackbar() {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    stack.querySelectorAll('.rebalance-snack').forEach((n) => n.remove());
    const ui = L().ui;
    const el = document.createElement('div');
    el.className = 'toast rebalance-snack';
    el.innerHTML = `
      <span style="flex:1">${esc(ui.rebalancedMsg)}</span>
      <button type="button" class="toast-undo-btn" id="undoRebalanceBtn">${esc(ui.undo)}</button>
      <button type="button" class="toast-close-btn" data-dismiss-toast aria-label="Close">✕</button>
    `;
    stack.appendChild(el);
    setTimeout(() => {
      if (!el.isConnected) return;
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 8000);
  }

  /* ===================== STARTER PLAN GENERATOR ===================== */
  function buildAccount({ name, email, password, areas = ['study', 'health', 'growth', 'mind'], dailyMins = 30 }) {
    const isRu = prefs.lang === 'ru';
    const has = (k) => areas.includes(k);
    const tasks = [];
    const habits = [];
    const goals = [];
    const courses = [];

    if (has('study')) {
      tasks.push(
        { id: 't1', title: isRu ? 'Урок английского языка B1' : 'Ағылшын тілінен B1 сабақ', category: 'study', time: '19:00', duration: 30, energy: 'medium', priority: true, overdue: false, done: false, notes: isRu ? 'Повторить активную лексику 4-го модуля и прослушать диалог.' : '4-модуль сөздігін қайталап, диалогты тыңдау.' },
        { id: 't2', title: isRu ? 'Проверить конспект по UX/UI' : 'UX/UI конспектісін тексеру', category: 'study', time: '11:00', duration: 35, energy: 'high', priority: true, overdue: false, done: false, notes: isRu ? 'Сверить цветовую контрастность и состояния компонентов.' : 'Компоненттердің күйлері мен түс контрастын тексеру.' }
      );
      habits.push({ id: 'h1', title: isRu ? `Учиться ${dailyMins} минут в день` : `Күніне ${dailyMins} минут оқу`, category: 'study', streak: 7, freezesLeft: 2, frozenToday: false, reminder: '19:00', days: [1, 1, 1, 1, 1, 0, 0] });
      goals.push({
        id: 'g1',
        title: isRu ? 'Английский язык · уровень B1' : 'Ағылшын тілі · B1 деңгейі',
        category: 'study',
        deadline: isRu ? '30 декабря' : '30 желтоқсан',
        linkedHabit: isRu ? `Учиться ${dailyMins} минут в день` : `Күніне ${dailyMins} минут оқу`,
        milestones: [
          { id: 'm1', title: isRu ? 'Завершить базовый грамматический блок' : 'Базалық грамматика блогын аяқтау', done: true },
          { id: 'm2', title: isRu ? 'Освоить 300 активных слов' : '300 белсенді сөзді меңгеру', done: true },
          { id: 'm3', title: isRu ? 'Пройти 5 разговорных практик' : '5 сөйлеу практикасынан өту', done: false },
        ],
      });
    }

    if (has('health')) {
      tasks.push(
        { id: 't3', title: isRu ? 'Прогулка на свежем воздухе 15 мин' : 'Таза ауада 15 минут серуендеу', category: 'health', time: '10:45', duration: 15, energy: 'low', priority: false, overdue: true, done: false, notes: isRu ? 'Короткая перезагрузка без телефона.' : 'Телефонсыз қысқа тынығу серуені.' },
        { id: 't4', title: isRu ? 'Утренняя вода и разминка' : 'Таңғы су және созылу жаттығуы', category: 'health', time: '08:30', duration: 15, energy: 'medium', priority: false, overdue: false, done: true, notes: '' }
      );
      habits.push({ id: 'h2', title: isRu ? 'Утренняя прогулка 15 мин' : 'Таңғы серуен 15 мин', category: 'health', streak: 5, freezesLeft: 2, frozenToday: true, reminder: '08:30', days: [1, 1, 1, 1, 2, 0, 0] });
    }

    if (has('growth')) {
      tasks.push(
        { id: 't5', title: isRu ? 'Обновить структуру портфолио' : 'Портфолио құрылымын жаңарту', category: 'growth', time: '14:00', duration: 45, energy: 'high', priority: true, overdue: true, done: false, notes: isRu ? 'Оформить кейс Progress с результатами тестирования.' : 'Progress кейсін тестілеу нәтижелерімен толықтыру.' },
        { id: 't6', title: isRu ? 'Прочитать 20 страниц книги' : 'Кітаптан 20 бет оқу', category: 'growth', time: '21:00', duration: 25, energy: 'low', priority: false, overdue: false, done: false, notes: isRu ? 'Записать одну главную мысль главы.' : 'Тараудан бір пайдалы ойды түртіп қою.' }
      );
      goals.push({
        id: 'g2',
        title: isRu ? 'Собрать сильное UX/UI портфолио' : 'Сапалы UX/UI портфолио жинау',
        category: 'growth',
        deadline: isRu ? '15 декабря' : '15 желтоқсан',
        linkedHabit: habits[0]?.title || (isRu ? 'Ежедневная практика' : 'Күнделікті тәжірибе'),
        milestones: [
          { id: 'm4', title: isRu ? 'Оформить дизайн-систему и токены' : 'Дизайн жүйесі мен токендерді рәсімдеу', done: true },
          { id: 'm5', title: isRu ? 'Запустить рабочий веб-продукт' : 'Жұмыс істейтін веб-өнімді іске қосу', done: false },
        ],
      });
    }

    if (has('mind') || habits.length < 2) {
      habits.push({ id: 'h3', title: isRu ? 'Цифровой детокс после 22:00' : '22:00-ден кейін цифрлық детокс', category: 'mind', streak: 4, freezesLeft: 1, frozenToday: false, reminder: '22:00', days: [1, 0, 1, 1, 1, 0, 0] });
    }

    if (!tasks.length) {
      tasks.push({ id: 't_def', title: isRu ? 'Определить главную задачу дня' : 'Бүгінгі басты тапсырманы белгілеу', category: 'mind', time: '10:00', duration: 20, energy: 'medium', priority: true, overdue: false, done: false, bucket: 'today', notes: '' });
    }
    tasks.forEach((t) => { if (!t.bucket) t.bucket = 'today'; });
    tasks.push(
      { id: 't_tmr1', title: isRu ? 'Подготовить тезисы к презентации' : 'Презентация тезистерін дайындау', category: 'study', time: '14:00', duration: 35, energy: 'high', priority: true, overdue: false, done: false, bucket: 'tomorrow', notes: '' },
      { id: 't_bkl1', title: isRu ? 'Разобрать сохранённые статьи по UX' : 'Сақталған UX мақалаларды қарап шығу', category: 'growth', time: '18:00', duration: 25, energy: 'low', priority: false, overdue: false, done: false, bucket: 'backlog', notes: '' }
    );

    courses.push(
      {
        id: 'c1',
        title: isRu ? 'Английский язык · B1' : 'Ағылшын тілі · B1',
        subtitle: isRu ? 'Практическая грамматика, аудирование и речь' : 'Практикалық грамматика, тыңдалым және сөйлеу',
        category: 'study',
        modules: [
          { id: 'cm1', title: isRu ? 'Модуль 1 · Знакомство и цели' : '1-модуль · Танысу және мақсаттар', mins: 15, done: true },
          { id: 'cm2', title: isRu ? 'Модуль 2 · Распорядок и привычки' : '2-модуль · Күн тәртібі мен әдеттер', mins: 20, done: true },
          { id: 'cm3', title: isRu ? 'Модуль 3 · Работа и учёба' : '3-модуль · Жұмыс және оқу', mins: 20, done: true },
          { id: 'cm4', title: isRu ? 'Модуль 4 · Повседневный диалог' : '4-модуль · Күнделікті әңгіме', mins: 20, done: false },
          { id: 'cm5', title: isRu ? 'Модуль 5 · Итоговая разговорная сессия' : '5-модуль · Қорытынды сөйлеу сессиясы', mins: 25, done: false },
        ],
      },
      {
        id: 'c2',
        title: isRu ? 'Основы UX/UI и Дизайн-систем' : 'UX/UI және Дизайн-жүйе негіздері',
        subtitle: isRu ? 'От исследований до рабочего цифрового продукта' : 'Зерттеуден жұмыс істейтін цифрлық өнімге дейін',
        category: 'growth',
        modules: [
          { id: 'ux1', title: isRu ? 'Урок 1 · Понимание пользователя и CJM' : '1-сабақ · Пайдаланушыны түсіну және CJM', mins: 15, done: true },
          { id: 'ux2', title: isRu ? 'Урок 2 · Токены, сетки и Auto Layout' : '2-сабақ · Токендер, торлар және Auto Layout', mins: 25, done: true },
          { id: 'ux3', title: isRu ? 'Урок 3 · Accessibility и UX-тестирование' : '3-сабақ · Қолжетімділік және UX-тестілеу', mins: 20, done: false },
          { id: 'ux4', title: isRu ? 'Урок 4 · Перенос прототипа в код' : '4-сабақ · Прототипті кодқа айналдыру', mins: 30, done: false },
        ],
      }
    );

    return {
      name,
      email,
      password,
      xp: 140,
      route: 'today',
      activeCourseId: 'c1',
      statsPeriod: 'week',
      energy: 'medium',
      filter: 'all',
      summaryOpen: false,
      dailyWin: '',
      rebalanced: false,
      prevSnapshot: null,
      studyMinutesWeek: 115,
      studySessionsWeek: 4,
      weekBars: [35, 50, 25, 60, 45, 20, 30],
      monthBars: [180, 240, 210, 295],
      settings: {
        reminderOn: true,
        reminderTime: '19:00',
        weeklyReport: true,
      },
      tasks,
      habits,
      goals,
      courses,
      timeline: [
        { id: 's1', start: '09:00', end: '10:00', title: isRu ? 'Глубокая работа · Концентрация' : 'Терең жұмыс · Концентрация', meta: isRu ? 'Высокая энергия · 60 мин' : 'Жоғары энергия · 60 мин', status: 'default', energy: 'high' },
        { id: 's2', start: '11:00', end: '11:40', title: tasks[0]?.title || 'Фокус-сессия', meta: isRu ? 'Средняя энергия · 40 мин' : 'Орташа энергия · 40 мин', status: 'default', energy: 'medium' },
        { id: 's3', start: '13:30', end: '14:15', title: isRu ? 'Свободный слот · 45 мин' : 'Бос уақыт · 45 мин', meta: isRu ? 'Доступно для ИИ-распределения' : 'ЖИ орналастыра алады', status: 'free', energy: 'low' },
        { id: 's4', start: '14:00', end: '14:45', title: isRu ? 'Обновить структуру портфолио' : 'Портфолио құрылымын жаңарту', meta: isRu ? 'Пропущено · требуется перенос' : 'Өткізілді · қайта жоспарлау керек', status: 'overdue', energy: 'high' },
        { id: 's5', start: '16:30', end: '17:15', title: isRu ? 'Свободный слот · 45 мин' : 'Бос уақыт · 45 мин', meta: isRu ? 'Доступно для ИИ-распределения' : 'ЖИ орналастыра алады', status: 'free', energy: 'medium' },
      ],
    };
  }

  let lastDeletedTask = null;

  function ensureBacklogSeed(u) {
    if (!u || u._backlogSeeded) return u;
    const isRu = prefs.lang === 'ru';
    u.tasks.forEach((t) => { if (!t.bucket) t.bucket = 'today'; });
    if (!u.tasks.some((t) => t.bucket === 'tomorrow')) {
      u.tasks.push({ id: 't_tmr_' + Date.now(), title: isRu ? 'Подготовить тезисы к презентации' : 'Презентация тезистерін дайындау', category: 'study', time: '14:00', duration: 35, energy: 'high', priority: true, overdue: false, done: false, bucket: 'tomorrow', notes: '' });
    }
    if (!u.tasks.some((t) => t.bucket === 'backlog')) {
      u.tasks.push({ id: 't_bkl_' + Date.now(), title: isRu ? 'Разобрать сохранённые статьи по UX' : 'Сақталған UX мақалаларды қарап шығу', category: 'growth', time: '18:00', duration: 25, energy: 'low', priority: false, overdue: false, done: false, bucket: 'backlog', notes: '' });
    }
    u._backlogSeeded = true;
    saveAll();
    return u;
  }

  function showDeleteUndoSnackbar(title) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    stack.querySelectorAll('.del-snack').forEach((n) => n.remove());
    const ui = L().ui;
    const el = document.createElement('div');
    el.className = 'toast del-snack';
    el.innerHTML = `
      <span style="flex:1">${esc(ui.taskDeleted)}: «${esc(title.slice(0, 28))}»</span>
      <button type="button" class="toast-undo-btn" id="undoDeleteTaskBtn">${esc(ui.undo)}</button>
      <button type="button" class="toast-close-btn" data-dismiss-toast aria-label="Close">✕</button>
    `;
    stack.appendChild(el);
    setTimeout(() => {
      if (!el.isConnected) return;
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 6000);
  }

  function currentUser() {
    const u = session.email ? accounts[session.email] || null : null;
    if (!u) return null;
    ensureBacklogSeed(u);
    G.ensureGameFields(u, prefs.lang);
    return u;
  }

  function addXP(u, amount) {
    u.xp = (u.xp || 0) + amount;
  }

  /* ===================== FOCUS TIMER & WEB AUDIO ENGINE ===================== */
  let focusTimer = {
    totalSec: 20 * 60,
    leftSec: 20 * 60,
    running: false,
    paused: false,
    title: '',
    courseId: null,
    moduleId: null,
    taskId: null,
    ambientOn: false,
    intervalId: null,
  };

  let audioCtx = null;
  let noiseNode = null;
  let noiseGain = null;

  function setAmbientSound(enable) {
    focusTimer.ambientOn = enable;
    if (!enable) {
      if (noiseNode) {
        try { noiseNode.stop(); noiseNode.disconnect(); } catch {}
        noiseNode = null;
      }
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (noiseNode) return;
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 0.35; // warm soft brown noise
      }
      noiseNode = audioCtx.createBufferSource();
      noiseNode.buffer = buffer;
      noiseNode.loop = true;
      noiseGain = audioCtx.createGain();
      noiseGain.gain.value = 0.12;
      noiseNode.connect(noiseGain);
      noiseGain.connect(audioCtx.destination);
      noiseNode.start(0);
    } catch {}
  }

  function playChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.08, audioCtx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.12 + 0.5);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + i * 0.12);
        osc.stop(audioCtx.currentTime + i * 0.12 + 0.55);
      });
    } catch {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function startFocusSession({ title, mins = 20, courseId = null, moduleId = null, taskId = null }) {
    const u = currentUser();
    if (!u) return;
    clearInterval(focusTimer.intervalId);
    focusTimer.totalSec = mins * 60;
    focusTimer.leftSec = mins * 60;
    focusTimer.running = false;
    focusTimer.paused = false;
    focusTimer.title = title || (prefs.lang === 'ru' ? 'Фокус-сессия' : 'Фокус-сессия');
    focusTimer.courseId = courseId;
    focusTimer.moduleId = moduleId;
    focusTimer.taskId = taskId;
    u.route = 'focusSession';
    saveAll();
    render();
  }

  function toggleTimerRun() {
    if (focusTimer.running) {
      focusTimer.running = false;
      focusTimer.paused = true;
      clearInterval(focusTimer.intervalId);
      if (focusTimer.ambientOn) setAmbientSound(false);
    } else {
      focusTimer.running = true;
      focusTimer.paused = false;
      clearInterval(focusTimer.intervalId);
      focusTimer.intervalId = setInterval(() => {
        focusTimer.leftSec -= 1;
        updateTimerDOM();
        if (focusTimer.leftSec <= 0) {
          completeFocusSession();
        }
      }, 1000);
    }
    render();
  }

  function setTimerPreset(mins) {
    clearInterval(focusTimer.intervalId);
    focusTimer.running = false;
    focusTimer.paused = false;
    focusTimer.totalSec = mins * 60;
    focusTimer.leftSec = mins * 60;
    render();
  }

  function completeFocusSession() {
    clearInterval(focusTimer.intervalId);
    focusTimer.running = false;
    focusTimer.paused = false;
    setAmbientSound(false);
    playChime();
    const u = currentUser();
    if (!u) return;
    const minsEarned = Math.max(1, Math.round(focusTimer.totalSec / 60));
    const tk = G.todayKey();
    u.studyMinutesWeek = (u.studyMinutesWeek || 0) + minsEarned;
    u.studySessionsWeek = (u.studySessionsWeek || 0) + 1;
    u.totalFocusSessions = (u.totalFocusSessions || 0) + 1;
    u.dailyFocusByDate[tk] = (u.dailyFocusByDate[tk] || 0) + 1;
    u.weekBars[6] = (u.weekBars[6] || 20) + minsEarned;
    addXP(u, 25);
    u.coins = (u.coins || 0) + 15;

    if (focusTimer.courseId && focusTimer.moduleId) {
      const c = u.courses.find((x) => x.id === focusTimer.courseId);
      const m = c?.modules.find((x) => x.id === focusTimer.moduleId);
      if (m) m.done = true;
      u.route = 'courseDetail';
      u.activeCourseId = focusTimer.courseId;
    } else if (focusTimer.taskId) {
      const t = u.tasks.find((x) => x.id === focusTimer.taskId);
      if (t && !t.done) {
        t.done = true;
        t._grantedReward = { xp: 0, coins: 0, dateKey: tk, cat: t.category };
      }
      u.route = 'today';
    } else {
      u.route = 'learn';
    }
    focusTimer.leftSec = focusTimer.totalSec;
    toast(`+25 XP · +15 🪙 · +${minsEarned} ${L().ui.minUnit} ✓`);
    G.evaluateNewAchievements(u, prefs.lang, toast);
    saveAll();
    render();
  }

  function updateTimerDOM() {
    const pill = document.getElementById('focusMiniPill');
    const pillTxt = document.getElementById('focusMiniTime');
    if (pill && pillTxt) {
      const show = focusTimer.running || focusTimer.paused;
      pill.classList.toggle('hidden', !show);
      pillTxt.textContent = formatMMSS(focusTimer.leftSec);
    }
    const digits = document.getElementById('timerDigits');
    const ring = document.getElementById('timerRingFg');
    if (digits) digits.textContent = formatMMSS(focusTimer.leftSec);
    if (ring) {
      const C = 2 * Math.PI * 98;
      const ratio = focusTimer.totalSec ? focusTimer.leftSec / focusTimer.totalSec : 0;
      ring.style.strokeDashoffset = String(C * (1 - ratio));
    }
  }

  /* ===================== ANALYTICS & LIFE BALANCE ===================== */
  function getLifeBalance(u) {
    const scores = { study: 68, health: 64, growth: 62, mind: 72 };
    u.tasks.forEach((t) => {
      if (t.done && scores[t.category] !== undefined) scores[t.category] = Math.min(100, scores[t.category] + 8);
    });
    u.habits.forEach((h) => {
      const activeDays = h.days.filter((x) => x > 0).length;
      if (scores[h.category] !== undefined) scores[h.category] = Math.min(100, scores[h.category] + activeDays * 2);
    });
    u.goals.forEach((g) => {
      const done = g.milestones.filter((m) => m.done).length;
      if (scores[g.category] !== undefined && g.milestones.length) {
        scores[g.category] = Math.min(100, scores[g.category] + Math.round((done / g.milestones.length) * 12));
      }
    });
    const keys = ['study', 'health', 'growth', 'mind'];
    const entries = keys.map((k) => [k, catLabel(k), scores[k]]);
    const avg = Math.round(entries.reduce((a, [, , v]) => a + v, 0) / entries.length);
    return { entries, avg, scores };
  }

  function renderRadarSVG(scores) {
    // 4-axis diamond radar: Top=study, Right=health, Bottom=growth, Left=mind
    const cx = 170, cy = 122, R = 74;
    const pts = [
      [cx, cy - (R * scores.study) / 100],
      [cx + (R * scores.health) / 100, cy],
      [cx, cy + (R * scores.growth) / 100],
      [cx - (R * scores.mind) / 100, cy],
    ];
    const poly = pts.map((p) => p.join(',')).join(' ');
    const rings = [0.33, 0.66, 1].map((f) => {
      const r = R * f;
      return `<polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
    }).join('');
    return `
      <svg viewBox="0 0 340 244" style="width:100%;max-width:320px;margin:0 auto;display:block">
        ${rings}
        <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="var(--line)" stroke-width="1"/>
        <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="var(--line)" stroke-width="1"/>
        <polygon points="${poly}" fill="rgba(124,58,237,0.24)" stroke="var(--brand)" stroke-width="2.5"/>
        ${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--brand)"/>`).join('')}
        <text x="${cx}" y="26" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">${esc(catLabel('study'))} (${scores.study}%)</text>
        <text x="${cx + R + 8}" y="${cy - 3}" text-anchor="start" font-size="10" font-weight="600" fill="var(--ink)">${esc(catLabel('health'))}</text>
        <text x="${cx + R + 8}" y="${cy + 11}" text-anchor="start" font-size="10" font-weight="700" fill="var(--brandInk)">${scores.health}%</text>
        <text x="${cx}" y="224" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--ink)">${esc(catLabel('growth'))} (${scores.growth}%)</text>
        <text x="${cx - R - 8}" y="${cy - 3}" text-anchor="end" font-size="10" font-weight="600" fill="var(--ink)">${esc(catLabel('mind'))}</text>
        <text x="${cx - R - 8}" y="${cy + 11}" text-anchor="end" font-size="10" font-weight="700" fill="var(--brandInk)">${scores.mind}%</text>
      </svg>
    `;
  }

  /* ===================== AUTH & ONBOARDING RENDER ===================== */
  let onbSelected = ['study', 'health', 'growth'];
  let onbMins = 30;

  function renderAuthScreen(errMsg = '') {
    const dict = L();
    const a = dict.auth;
    const root = document.getElementById('authRoot');
    const isReg = session.authMode === 'register';
    const isOnb = session.authMode === 'onboarding';

    const topControls = `
      <div class="auth-top-controls">
        <button type="button" class="lang-btn" data-toggle-lang>${prefs.lang === 'kk' ? 'ҚАЗ / РУС' : 'РУС / ҚАЗ'}</button>
        <button type="button" class="lang-btn" data-toggle-theme>${prefs.theme === 'dark' ? '☀' : '☾'}</button>
      </div>
    `;

    let cardHTML = '';
    if (isOnb && session.pendingOnb) {
      cardHTML = `
        <div class="auth-card" style="max-width:520px">
          <div>
            <div class="greeting">${dict.hello}, ${esc(session.pendingOnb.name)}!</div>
            <h1 class="auth-title">${a.onbTitle}</h1>
            <p class="auth-sub">${a.onbSub}</p>
          </div>
          <div class="onb-grid">
            ${Object.entries(a.areas).map(([key, [ic, title, desc]]) => `
              <button type="button" class="onb-card ${onbSelected.includes(key) ? 'selected' : ''}" data-onb-area="${key}">
                <span class="onb-icon">${ic}</span>
                <span class="onb-title">${esc(title)}</span>
                <span class="onb-desc">${esc(desc)}</span>
              </button>
            `).join('')}
          </div>
          <div>
            <label class="field-label">${a.onbTimeLbl}</label>
            <div class="chips">
              ${[15, 20, 30, 45].map((m) => `
                <button type="button" class="chip ${onbMins === m ? 'active' : ''}" data-onb-mins="${m}">${m} ${dict.ui.minUnit}</button>
              `).join('')}
            </div>
          </div>
          <button type="button" class="btn btn-primary" id="finishOnbBtn">${a.onbStart}</button>
        </div>
      `;
    } else {
      const savedEmails = Object.keys(accounts);
      cardHTML = `
        <div class="auth-card">
          <div>
            <div style="font-size:18px;font-weight:700;color:var(--brand);margin-bottom:6px">↗ Progress</div>
            <h1 class="auth-title">${isReg ? a.regTitle : a.loginTitle}</h1>
            <p class="auth-sub">${isReg ? a.regSub : a.loginSub}</p>
          </div>

          ${errMsg ? `<div class="field-err" style="padding:10px 12px;border-radius:10px;background:var(--dangerSoft)">${esc(errMsg)}</div>` : ''}

          <form id="authForm" class="col-stack" novalidate>
            ${isReg ? `
              <div>
                <label class="field-label" for="authName">${a.nameLbl}</label>
                <input class="input" id="authName" type="text" placeholder="${esc(a.namePh)}" autocomplete="name" />
              </div>
            ` : ''}
            <div>
              <label class="field-label" for="authEmail">${a.emailLbl}</label>
              <input class="input" id="authEmail" type="email" placeholder="user@progress.kz" value="${!isReg && savedEmails[0] ? esc(savedEmails[0]) : ''}" autocomplete="email" />
            </div>
            <div>
              <label class="field-label" for="authPass">${a.passLbl}</label>
              <input class="input" id="authPass" type="password" placeholder="••••••••" autocomplete="current-password" />
            </div>
            <button type="submit" class="btn btn-primary">${isReg ? a.regBtn : a.loginBtn}</button>
          </form>

          <button type="button" class="btn btn-soft" id="demoLoginBtn">${a.demoBtn}</button>

          <div class="auth-switch-row">
            ${isReg ? `${a.hasAcc} <button type="button" class="link-btn" data-auth-mode="login">${a.loginLink}</button>`
                    : `${a.noAcc} <button type="button" class="link-btn" data-auth-mode="register">${a.createLink}</button>`}
          </div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="auth-brand-pane">
        <div>
          <div class="auth-logo">↗ Progress</div>
          <h2 class="auth-hero-title">${esc(a.heroTitle)}</h2>
          <p class="auth-hero-sub">${esc(a.heroSub)}</p>
          <div class="auth-steps">
            <div class="auth-step-pill">${esc(a.s1)}</div>
            <div class="auth-step-pill">${esc(a.s2)}</div>
            <div class="auth-step-pill">${esc(a.s3)}</div>
          </div>
        </div>
        <div style="font-size:12px;opacity:0.75">Progress · Web Platform</div>
      </div>
      <div class="auth-form-pane">
        ${topControls}
        ${cardHTML}
      </div>
    `;
  }

  /* ===================== APP VIEWS ===================== */
  function isTodayTask(t) {
    return (!t.bucket || t.bucket === 'today') || (t.overdue && !t.done);
  }

  function sortTaskList(list, u) {
    const mode = u.sortBy || 'smart';
    const eRank = { high: 3, medium: 2, low: 1 };
    return [...list].sort((a, b) => {
      if (Boolean(a.done) !== Boolean(b.done)) return a.done ? 1 : -1;
      if (mode === 'time') {
        return String(a.time || '23:59').localeCompare(String(b.time || '23:59'));
      }
      if (mode === 'priority') {
        const pDiff = (b.priority ? 1 : 0) - (a.priority ? 1 : 0);
        if (pDiff !== 0) return pDiff;
        return String(a.time || '23:59').localeCompare(String(b.time || '23:59'));
      }
      if (mode === 'energy') {
        const eDiff = (eRank[b.energy] || 2) - (eRank[a.energy] || 2);
        if (eDiff !== 0) return eDiff;
        return (b.priority ? 1 : 0) - (a.priority ? 1 : 0);
      }
      // 'smart' mode: matching energy badge first!
      const aBadgeMatch = !a.done && !a.overdue && a.energy === u.energy ? 1 : 0;
      const bBadgeMatch = !b.done && !b.overdue && b.energy === u.energy ? 1 : 0;
      if (aBadgeMatch !== bBadgeMatch) return bBadgeMatch - aBadgeMatch;
      const aMatch = !a.done && a.energy === u.energy ? 1 : 0;
      const bMatch = !b.done && b.energy === u.energy ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      const aOver = !a.done && a.overdue ? 1 : 0;
      const bOver = !b.done && b.overdue ? 1 : 0;
      if (aOver !== bOver) return bOver - aOver;
      return (b.priority ? 1 : 0) - (a.priority ? 1 : 0);
    });
  }

  function filterAndSearchTasks(pool, u) {
    const q = String(u.searchQuery || '').trim().toLowerCase();
    const filtered = pool.filter((t) => {
      if (u.filter === 'match' && !(t.energy === u.energy && !t.done)) return false;
      if (u.filter === 'priority' && !(t.priority && !t.done)) return false;
      if (u.filter === 'overdue' && !(t.overdue && !t.done)) return false;
      if (u.filter === 'done' && !t.done) return false;
      if (q) {
        const hay = `${t.title} ${catLabel(t.category)} ${t.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return sortTaskList(filtered, u);
  }

  function renderTaskCard(u, t, showMoveToday = false) {
    const dict = L();
    const ui = dict.ui;
    const eLabel = dict[t.energy] || dict.medium;
    const eBars = { low: 'b1', medium: 'b2', high: 'b3' }[t.energy] || 'b2';
    const isMatch = u.route === 'today' && t.energy === u.energy && !t.done;
    const cls = [
      'task-card',
      t.priority ? 'is-prio' : '',
      isMatch ? 'match' : '',
      t.overdue && !t.done ? 'overdue' : '',
      t.done ? 'done' : '',
    ].filter(Boolean).join(' ');
    const tagCls = t.overdue && !t.done ? 'tag tag-overdue tag-clickable' : (isMatch ? 'tag tag-match tag-clickable' : 'tag tag-clickable');
    const tagText = t.overdue && !t.done ? ui.overBadge : (isMatch ? ui.matchBadge : eLabel);

    return `
      <div class="${cls}">
        <button type="button" class="check-box" data-toggle-task="${t.id}" aria-label="Check">${t.done ? '✓' : ''}</button>
        <button type="button" class="prio-btn ${t.priority ? 'active' : ''}" data-toggle-prio="${t.id}" title="${esc(ui.prioTip)}">
          ${t.priority ? '★' : '☆'}
        </button>
        <div class="task-body" data-open-task="${t.id}">
          <div class="task-title">${esc(t.title)}</div>
          <div class="task-meta">◷ ${esc(catLabel(t.category))} · ${esc(t.time)} · ${t.duration} ${ui.minUnit}</div>
        </div>
        <button type="button" class="${tagCls}" data-cycle-energy="${t.id}" title="${esc(ui.cycleEnergyTip)}">
          ${!(t.overdue && !t.done) ? `<span class="bars ${eBars}"><i></i><i></i><i></i></span>` : ''}
          ${esc(tagText)}
        </button>
        <div class="task-actions">
          ${showMoveToday && !t.done ? `<button type="button" class="icon-action sun-action" title="${esc(ui.moveTodayTip)}" data-move-today="${t.id}">☀</button>` : ''}
          ${!t.done ? `<button type="button" class="icon-action" title="Focus" data-focus-task="${t.id}">▶</button>` : ''}
          <button type="button" class="icon-action" title="${esc(ui.edit)}" data-open-task="${t.id}">✎</button>
          <button type="button" class="icon-action del-action" title="${esc(ui.delete)}" data-quick-del-task="${t.id}">🗑</button>
        </div>
      </div>
    `;
  }

  let qaDraft = { category: null, energy: null, priority: false, bucket: null };

  function buildDailyTimeline(u) {
    const dict = L();
    const ui = dict.ui;
    const isRu = prefs.lang === 'ru';
    const todayTasks = u.tasks.filter(isTodayTask);

    const taskItems = todayTasks.map((t) => {
      const startStr = /^\d{2}:\d{2}$/.test(String(t.time || '')) ? t.time : '12:00';
      const startMin = timeToMinutes(startStr);
      const dur = Math.max(5, Math.min(240, Number(t.duration) || 30));
      const endMin = Math.min(1439, startMin + dur);
      const endStr = minutesToTime(endMin);
      const status = t.done ? 'done' : (t.overdue ? 'overdue' : (t.aiMovedFrom ? 'moved' : 'default'));

      let meta = `${catLabel(t.category)} · ${dict[t.energy] || dict.medium} · ${dur} ${ui.minUnit}`;
      if (t.done) {
        meta = isRu ? `Выполнено ✓ · ${dur} мин` : `Орындалды ✓ · ${dur} мин`;
      } else if (t.overdue) {
        meta = isRu ? `Просрочено · ${dur} мин` : `Кешікті · ${dur} мин`;
      } else if (t.aiMovedFrom) {
        meta = isRu
          ? `Перенесено с ${t.aiMovedFrom} · ${dur} мин`
          : `${t.aiMovedFrom}-дан ЖИ ауыстырды · ${dur} мин`;
      }

      return {
        type: 'task',
        taskId: t.id,
        start: startStr,
        end: endStr,
        startMin,
        endMin,
        dur,
        title: t.title,
        meta,
        status,
        done: Boolean(t.done),
      };
    });

    const candidates = todayTasks.length === 0
      ? [['09:30', 45], ['14:00', 45], ['18:30', 30]]
      : [['09:30', 45], ['12:30', 45], ['15:30', 45], ['17:30', 45], ['19:45', 30], ['21:30', 30]];
    const maxFree = todayTasks.length === 0 ? 3 : 2;
    const freeItems = [];

    for (const [candStart, candDur] of candidates) {
      if (freeItems.length >= maxFree) break;
      const sMin = timeToMinutes(candStart);
      const eMin = Math.min(1439, sMin + candDur);
      const overlaps = taskItems.some((it) => !(eMin <= it.startMin || sMin >= it.endMin));
      if (!overlaps) {
        freeItems.push({
          type: 'free',
          start: candStart,
          end: minutesToTime(eMin),
          startMin: sMin,
          endMin: eMin,
          dur: candDur,
          title: `${ui.freeSlotTitle} · ${candDur} ${ui.minUnit}`,
          meta: ui.freeSlotMeta,
          status: 'free',
        });
      }
    }

    if (!freeItems.length && taskItems.length) {
      const lastEnd = Math.max(...taskItems.map((it) => it.endMin));
      const nextStart = Math.min(1380, Math.ceil((lastEnd + 15) / 15) * 15);
      const dur = 30;
      freeItems.push({
        type: 'free',
        start: minutesToTime(nextStart),
        end: minutesToTime(nextStart + dur),
        startMin: nextStart,
        endMin: nextStart + dur,
        dur,
        title: `${ui.freeSlotTitle} · ${dur} ${ui.minUnit}`,
        meta: ui.freeSlotMeta,
        status: 'free',
      });
    }

    return [...taskItems, ...freeItems].sort((a, b) => (
      a.startMin - b.startMin || (a.type === 'task' ? -1 : 1)
    ));
  }

  function renderQuickChipsInner(raw = '') {
    const dict = L();
    const ui = dict.ui;
    const u = currentUser();
    const defBucket = u?.route === 'tasks' ? 'backlog' : 'today';
    const hasText = Boolean(String(raw || '').trim());
    const parsed = hasText ? parseSmartTask(raw, defBucket) : null;

    const activeCat = parsed?.explicitCat ? parsed.category : qaDraft.category;
    const activeEnergy = parsed?.explicitEnergy ? parsed.energy : qaDraft.energy;
    const activePrio = Boolean(parsed?.explicitPrio || qaDraft.priority);
    const activeTomorrow = parsed?.explicitBucket ? parsed.bucket === 'tomorrow' : qaDraft.bucket === 'tomorrow';

    const cats = [
      ['study', ui.qaCatStudy],
      ['health', ui.qaCatHealth],
      ['growth', ui.qaCatGrowth],
      ['mind', ui.qaCatMind],
    ];
    const energies = [
      ['low', dict.low],
      ['medium', dict.medium],
      ['high', dict.high],
    ];

    const extraChips = [];
    if (parsed?.explicitTime) extraChips.push(`<span class="q-chip">◷ ${esc(parsed.time)}</span>`);
    if (parsed?.explicitDur) extraChips.push(`<span class="q-chip">⏱ ${parsed.duration} ${esc(ui.minUnit)}</span>`);

    return `
      ${cats.map(([k, lbl]) => `
        <button type="button" class="qa-pill ${activeCat === k ? 'active' : ''}" data-qa-cat="${k}">${esc(lbl)}</button>
      `).join('')}
      ${energies.map(([k, lbl]) => `
        <button type="button" class="qa-pill ${activeEnergy === k ? 'active' : ''}" data-qa-energy="${k}">⚡ ${esc(lbl)}</button>
      `).join('')}
      <button type="button" class="qa-pill prio ${activePrio ? 'active' : ''}" data-qa-prio>${esc(ui.qaPrio)}</button>
      <button type="button" class="qa-pill ${activeTomorrow ? 'active' : ''}" data-qa-tomorrow>${esc(ui.qaTomorrow)}</button>
      ${extraChips.join('')}
    `;
  }

  function hasQuickDraft(raw = '') {
    return Boolean(String(raw || '').trim() || qaDraft.category || qaDraft.energy || qaDraft.priority || qaDraft.bucket);
  }

  function renderSmartQuickAdd() {
    const ui = L().ui;
    return `
      <div class="quick-wrap ${hasQuickDraft('') ? 'has-draft' : ''}" id="quickWrap">
        <form class="quick-add" id="quickAddForm">
          <input type="text" id="quickAddInput" placeholder="${esc(ui.quickPh)}" autocomplete="off" />
          <button type="button" class="quick-detail-btn" id="openTaskModalBtn" title="${esc(ui.detailFormTip || ui.addTask)}" aria-label="${esc(ui.detailFormTip || ui.addTask)}">⚙</button>
          <button type="submit" class="btn btn-primary btn-sm">${esc(ui.quickBtn)}</button>
        </form>
        <div class="quick-chips-bar" id="quickChipsBar">
          ${renderQuickChipsInner('')}
        </div>
      </div>
    `;
  }

  function renderListToolbar(u) {
    const ui = L().ui;
    const curSort = u.sortBy || 'smart';
    return `
      <div class="list-toolbar">
        <div class="search-box">
          <span style="font-size:12px;color:var(--muted)">🔍</span>
          <input type="search" id="taskSearchInput" value="${esc(u.searchQuery || '')}" placeholder="${esc(ui.searchPh)}" />
        </div>
        <select class="sort-select" id="taskSortSelect" aria-label="Sort">
          <option value="smart" ${curSort === 'smart' ? 'selected' : ''}>${esc(ui.sortSmart)}</option>
          <option value="time" ${curSort === 'time' ? 'selected' : ''}>${esc(ui.sortTime)}</option>
          <option value="priority" ${curSort === 'priority' ? 'selected' : ''}>${esc(ui.sortPrio)}</option>
          <option value="energy" ${curSort === 'energy' ? 'selected' : ''}>${esc(ui.sortEnergy)}</option>
        </select>
      </div>
    `;
  }

  function renderFilterRow(u, pool) {
    const ui = L().ui;
    const chips = [
      ['all', ui.fAll, pool.length],
      ['match', ui.fMatch, pool.filter((t) => t.energy === u.energy && !t.done).length],
      ['priority', ui.fPrio, pool.filter((t) => t.priority && !t.done).length],
      ['overdue', ui.fOver, pool.filter((t) => t.overdue && !t.done).length],
      ['done', ui.fDone, pool.filter((t) => t.done).length],
    ];
    return `
      <div class="filter-row">
        <div class="chips">
          ${chips.map(([id, lbl, cnt]) => `
            <button type="button" class="chip ${u.filter === id ? 'active' : ''}" data-filter="${id}">
              ${esc(lbl)} <span class="chip-cnt">${cnt}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderZeroTasksEmptyState(isBacklog = false) {
    const ui = L().ui;
    const title = isBacklog ? ui.noTasksBacklogTitle : ui.noTasksTitle;
    const sub = isBacklog ? ui.noTasksBacklogSub : ui.noTasksSub;
    return `
      <div class="empty-state">
        <div class="empty-icon">☀</div>
        <div style="font-size:16px;font-weight:700">${esc(title)}</div>
        <div style="font-size:13px;color:var(--muted);max-width:390px">${esc(sub)}</div>
        <div class="empty-templates">
          <button type="button" class="chip tpl-chip" data-add-template="study">${esc(ui.tplStudy)}</button>
          <button type="button" class="chip tpl-chip" data-add-template="health">${esc(ui.tplHealth)}</button>
          <button type="button" class="chip tpl-chip" data-add-template="focus">${esc(ui.tplFocus)}</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-open-new-task>${esc(ui.addTask)}</button>
      </div>
    `;
  }

  function renderTodayTasksResults(u) {
    const ui = L().ui;
    const pool = u.tasks.filter(isTodayTask);
    if (!pool.length) {
      return renderZeroTasksEmptyState(false);
    }
    const list = filterAndSearchTasks(pool, u);
    if (!list.length) {
      return `
        <div class="empty-state">
          <div class="empty-icon">✦</div>
          <div style="font-size:16px;font-weight:600">${esc(ui.emptyTitle)}</div>
          <div style="font-size:13px;color:var(--muted);max-width:360px">${esc(ui.emptySub)}</div>
          <button type="button" class="btn btn-primary btn-sm" data-reset-filters>${esc(ui.showAll)} (${pool.length})</button>
        </div>
      `;
    }
    return list.map((t) => renderTaskCard(u, t, false)).join('');
  }

  function renderBacklogGroupedResults(u) {
    const ui = L().ui;
    if (!u.tasks.length) {
      return renderZeroTasksEmptyState(true);
    }
    const list = filterAndSearchTasks(u.tasks, u);
    if (!list.length) {
      return `
        <div class="empty-state">
          <div class="empty-icon">✦</div>
          <div style="font-size:16px;font-weight:600">${esc(ui.emptyTitle)}</div>
          <div style="font-size:13px;color:var(--muted);max-width:360px">${esc(ui.emptySub)}</div>
          <button type="button" class="btn btn-primary btn-sm" data-reset-filters>${esc(ui.showAll)} (${u.tasks.length})</button>
        </div>
      `;
    }
    const groups = [
      { id: 'overdue', title: ui.grpOverdue, moveToday: true, items: list.filter((t) => !t.done && t.overdue) },
      { id: 'today', title: ui.grpToday, moveToday: false, items: list.filter((t) => !t.done && !t.overdue && (!t.bucket || t.bucket === 'today')) },
      { id: 'tomorrow', title: ui.grpTomorrow, moveToday: true, items: list.filter((t) => !t.done && !t.overdue && t.bucket === 'tomorrow') },
      { id: 'backlog', title: ui.grpBacklog, moveToday: true, items: list.filter((t) => !t.done && !t.overdue && t.bucket === 'backlog') },
      { id: 'done', title: ui.grpDone, moveToday: false, items: list.filter((t) => t.done) },
    ].filter((g) => g.items.length > 0);

    return groups.map((g) => `
      <section class="backlog-group">
        <div class="backlog-head">
          <span>${esc(g.title)}</span>
          <span class="backlog-cnt">${g.items.length}</span>
        </div>
        <div class="col-stack">
          ${g.items.map((t) => renderTaskCard(u, t, g.moveToday)).join('')}
        </div>
      </section>
    `).join('');
  }

  function renderTodayView(u) {
    const dict = L();
    const ui = dict.ui;
    const todayPool = u.tasks.filter(isTodayTask);
    const doneCnt = todayPool.filter((t) => t.done).length;
    const pct = todayPool.length ? Math.round((doneCnt / todayPool.length) * 100) : 0;
    const habit = u.habits[0];

    return `
      <section class="hero-banner">
        <div class="hero-left">
          <div class="hero-stat">${doneCnt} / ${todayPool.length} ${esc(ui.doneOf)}</div>
          <div class="hero-bar"><div class="hero-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-quick-focus>${esc(ui.quickFocus)}</button>
      </section>

      <div class="two-col">
        <div class="col-stack">
          ${renderSmartQuickAdd()}
          ${renderListToolbar(u)}
          ${renderFilterRow(u, todayPool)}
          <div class="col-stack" id="tasksListResults">${renderTodayTasksResults(u)}</div>

          <!-- Collapsible Day Summary -->
          <section class="card" style="padding:14px 18px">
            <div class="summary-head">
              <div>
                <div class="card-title">${esc(ui.daySummary)}</div>
                <div style="font-size:12px;color:var(--muted)">${esc(ui.completionRate)}: ${pct}% · ${doneCnt} / ${todayPool.length} ${esc(formatTasksWord(todayPool.length))}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm summary-toggle-btn" id="toggleSummaryBtn">${u.summaryOpen ? ui.hide : ui.expand}</button>
            </div>
            ${u.summaryOpen ? `
              <form class="summary-form" id="summaryForm">
                <input class="input" id="dailyWinInput" value="${esc(u.dailyWin)}" placeholder="${esc(ui.winPh)}" />
                <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
              </form>
            ` : ''}
          </section>
        </div>

        <div class="col-stack">
          <!-- Timeline & AI Rebalance (live-synced with Today tasks) -->
          <section class="card">
            <div class="card-head">
              <h2 class="card-title">${esc(ui.timeline)}</h2>
              <button type="button" class="btn btn-ai btn-sm" id="rebalanceBtn">${esc(ui.rebalance)}</button>
            </div>
            ${buildDailyTimeline(u).map((s) => `
              <div class="slot-row">
                <div class="slot-time"><strong>${esc(s.start)}</strong><span>${esc(s.end)}</span></div>
                <button type="button" class="slot-block ${s.status}" ${s.type === 'free' ? `data-add-slot="${esc(s.start)}" data-slot-dur="${s.dur}"` : `data-open-task="${esc(s.taskId)}"`}>
                  <div class="slot-top">
                    <span>${s.type === 'free' ? '+ ' : (s.done ? '✓ ' : '')}${esc(s.title)}</span>
                    ${s.status === 'moved' ? '<span class="ai-pill">✦ AI</span>' : ''}
                  </div>
                  <div class="slot-meta">${esc(s.meta)}</div>
                </button>
              </div>
            `).join('')}
          </section>

          ${habit ? `
            <section class="card">
              <div class="card-head">
                <div style="cursor:pointer" data-open-habit="${habit.id}">
                  <div class="card-title">${esc(habit.title)}</div>
                  <div style="font-size:12px;color:var(--muted)">${esc(formatFreezes(habit.freezesLeft))}</div>
                </div>
                <button type="button" class="btn btn-soft btn-sm" data-freeze-habit="${habit.id}">❄ ${habit.streak} ${esc(ui.daysUnit)}</button>
              </div>
              <div class="days-row">
                ${dict.daysShort.map((d, i) => {
                  const v = habit.days[i];
                  const cls = v === 2 ? 'day-pill frozen' : (v === 1 ? 'day-pill done' : 'day-pill');
                  return `<button type="button" class="${cls}" data-toggle-habit-day="${habit.id}:${i}"><span>${d}</span><span>${v === 2 ? '❄' : (v === 1 ? '✓' : '·')}</span></button>`;
                }).join('')}
              </div>
            </section>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderTasksView(u) {
    return `
      ${renderSmartQuickAdd()}
      ${renderListToolbar(u)}
      ${renderFilterRow(u, u.tasks)}
      <div class="col-stack" id="tasksListResults" style="gap:18px">${renderBacklogGroupedResults(u)}</div>
    `;
  }

  function renderLearnView(u) {
    const ui = L().ui;
    return `
      <div class="filter-row">
        <div style="font-size:14px;color:var(--muted)">${esc(ui.learnSub)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-soft" data-quick-focus>${esc(ui.quickFocus)}</button>
          <button type="button" class="btn btn-primary" id="openCourseModalBtn">${esc(ui.newCourse)}</button>
        </div>
      </div>

      <div class="grid-3">
        <section class="card">
          <div style="font-size:12px;color:var(--muted)">${esc(ui.thisWeek)}</div>
          <div style="font-size:30px;font-weight:700;color:var(--brand)">${u.studyMinutesWeek} ${esc(ui.minUnit)}</div>
          <div style="font-size:12px;color:var(--muted)">${u.studySessionsWeek} ${esc(ui.sessionsUnit)}</div>
        </section>
        <section class="card">
          <div style="font-size:12px;color:var(--muted)">${esc(ui.activeCourses)}</div>
          <div style="font-size:30px;font-weight:700;color:var(--brand2)">${u.courses.length}</div>
          <div style="font-size:12px;color:var(--muted)">Progress Academy</div>
        </section>
        <section class="card">
          <div style="font-size:12px;color:var(--muted)">XP</div>
          <div style="font-size:30px;font-weight:700;color:var(--success)">${u.xp} XP</div>
          <div style="font-size:12px;color:var(--muted)">${L().level} ${Math.floor(u.xp / 100) + 1}</div>
        </section>
      </div>

      <div class="grid-2">
        ${u.courses.map((c) => {
          const done = c.modules.filter((m) => m.done).length;
          const pct = c.modules.length ? Math.round((done / c.modules.length) * 100) : 0;
          const nextMod = c.modules.find((m) => !m.done) || c.modules[c.modules.length - 1];
          return `
            <section class="card card-interactive" data-open-course="${c.id}">
              <div class="card-head">
                <span class="tag tag-match">${esc(catLabel(c.category))}</span>
                <span style="font-size:13px;font-weight:700;color:var(--brandInk)">${pct}% · ${done}/${c.modules.length}</span>
              </div>
              <div>
                <h3 style="font-size:18px;font-weight:700">${esc(c.title)}</h3>
                <p style="font-size:13px;color:var(--muted);margin-top:4px">${esc(c.subtitle)}</p>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="card-head" style="padding-top:4px">
                <span style="font-size:12px;color:var(--muted)">${nextMod ? esc(nextMod.title) : ''}</span>
                <span class="btn btn-soft btn-sm">${esc(ui.continueBtn)}</span>
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderCourseDetailView(u) {
    const ui = L().ui;
    const c = u.courses.find((x) => x.id === u.activeCourseId) || u.courses[0];
    if (!c) { u.route = 'learn'; return renderLearnView(u); }
    const done = c.modules.filter((m) => m.done).length;
    const pct = c.modules.length ? Math.round((done / c.modules.length) * 100) : 0;
    const nextMod = c.modules.find((m) => !m.done);

    return `
      <div class="filter-row">
        <button type="button" class="btn btn-ghost btn-sm" data-route="learn">${esc(ui.backToCourses)}</button>
        <button type="button" class="btn btn-soft btn-sm" data-add-module="${c.id}">+ Модуль</button>
      </div>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 style="font-size:22px;font-weight:700">${esc(c.title)}</h2>
            <p style="font-size:13px;color:var(--muted);margin-top:4px">${esc(c.subtitle)}</p>
          </div>
          <span class="tag tag-match">${pct}% · ${done} / ${c.modules.length}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        ${nextMod ? `
          <div class="ai-banner" style="margin-top:4px">
            <div>
              <div style="font-weight:700">${esc(nextMod.title)}</div>
              <div style="font-size:12px;opacity:0.85">${nextMod.mins} ${esc(ui.minUnit)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-start-module="${c.id}:${nextMod.id}">${esc(ui.startLesson)}</button>
          </div>
        ` : ''}
      </section>

      <div class="col-stack">
        ${c.modules.map((m) => {
          const isNext = nextMod && nextMod.id === m.id;
          return `
            <div class="module-item ${isNext ? 'current' : ''}">
              <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0">
                <button type="button" class="check-box" style="${m.done ? 'background:var(--brand);border-color:var(--brand)' : ''}" data-toggle-module="${c.id}:${m.id}">${m.done ? '✓' : ''}</button>
                <div>
                  <div style="font-size:14px;font-weight:600;${m.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(m.title)}</div>
                  <div style="font-size:12px;color:var(--muted)">${m.mins} ${esc(ui.minUnit)}</div>
                </div>
              </div>
              <button type="button" class="btn ${isNext ? 'btn-primary' : 'btn-ghost'} btn-sm" data-start-module="${c.id}:${m.id}">
                ${esc(ui.startLesson)}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderFocusSessionView() {
    const ui = L().ui;
    const C = 2 * Math.PI * 98;
    const ratio = focusTimer.totalSec ? focusTimer.leftSec / focusTimer.totalSec : 1;
    const offset = C * (1 - ratio);
    const curMins = Math.round(focusTimer.totalSec / 60);
    const stateTxt = focusTimer.running ? ui.focusRunning : (focusTimer.paused ? ui.focusPaused : ui.focusReady);

    return `
      <div class="filter-row">
        <button type="button" class="btn btn-ghost btn-sm" data-route="learn">${esc(ui.backToCourses)}</button>
        <button type="button" class="btn ${focusTimer.ambientOn ? 'btn-soft' : 'btn-ghost'} btn-sm" id="toggleAmbientBtn">
          ${esc(focusTimer.ambientOn ? ui.ambientOn : ui.ambientOff)}
        </button>
      </div>

      <section class="card focus-stage">
        <span class="tag tag-match">◎ Focus Pomodoro</span>
        <h2 style="font-size:22px;font-weight:700;margin-top:4px">${esc(focusTimer.title || 'Фокус-сессия')}</h2>
        <p style="font-size:13px;color:var(--muted)">${esc(stateTxt)}</p>

        <div class="timer-ring-wrap">
          <svg viewBox="0 0 220 220">
            <circle class="timer-ring-bg" cx="110" cy="110" r="98"></circle>
            <circle class="timer-ring-fg" id="timerRingFg" cx="110" cy="110" r="98"
              stroke-dasharray="${C}" stroke-dashoffset="${offset}"></circle>
          </svg>
          <div class="timer-center">
            <div class="timer-digits" id="timerDigits">${formatMMSS(focusTimer.leftSec)}</div>
            <div class="timer-state">${curMins} ${esc(ui.minUnit)}</div>
          </div>
        </div>

        <div class="chips" style="justify-content:center">
          ${[15, 20, 25, 45].map((m) => `
            <button type="button" class="chip ${curMins === m ? 'active' : ''}" data-timer-preset="${m}">${m} ${esc(ui.minUnit)}</button>
          `).join('')}
        </div>

        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">
          <button type="button" class="btn btn-primary" id="toggleTimerBtn" style="min-width:150px">
            ${esc(focusTimer.running ? ui.pause : (focusTimer.paused ? ui.resume : ui.start))}
          </button>
          <button type="button" class="btn btn-soft" id="completeTimerBtn">${esc(ui.finishSession)}</button>
        </div>
      </section>
    `;
  }

  function renderHabitsView(u) {
    const dict = L();
    const ui = dict.ui;
    return `
      <div class="filter-row">
        <div class="ai-banner" style="flex:1">
          <span>❄ ${esc(ui.streakFreezeInfo)}</span>
        </div>
        <button type="button" class="btn btn-primary" id="openHabitModalBtn">${esc(ui.newHabit)}</button>
      </div>

      <div class="grid-3">
        ${u.habits.map((h) => {
          const doneToday = h.days[6] === 1;
          return `
            <section class="card">
              <div class="card-head">
                <div style="cursor:pointer" data-open-habit="${h.id}">
                  <div class="card-title">${esc(h.title)} ✎</div>
                  <div style="font-size:12px;color:var(--muted)">${esc(catLabel(h.category))} · ${esc(formatFreezes(h.freezesLeft))}</div>
                </div>
                <span class="tag ${h.frozenToday ? 'tag-match' : 'tag-warn'}">${h.frozenToday ? ui.frozenBadge : `🔥 ${h.streak} ${ui.daysUnit}`}</span>
              </div>
              <div class="days-row">
                ${dict.daysShort.map((d, i) => {
                  const v = h.days[i];
                  const cls = v === 2 ? 'day-pill frozen' : (v === 1 ? 'day-pill done' : 'day-pill');
                  return `<button type="button" class="${cls}" data-toggle-habit-day="${h.id}:${i}"><span>${d}</span><span>${v === 2 ? '❄' : (v === 1 ? '✓' : '·')}</span></button>`;
                }).join('')}
              </div>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn ${doneToday ? 'btn-soft' : 'btn-primary'}" style="flex:1" data-checkin-habit="${h.id}">
                  ${esc(doneToday ? ui.doneToday : ui.checkInBtn)}
                </button>
                <button type="button" class="btn btn-ghost" data-freeze-habit="${h.id}">${esc(ui.freezeBtn)}</button>
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderGoalsView(u) {
    const ui = L().ui;
    const lb = getLifeBalance(u);
    return `
      <div class="filter-row">
        <div style="font-size:14px;color:var(--muted)">${esc(ui.goalsHint)}</div>
        <button type="button" class="btn btn-primary" id="openGoalModalBtn">${esc(ui.newGoal)}</button>
      </div>

      <div class="two-col">
        <div class="col-stack">
          ${u.goals.map((g) => {
            const done = g.milestones.filter((m) => m.done).length;
            const pct = g.milestones.length ? Math.round((done / g.milestones.length) * 100) : 0;
            return `
              <section class="card">
                <div class="card-head">
                  <div>
                    <div class="card-title">◎ ${esc(g.title)}</div>
                    <div style="font-size:12px;color:var(--muted)">${esc(g.deadline)} · ${esc(catLabel(g.category))}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="tag tag-match">${pct}%</span>
                    <button type="button" class="icon-action" data-delete-goal="${g.id}" title="${esc(ui.delete)}">✕</button>
                  </div>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="col-stack" style="gap:8px">
                  ${g.milestones.map((m) => `
                    <button type="button" class="task-card ${m.done ? 'done' : ''}" style="padding:10px 12px" data-toggle-milestone="${g.id}:${m.id}">
                      <span class="check-box">${m.done ? '✓' : ''}</span>
                      <span class="task-title" style="font-size:13px">${esc(m.title)}</span>
                    </button>
                  `).join('')}
                </div>
                <div style="padding:8px 12px;border-radius:10px;background:var(--brandSoft);color:var(--brandInk);font-size:12px;font-weight:600">
                  ${esc(ui.linkedHabit)}: ${esc(g.linkedHabit)}
                </div>
              </section>
            `;
          }).join('')}
        </div>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">${esc(ui.lifeBalance)}</h2>
            <span class="tag tag-match">${lb.avg}%</span>
          </div>
          ${renderRadarSVG(lb.scores)}
          ${lb.entries.map(([, label, v]) => `
            <div style="display:flex;flex-direction:column;gap:5px">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600">
                <span>${esc(label)}</span><span style="color:var(--brandInk)">${v}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${v}%"></div></div>
            </div>
          `).join('')}
        </section>
      </div>
    `;
  }

  function renderStatsView(u) {
    const dict = L();
    const ui = dict.ui;
    const done = u.tasks.filter((t) => t.done).length;
    const pct = u.tasks.length ? Math.round((done / u.tasks.length) * 100) : 0;
    const lb = getLifeBalance(u);
    const maxStreak = u.habits.reduce((m, h) => Math.max(m, h.streak), 0);
    const isWeek = u.statsPeriod !== 'month';
    const bars = isWeek ? u.weekBars : u.monthBars;
    const labels = isWeek ? dict.daysShort : ['W1', 'W2', 'W3', 'W4'];
    const maxVal = Math.max(...bars, 60);

    const badges = [
      ['🌟', prefs.lang === 'ru' ? 'Первый шаг' : 'Алғашқы қадам', done >= 1],
      ['🔥', prefs.lang === 'ru' ? 'Серия 7+ дней' : '7+ күн серия', maxStreak >= 7],
      ['🎧', prefs.lang === 'ru' ? 'Мастер фокуса' : 'Фокус шебері', u.studySessionsWeek >= 4],
      ['⚖️', prefs.lang === 'ru' ? 'Гармония 75%+' : 'Теңгерім 75%+', lb.avg >= 75],
    ];

    return `
      <div class="filter-row">
        <div class="chips">
          <button type="button" class="chip ${isWeek ? 'active' : ''}" data-stats-period="week">${esc(ui.week)}</button>
          <button type="button" class="chip ${!isWeek ? 'active' : ''}" data-stats-period="month">${esc(ui.month)}</button>
        </div>
        <span class="tag tag-match">${dict.level} ${Math.floor(u.xp / 100) + 1} · ${u.xp} XP</span>
      </div>

      <div class="grid-4">
        <section class="card"><div style="font-size:12px;color:var(--muted)">${esc(ui.completionRate)}</div><div style="font-size:28px;font-weight:700;color:var(--brand)">${pct}%</div><div style="font-size:12px;color:var(--muted)">${done} / ${u.tasks.length}</div></section>
        <section class="card"><div style="font-size:12px;color:var(--muted)">${esc(ui.thisWeek)}</div><div style="font-size:28px;font-weight:700;color:var(--brand2)">${u.studyMinutesWeek} ${esc(ui.minUnit)}</div><div style="font-size:12px;color:var(--muted)">${u.studySessionsWeek} ${esc(ui.sessionsUnit)}</div></section>
        <section class="card"><div style="font-size:12px;color:var(--muted)">${esc(ui.lifeBalance)}</div><div style="font-size:28px;font-weight:700;color:var(--success)">${lb.avg}%</div><div style="font-size:12px;color:var(--muted)">4 ${prefs.lang === 'ru' ? 'сферы' : 'бағыт'}</div></section>
        <section class="card"><div style="font-size:12px;color:var(--muted)">Streak</div><div style="font-size:28px;font-weight:700;color:var(--warning)">${maxStreak} ${esc(ui.daysUnit)}</div><div style="font-size:12px;color:var(--muted)">Streak Freeze ✓</div></section>
      </div>

      <div class="two-col">
        <div class="col-stack">
          <section class="card">
            <div class="card-title">${prefs.lang === 'ru' ? 'Динамика фокус-минут' : 'Фокус минуттарының динамикасы'}</div>
            <div class="bar-chart">
              ${bars.map((val, idx) => `
                <div class="bar-col">
                  <span class="bar-val">${val}м</span>
                  <div class="bar-fill" style="height:${Math.round((val / maxVal) * 115)}px"></div>
                  <span class="bar-lbl">${labels[idx] || ''}</span>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card">
            <div class="card-title">${prefs.lang === 'ru' ? 'Достижения' : 'Жетістіктер'}</div>
            <div class="grid-2">
              ${badges.map(([ic, title, unlocked]) => `
                <div style="padding:12px;border-radius:14px;background:var(--surface2);border:1px solid ${unlocked ? 'var(--brand)' : 'var(--line)'};opacity:${unlocked ? 1 : 0.5}">
                  <div style="font-size:20px">${ic}</div>
                  <div style="font-size:13px;font-weight:600;margin-top:4px">${esc(title)}</div>
                  <div style="font-size:11px;color:var(--brandInk)">${unlocked ? '✓ Ашылды' : '🔒'}</div>
                </div>
              `).join('')}
            </div>
          </section>
        </div>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">${esc(ui.lifeBalance)}</h2>
            <span class="tag tag-match">${lb.avg}%</span>
          </div>
          ${renderRadarSVG(lb.scores)}
          ${lb.entries.map(([, label, v]) => `
            <div style="display:flex;flex-direction:column;gap:5px">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600">
                <span>${esc(label)}</span><span style="color:var(--brandInk)">${v}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${v}%"></div></div>
            </div>
          `).join('')}
        </section>
      </div>
    `;
  }

  function renderShopView(u) {
    const isRu = prefs.lang === 'ru';
    const tab = u.shopTab || 'cosmetics';
    const eq = u.equipped || {};

    const pvFrameId = shopPreview?.cat === 'frame' ? shopPreview.id : eq.frame;
    const pvTitleId = shopPreview?.cat === 'title' ? shopPreview.id : eq.title;
    const pvBannerId = shopPreview?.cat === 'banner' ? shopPreview.id : eq.banner;
    const pvThemeId = shopPreview?.cat === 'theme' ? shopPreview.id : (eq.theme || 'default-violet');

    const pvFrameCls = G.getFrameClass(pvFrameId);
    const pvBannerCls = G.getBannerClass(pvBannerId);
    const pvTitleTxt = G.getTitleText(pvTitleId, prefs.lang);

    const tabsHTML = `
      <div class="shop-header-bar">
        <div class="chips">
          <button type="button" class="chip ${tab === 'cosmetics' ? 'active' : ''}" data-shop-tab="cosmetics">
            🎨 ${isRu ? 'Оформление профиля' : 'Профильді безендіру'}
          </button>
          <button type="button" class="chip ${tab === 'rewards' ? 'active' : ''}" data-shop-tab="rewards">
            🎁 ${isRu ? 'Личные награды' : 'Жеке марапаттар'}
          </button>
          <button type="button" class="chip ${tab === 'boosts' ? 'active' : ''}" data-shop-tab="boosts">
            ❄️ ${isRu ? 'Бонусы для привычек' : 'Әдет бонустары'}
          </button>
        </div>
        <div class="shop-balance-card">🪙 ${u.coins} ${isRu ? 'монет' : 'монета'}</div>
      </div>
    `;

    if (tab === 'cosmetics') {
      const catGroups = [
        ['frame', isRu ? 'Рамки для аватара' : 'Аватар жиектері'],
        ['title', isRu ? 'Титулы под именем' : 'Аты-жөн астындағы мәртебелер'],
        ['banner', isRu ? 'Обложки для страницы Профиля' : 'Профиль мұқабалары'],
        ['theme', isRu ? 'Темы оформления (Тёмные палитры)' : 'Безендіру палитралары'],
        ['effect', isRu ? 'Микро-эффекты' : 'Микро-эффектілер'],
      ];

      function itemSwatch(it) {
        if (it.cat === 'frame') {
          return `<div class="shop-item-swatch" style="background:${it.swatchBg || 'var(--surface2)'}">
            <div class="avatar avatar-sm ${it.cssClass || ''}">${renderAvatarContent(u)}</div>
          </div>`;
        }
        if (it.cat === 'title') {
          const tName = isRu ? it.ru[0] : it.kk[0];
          return `<div class="shop-item-swatch"><span class="user-title-pill">✦ ${esc(tName)}</span></div>`;
        }
        if (it.cat === 'banner') {
          return `<div class="shop-item-swatch ${it.cssClass}" style="border-color:var(--border)"></div>`;
        }
        if (it.cat === 'theme' && it.previewColors) {
          return `<div class="shop-item-swatch">
            ${it.previewColors.map((c) => `<span style="width:22px;height:22px;border-radius:50%;background:${c};border:1px solid rgba(255,255,255,0.22)"></span>`).join('')}
          </div>`;
        }
        return `<div class="shop-item-swatch"><span style="font-size:20px">🎉</span></div>`;
      }

      function itemButton(it) {
        const unlocked = G.isItemUnlocked(u, it);
        const isActive = (it.cat === 'frame' && eq.frame === it.id)
          || (it.cat === 'title' && eq.title === it.id)
          || (it.cat === 'banner' && eq.banner === it.id)
          || (it.cat === 'theme' && (eq.theme || 'default-violet') === it.id && prefs.theme !== 'light')
          || (it.cat === 'effect' && it.id === 'fx-confetti' && eq.confetti);

        if (isActive) {
          return `<button type="button" class="btn btn-soft btn-sm" data-equip-item="${it.id}">${isRu ? 'Активно ✓' : 'Белсенді ✓'}</button>`;
        }
        if (unlocked) {
          return `<button type="button" class="btn btn-ghost btn-sm" data-equip-item="${it.id}">${isRu ? 'Применить' : 'Қолдану'}</button>`;
        }
        if (it.exclusive === 'streak7') {
          return `<button type="button" class="btn btn-ghost btn-sm" disabled style="opacity:0.55;cursor:not-allowed">${isRu ? 'Нужна серия 7 дн.' : '7 күн серия қажет'}</button>`;
        }
        if (it.exclusive === 'focus5') {
          const curF = Math.min(5, u.totalFocusSessions || 0);
          return `<button type="button" class="btn btn-ghost btn-sm" disabled style="opacity:0.55;cursor:not-allowed">${isRu ? `Нужно 5 сессий (${curF}/5)` : `5 сессия қажет (${curF}/5)`}</button>`;
        }
        return `<button type="button" class="btn btn-primary btn-sm" data-buy-item="${it.id}">${isRu ? `Купить за ${it.price} 🪙` : `${it.price} 🪙 сатып алу`}</button>`;
      }

      return `
        ${tabsHTML}
        <div class="two-col">
          <div class="col-stack">
            ${catGroups.map(([catKey, catTitle]) => {
              const items = G.SHOP_ITEMS.filter((x) => x.cat === catKey);
              return `
                <div class="shop-cat-title">${esc(catTitle)}</div>
                <div class="shop-grid">
                  ${items.map((it) => {
                    const [name, desc] = isRu ? it.ru : it.kk;
                    const isPrev = shopPreview && shopPreview.id === it.id;
                    return `
                      <div class="shop-item ${isPrev ? 'previewing' : ''}" data-preview-item="${it.id}">
                        <div style="display:flex;flex-direction:column;gap:8px">
                          ${itemSwatch(it)}
                          <div style="font-size:13.5px;font-weight:700">${esc(name)}</div>
                          <div style="font-size:12px;color:var(--muted)">${esc(desc)}</div>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px">
                          <span style="font-size:11px;color:var(--muted)">${isPrev ? (isRu ? '👁 Примерка' : '👁 Көруде') : ''}</span>
                          ${itemButton(it)}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            }).join('')}
          </div>

          <section class="card shop-preview-sticky">
            <div class="card-head">
              <div class="card-title">👁 Live Preview</div>
              ${shopPreview ? `<button type="button" class="btn btn-ghost btn-sm" id="resetShopPreviewBtn">${isRu ? 'Сбросить' : 'Қайтару'}</button>` : ''}
            </div>
            <div style="font-size:12px;color:var(--muted)">
              ${isRu ? 'Нажмите на любой товар слева, чтобы примерить его на своём профиле до покупки.' : 'Сатып алмас бұрын сол жақтағы кез келген затты басып, профиліңізде көріңіз.'}
            </div>
            <div style="border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--bg)">
              <div class="profile-cover ${pvBannerCls}" style="height:76px;margin-bottom:-28px"></div>
              <div style="display:flex;align-items:flex-end;gap:12px;padding:0 8px;position:relative;z-index:2">
                <div class="avatar avatar-lg ${pvFrameCls}" style="width:60px;height:60px">${renderAvatarContent(u)}</div>
                <div style="padding-bottom:2px">
                  <div style="font-size:16px;font-weight:700">${esc(u.name)}</div>
                  ${pvTitleTxt ? `<span class="user-title-pill">✦ ${esc(pvTitleTxt)}</span>` : `<div style="font-size:12px;color:var(--muted)">${L().level} ${Math.floor(u.xp / 100) + 1} · ${u.xp} XP</div>`}
                </div>
              </div>
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:12px;color:var(--muted)">
                <span>${isRu ? 'Палитра:' : 'Палитра:'} <strong style="color:var(--ink)">${esc(pvThemeId)}</strong></span>
                <span style="color:var(--brand2)">● Accent</span>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (tab === 'rewards') {
      return `
        ${tabsHTML}
        <div class="filter-row">
          <div style="font-size:13.5px;color:var(--muted)">
            ${isRu ? 'Создавайте собственные награды из реальной жизни и покупайте их за заработанные монеты.' : 'Өзіңізге өмірдегі сыйлықтарды қосып, жинаған монеталарға алыңыз.'}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="openCustomRewardModalBtn">
            + ${isRu ? 'Добавить награду' : 'Марапат қосу'}
          </button>
        </div>

        <div class="grid-3">
          ${u.customRewards.map((rw) => `
            <section class="card">
              <div class="card-head">
                <span style="font-size:28px">${esc(rw.icon || '🎁')}</span>
                <div class="task-actions">
                  <button type="button" class="icon-action" data-edit-reward="${rw.id}" title="Edit">✎</button>
                  <button type="button" class="icon-action" data-del-reward="${rw.id}" title="Delete">🗑</button>
                </div>
              </div>
              <div style="font-size:15px;font-weight:700">${esc(rw.title)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px">
                <span class="coins-pill">${rw.price} 🪙</span>
                <button type="button" class="btn btn-primary btn-sm" data-claim-reward="${rw.id}">
                  ${isRu ? 'Получить' : 'Алу'}
                </button>
              </div>
            </section>
          `).join('')}
        </div>

        <section class="card">
          <div class="card-title">📜 ${isRu ? 'История полученных наград' : 'Алынған марапаттар тарихы'}</div>
          ${!u.rewardHistory.length
            ? `<div style="font-size:13px;color:var(--muted)">${isRu ? 'Пока пусто — выполните задачи и порадуйте себя первой наградой!' : 'Әзірге бос — тапсырма орындап, алғашқы сыйлығыңызды алыңыз!'}</div>`
            : `<div class="col-stack">
                ${u.rewardHistory.slice(0, 12).map((h) => `
                  <div class="toggle-row">
                    <div style="display:flex;align-items:center;gap:10px">
                      <span style="font-size:20px">${esc(h.icon || '🎁')}</span>
                      <div>
                        <div style="font-size:13.5px;font-weight:600">${esc(h.title)}</div>
                        <div style="font-size:11.5px;color:var(--muted)">${esc(h.date)}</div>
                      </div>
                    </div>
                    <span class="coins-pill">−${h.price} 🪙</span>
                  </div>
                `).join('')}
              </div>`}
        </section>
      `;
    }

    // Tab 3: Habit Boosts
    return `
      ${tabsHTML}
      <div class="two-col">
        <section class="card">
          <div class="card-head">
            <div style="display:flex;align-items:center;gap:12px">
              <div class="empty-icon" style="width:46px;height:46px;font-size:22px">❄️</div>
              <div>
                <div class="card-title">${isRu ? 'Заморозка серии (Streak Freeze)' : 'Серияны мұздату (Streak Freeze)'}</div>
                <div style="font-size:12.5px;color:var(--muted)">${isRu ? 'Защищает серию привычки в день отдыха или болезни' : 'Демалыс күні әдет сериясын жоғалтпай сақтайды'}</div>
              </div>
            </div>
            <span class="coins-pill">100 🪙</span>
          </div>

          <div>
            <label class="field-label" for="boostHabitSelect">${isRu ? 'Выберите привычку для пополнения запаса:' : 'Қорды толықтыратын әдетті таңдаңыз:'}</label>
            <select class="input" id="boostHabitSelect">
              ${u.habits.map((h) => `<option value="${h.id}">${esc(h.title)} (${esc(formatFreezes(h.freezesLeft))})</option>`).join('')}
            </select>
          </div>

          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="btn btn-primary" id="buyStreakFreezeBtn">
              ${isRu ? 'Купить заморозку за 100 🪙' : '100 🪙 мұздату сатып алу'}
            </button>
          </div>
        </section>

        <section class="card">
          <div class="card-title">${isRu ? 'Текущий запас заморозок' : 'Қазіргі мұздату қоры'}</div>
          <div class="col-stack">
            ${u.habits.map((h) => `
              <div class="toggle-row">
                <div>
                  <div style="font-size:13.5px;font-weight:600">${esc(h.title)}</div>
                  <div style="font-size:12px;color:var(--muted)">🔥 ${h.streak} ${L().ui.daysUnit}</div>
                </div>
                <span class="tag tag-match">❄️ ${esc(formatFreezes(h.freezesLeft))}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderProfileView(u) {
    const dict = L();
    const ui = dict.ui;
    const isRu = prefs.lang === 'ru';
    const lvl = Math.floor(u.xp / 100) + 1;
    const xpInLvl = u.xp % 100;
    const isCustomUpload = u.avatar && u.avatar.startsWith('data:image/');
    const frameCls = G.getFrameClass(u.equipped?.frame);
    const bannerCls = G.getBannerClass(u.equipped?.banner);
    const userTitle = G.getTitleText(u.equipped?.title, prefs.lang);
    const achs = G.getAchievementsStatus(u, prefs.lang);

    return `
      <div class="two-col">
        <section class="card">
          ${bannerCls ? `<div class="profile-cover ${bannerCls}"></div>` : ''}
          <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;position:relative;z-index:2">
            <button type="button" class="avatar-upload-trigger" id="triggerAvatarUploadBtn" title="${isRu ? 'Загрузить своё фото' : 'Өз суретіңізді жүктеу'}">
              <div class="avatar avatar-lg ${frameCls}">${renderAvatarContent(u)}</div>
              <span class="avatar-cam-badge">📷</span>
            </button>
            <div style="flex:1;min-width:180px">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <h2 style="font-size:20px;font-weight:700">${esc(u.name)}</h2>
                ${userTitle ? `<span class="user-title-pill">✦ ${esc(userTitle)}</span>` : ''}
              </div>
              <div style="font-size:13px;color:var(--muted);margin-top:2px">${esc(u.email)}</div>
              <div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="tag tag-match">${dict.level} ${lvl} · ${u.xp} XP</span>
                <span class="coins-pill">${u.coins} 🪙</span>
                <div class="progress-track" style="flex:1;min-width:90px;max-width:140px"><div class="progress-fill" style="width:${xpInLvl}%"></div></div>
              </div>
            </div>
          </div>

          <!-- Avatar Picker (Presets + Device Upload) -->
          <div class="avatar-picker-box">
            <div class="card-head">
              <span style="font-size:13px;font-weight:600">${isRu ? 'Фото профиля' : 'Профиль суреті'}</span>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <input type="file" id="avatarFileInput" accept="image/*" class="hidden" />
                <button type="button" class="btn btn-soft btn-sm" id="uploadAvatarBtn">
                  📁 ${isRu ? 'С устройства' : 'Құрылғыдан жүктеу'}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-route="shop">
                  🛍 ${isRu ? 'Рамки и темы' : 'Дүкен'}
                </button>
                ${u.avatar ? `
                  <button type="button" class="btn btn-ghost btn-sm" data-select-avatar="">
                    ${isRu ? 'Сбросить' : 'Бастапқы әріп'}
                  </button>
                ` : ''}
              </div>
            </div>
            <div class="avatar-presets-grid">
              <button type="button" class="avatar-preset-btn ${!u.avatar ? 'selected' : ''}" data-select-avatar="" title="${isRu ? 'Инициалы' : 'Аты-жөн әріптері'}">
                ${esc(initials(u.name))}
              </button>
              ${isCustomUpload ? `
                <button type="button" class="avatar-preset-btn selected" data-select-avatar="${esc(u.avatar)}" title="${isRu ? 'Загруженное фото' : 'Жүктелген сурет'}">
                  <img class="avatar-img" src="${esc(u.avatar)}" alt="" />
                </button>
              ` : ''}
              ${AVATAR_PRESETS.map((p) => `
                <button type="button" class="avatar-preset-btn ${u.avatar === p.id ? 'selected' : ''}" data-select-avatar="${p.id}" title="${esc(p.label)}">
                  <img class="avatar-img" src="${p.src}" alt="${esc(p.label)}" />
                </button>
              `).join('')}
            </div>
          </div>

          <form id="profileForm" class="col-stack">
            <div>
              <label class="field-label" for="profName">${esc(dict.auth.nameLbl)}</label>
              <input class="input" id="profName" value="${esc(u.name)}" required />
            </div>
            <div class="grid-2">
              <div>
                <label class="field-label" for="profLang">${esc(ui.langLbl)}</label>
                <select class="input" id="profLang">
                  <option value="kk" ${prefs.lang === 'kk' ? 'selected' : ''}>Қазақша</option>
                  <option value="ru" ${prefs.lang === 'ru' ? 'selected' : ''}>Русский</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="profRemTime">${esc(ui.remLbl)}</label>
                <input class="input" type="time" id="profRemTime" value="${esc(u.settings?.reminderTime || '19:00')}" />
              </div>
            </div>

            <div class="toggle-row">
              <div>
                <div style="font-size:14px;font-weight:600">${esc(ui.remLbl)}</div>
                <div style="font-size:12px;color:var(--muted)">${esc(ui.remSub)}</div>
              </div>
              <button type="button" class="switch ${u.settings?.reminderOn ? 'on' : ''}" data-prof-toggle="reminderOn"></button>
            </div>

            <div class="toggle-row">
              <div>
                <div style="font-size:14px;font-weight:600">${esc(ui.weeklyRepLbl)}</div>
                <div style="font-size:12px;color:var(--muted)">${esc(ui.weeklyRepSub)}</div>
              </div>
              <button type="button" class="switch ${u.settings?.weeklyReport ? 'on' : ''}" data-prof-toggle="weeklyReport"></button>
            </div>

            <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:6px">
              <button type="button" class="btn btn-danger" id="logoutBtn">${esc(ui.logout)}</button>
              <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
            </div>
          </form>
        </section>

        <div class="col-stack">
          <!-- 6 Achievements with Progress Bars -->
          <section class="card">
            <div class="card-head">
              <div class="card-title">🏆 ${isRu ? 'Достижения (+50 XP за каждое)' : 'Жетістіктер (әрқайсысы +50 XP)'}</div>
              <span class="tag tag-match">${achs.filter((a) => a.unlocked).length} / ${achs.length}</span>
            </div>
            <div class="ach-grid">
              ${achs.map((a) => {
                const p = Math.min(100, Math.round((a.cur / a.max) * 100));
                return `
                  <div class="ach-card ${a.unlocked ? 'unlocked' : ''}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                      <span style="font-size:20px">${a.icon}</span>
                      <span style="font-size:11px;font-weight:700;color:${a.unlocked ? 'var(--success)' : 'var(--muted)'}">
                        ${a.unlocked ? '✓ +50 XP' : `${a.cur} / ${a.max}`}
                      </span>
                    </div>
                    <div style="font-size:13px;font-weight:700">${esc(a.title)}</div>
                    <div style="font-size:11.5px;color:var(--muted)">${esc(a.desc)}</div>
                    <div class="progress-track" style="height:5px;margin-top:auto"><div class="progress-fill" style="width:${a.unlocked ? 100 : p}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <section class="card">
            <div class="card-title">${isRu ? 'Аккаунты на этом устройстве' : 'Осы құрылғыдағы аккаунттар'}</div>
            <div class="col-stack">
              ${Object.values(accounts).map((acc) => `
                <div class="toggle-row">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="avatar avatar-sm ${G.getFrameClass(acc.equipped?.frame)}">${renderAvatarContent(acc)}</div>
                    <div>
                      <div style="font-size:13px;font-weight:600">${esc(acc.name)}</div>
                      <div style="font-size:11px;color:var(--muted)">${esc(acc.email)}</div>
                    </div>
                  </div>
                  ${acc.email === u.email
                    ? `<span class="tag tag-success">${isRu ? 'Активен' : 'Белсенді'}</span>`
                    : `<button type="button" class="btn btn-soft btn-sm" data-switch-acc="${esc(acc.email)}">${esc(dict.auth.loginBtn)}</button>`}
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn btn-ghost" id="newAccFromProfileBtn">+ ${esc(dict.auth.regTitle)}</button>
          </section>
        </div>
      </div>
    `;
  }

  /* ===================== SHELL RENDER ===================== */
  function applyGlobals(u = null) {
    const isLight = prefs.theme === 'light';
    let resolvedTheme = 'light';
    if (!isLight) {
      if (u && u.route === 'shop' && shopPreview && shopPreview.cat === 'theme') {
        resolvedTheme = shopPreview.id;
      } else {
        resolvedTheme = u?.equipped?.theme || 'default-violet';
      }
    }
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
    document.documentElement.setAttribute('lang', prefs.lang);
    const dict = L();
    const tl = document.getElementById('themeLightBtn');
    const td = document.getElementById('themeDarkBtn');
    if (tl) {
      tl.textContent = dict.light;
      tl.classList.toggle('active', isLight);
      tl.setAttribute('aria-pressed', String(isLight));
    }
    if (td) {
      td.textContent = dict.dark;
      td.classList.toggle('active', !isLight);
      td.setAttribute('aria-pressed', String(!isLight));
    }
    const mb = document.getElementById('mobileThemeBtn');
    if (mb) mb.textContent = !isLight ? '☀' : '☾';
    const lb = document.getElementById('sidebarLangBtn');
    if (lb) lb.textContent = prefs.lang === 'kk' ? 'ҚАЗ' : 'РУС';
    const tag = document.getElementById('brandTagline');
    if (tag) tag.textContent = dict.tagline;
    const elbl = document.getElementById('energyLabel');
    if (elbl) elbl.textContent = dict.energy;
    const elow = document.getElementById('enLowTxt');
    const emed = document.getElementById('enMedTxt');
    const ehigh = document.getElementById('enHighTxt');
    if (elow) elow.textContent = dict.low;
    if (emed) emed.textContent = dict.medium;
    if (ehigh) ehigh.textContent = dict.high;
    const isRu = prefs.lang === 'ru';
    document.querySelector('.sidebar')?.setAttribute('aria-label', isRu ? 'Основная навигация' : 'Негізгі навигация');
    document.querySelector('.theme-switch')?.setAttribute('aria-label', isRu ? 'Переключение темы' : 'Тақырыпты ауыстыру');
    document.getElementById('energySelector')?.setAttribute('aria-label', isRu ? 'Уровень энергии на день' : 'Бүгінгі энергия деңгейі');
    document.getElementById('mobileNav')?.setAttribute('aria-label', isRu ? 'Мобильная навигация' : 'Мобильді навигация');
  }

  function render() {
    const u = currentUser();
    if (u && u.route !== 'shop' && shopPreview) {
      shopPreview = null;
    }
    applyGlobals(u);
    const authRoot = document.getElementById('authRoot');
    const appShell = document.getElementById('appShell');

    if (!u || session.authMode === 'onboarding') {
      appShell.classList.add('hidden');
      authRoot.classList.remove('hidden');
      renderAuthScreen();
      return;
    }

    authRoot.classList.add('hidden');
    appShell.classList.remove('hidden');

    const dict = L();
    const avatarHtml = renderAvatarContent(u);
    const lvl = Math.floor((u.xp || 0) / 100) + 1;
    const frameCls = G.getFrameClass(u.equipped?.frame);
    const userTitle = G.getTitleText(u.equipped?.title, prefs.lang);

    document.getElementById('greetingText').textContent = `${dict.hello}, ${u.name}!`;
    document.getElementById('dateText').textContent = `· ${formatToday()}`;

    const topAv = document.getElementById('topAvatarBtn');
    topAv.className = `avatar avatar-btn ${frameCls}`.trim();
    topAv.innerHTML = avatarHtml;
    topAv.title = u.name;

    const sideAv = document.getElementById('sidebarAvatar');
    sideAv.className = `avatar avatar-sm ${frameCls}`.trim();
    sideAv.innerHTML = avatarHtml;

    document.getElementById('sidebarUserName').textContent = u.name;
    const sideTitleEl = document.getElementById('sidebarUserTitle');
    if (sideTitleEl) {
      sideTitleEl.textContent = userTitle ? `✦ ${userTitle}` : '';
      sideTitleEl.classList.toggle('hidden', !userTitle);
    }
    document.getElementById('sidebarUserLvl').textContent = `${dict.level} ${lvl} · ${u.xp || 0} XP`;
    const sideCoinsEl = document.getElementById('sidebarCoinsPill');
    if (sideCoinsEl) sideCoinsEl.textContent = `${u.coins || 0} 🪙`;

    const enSel = document.getElementById('energySelector');
    if (enSel) enSel.classList.toggle('hidden', u.route !== 'today');
    document.querySelectorAll('.energy-seg').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.energy === u.energy);
    });

    const todayUnfinished = u.tasks.filter((t) => isTodayTask(t) && !t.done).length;
    const allUnfinished = u.tasks.filter((t) => !t.done).length;
    const navOrder = [
      ['today', '◉', todayUnfinished],
      ['tasks', '✓', allUnfinished],
      ['learn', '▶', u.courses.length],
      ['habits', '↻', null],
      ['goals', '◎', null],
      ['shop', '🛍', `${u.coins || 0} 🪙`],
      ['stats', '▤', null],
      ['profile', '⚙', null],
    ];
    const activeTopRoute = (u.route === 'courseDetail' || u.route === 'focusSession') ? 'learn' : u.route;

    document.getElementById('desktopNav').innerHTML = navOrder.map(([id, ic, badge]) => `
      <button type="button" class="nav-item ${activeTopRoute === id ? 'active' : ''}" data-route="${id}">
        <span class="nav-icon">${ic}</span>
        <span>${esc(dict.nav[id][0])}</span>
        ${badge !== null ? `<span class="nav-badge">${badge}</span>` : ''}
      </button>
    `).join('');

    const mobOrder = ['today', 'tasks', 'learn', 'habits', 'shop'];
    document.getElementById('mobileNav').innerHTML = mobOrder.map((id) => `
      <button type="button" class="bnav-item ${activeTopRoute === id ? 'active' : ''}" data-route="${id}">
        ${esc(dict.nav[id][1])}
      </button>
    `).join('');

    document.getElementById('pageTitle').textContent = (dict.nav[u.route] || dict.nav.today)[2];
    updateTimerDOM();

    const ws = document.getElementById('workspace');
    if (u.route === 'today') ws.innerHTML = renderTodayView(u);
    else if (u.route === 'tasks') ws.innerHTML = renderTasksView(u);
    else if (u.route === 'learn') ws.innerHTML = renderLearnView(u);
    else if (u.route === 'courseDetail') ws.innerHTML = renderCourseDetailView(u);
    else if (u.route === 'focusSession') ws.innerHTML = renderFocusSessionView();
    else if (u.route === 'habits') ws.innerHTML = renderHabitsView(u);
    else if (u.route === 'goals') ws.innerHTML = renderGoalsView(u);
    else if (u.route === 'shop') ws.innerHTML = renderShopView(u);
    else if (u.route === 'stats') ws.innerHTML = renderStatsView(u);
    else if (u.route === 'profile') ws.innerHTML = renderProfileView(u);
  }

  /* ===================== MODALS & DRAWERS ===================== */
  function closeOverlays() {
    document.getElementById('overlay').classList.add('hidden');
    document.getElementById('modal').classList.add('hidden');
    document.getElementById('drawer').classList.add('hidden');
  }
  function showModal(html) {
    const m = document.getElementById('modal');
    m.innerHTML = html;
    document.getElementById('overlay').classList.remove('hidden');
    m.classList.remove('hidden');
  }

  function openCustomRewardModal(rewardId = null) {
    const u = currentUser();
    const isRu = prefs.lang === 'ru';
    const rw = rewardId ? (u.customRewards || []).find((x) => x.id === rewardId) : null;
    const presetIcons = ['🎬', '🎮', '☕', '🍕', '🎧', '🛍️', '📚', '🌿'];
    showModal(`
      <div class="card-head">
        <h2 class="card-title">${rw ? (isRu ? 'Редактировать награду' : 'Марапатты өңдеу') : (isRu ? 'Новая личная награда' : 'Жаңа жеке марапат')}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="customRewardForm" data-reward-id="${rw ? rw.id : ''}" class="col-stack">
        <div>
          <label class="field-label">${isRu ? 'Иконка / эмодзи' : 'Белгіше / эмодзи'}</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            ${presetIcons.map((ic) => `<button type="button" class="chip" data-pick-rw-icon="${ic}">${ic}</button>`).join('')}
          </div>
          <input class="input" id="rwIcon" value="${esc(rw ? rw.icon : '🎁')}" maxlength="4" style="max-width:110px" />
        </div>
        <div>
          <label class="field-label">${isRu ? 'Название награды' : 'Марапат атауы'}</label>
          <input class="input" id="rwTitle" value="${esc(rw ? rw.title : '')}" placeholder="${isRu ? 'Например: Поход в кино или любимый десерт' : 'Мысалы: Киноға бару немесе десерт'}" />
          <div class="field-err hidden" id="rwErr">${isRu ? 'Введите название награды' : 'Марапат атауын енгізіңіз'}</div>
        </div>
        <div>
          <label class="field-label">${isRu ? 'Цена в монетах (🪙)' : 'Монета бағасы (🪙)'}</label>
          <input class="input" type="number" id="rwPrice" min="5" max="5000" step="5" value="${rw ? rw.price : 100}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:6px">
          <button type="button" class="btn btn-ghost" data-close-overlay>${esc(L().ui.cancel)}</button>
          <button type="submit" class="btn btn-primary">${esc(L().ui.save)}</button>
        </div>
      </form>
    `);
  }

  function openTaskModal(taskId = null, defaults = {}) {
    const u = currentUser();
    const dict = L();
    const ui = dict.ui;
    const t = taskId ? u.tasks.find((x) => x.id === taskId) : null;
    const initTitle = t ? t.title : (defaults.title || '');
    const initEnergy = t ? t.energy : (defaults.energy || u?.energy || 'medium');
    const initCat = t ? t.category : (defaults.category || 'study');
    const initBucket = t ? (t.bucket || 'today') : (defaults.bucket || (u?.route === 'tasks' ? 'backlog' : 'today'));
    const initTime = t ? (t.time || '15:00') : (defaults.time || '15:00');
    const initDur = t ? (t.duration || 30) : (defaults.duration || 30);
    const initPrio = t ? Boolean(t.priority) : (defaults.priority !== undefined ? Boolean(defaults.priority) : false);
    showModal(`
      <div class="card-head">
        <h2 class="card-title">${t ? esc(ui.edit) : esc(ui.addTask)}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="taskForm" data-task-id="${t ? t.id : ''}" class="col-stack">
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Название задачи' : 'Тапсырма атауы'}</label>
          <input class="input" id="tTitle" value="${esc(initTitle)}" placeholder="${prefs.lang === 'ru' ? 'Например: Повторить модуль B1' : 'Мысалы: B1 модулін қайталау'}" />
          <div class="field-err hidden" id="tErr">${prefs.lang === 'ru' ? 'Введите название задачи' : 'Тапсырма атауын енгізіңіз'}</div>
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label">${esc(dict.energy)}</label>
            <select class="input" id="tEnergy">
              <option value="low" ${initEnergy === 'low' ? 'selected' : ''}>${esc(dict.low)}</option>
              <option value="medium" ${initEnergy === 'medium' ? 'selected' : ''}>${esc(dict.medium)}</option>
              <option value="high" ${initEnergy === 'high' ? 'selected' : ''}>${esc(dict.high)}</option>
            </select>
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Сфера' : 'Саласы'}</label>
            <select class="input" id="tCat">
              ${Object.entries(dict.categories).map(([k, v]) => `<option value="${k}" ${initCat === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-3">
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Срок' : 'Мерзімі'}</label>
            <select class="input" id="tBucket">
              <option value="today" ${initBucket === 'today' ? 'selected' : ''}>${esc(ui.grpToday)}</option>
              <option value="tomorrow" ${initBucket === 'tomorrow' ? 'selected' : ''}>${esc(ui.grpTomorrow)}</option>
              <option value="backlog" ${initBucket === 'backlog' ? 'selected' : ''}>${esc(ui.grpBacklog)}</option>
            </select>
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Время' : 'Уақыты'}</label>
            <input class="input" type="time" id="tTime" value="${esc(initTime)}" />
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Мин' : 'Мин'}</label>
            <input class="input" type="number" min="5" max="180" id="tDur" value="${initDur}" />
          </div>
        </div>
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Заметка' : 'Қосымша жазба'}</label>
          <input class="input" id="tNotes" value="${esc(t?.notes || '')}" placeholder="${prefs.lang === 'ru' ? 'Детали или ссылка...' : 'Мәлімет немесе мақсат...'}" />
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer">
          <input type="checkbox" id="tPrio" ${initPrio ? 'checked' : ''} />
          ${prefs.lang === 'ru' ? 'Высокий приоритет' : 'Жоғары басымдық'}
        </label>
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
          ${t ? `<button type="button" class="btn btn-danger" data-confirm-del-task="${t.id}">${esc(ui.delete)}</button>` : '<span></span>'}
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-overlay>${esc(ui.cancel)}</button>
            <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
          </div>
        </div>
      </form>
    `);
    setTimeout(() => document.getElementById('tTitle')?.focus(), 20);
  }

  function openHabitModal(habitId = null) {
    const u = currentUser();
    const dict = L();
    const ui = dict.ui;
    const h = habitId ? u.habits.find((x) => x.id === habitId) : null;
    showModal(`
      <div class="card-head">
        <h2 class="card-title">${h ? esc(h.title) : esc(ui.newHabit)}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="habitForm" data-habit-id="${h ? h.id : ''}" class="col-stack">
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Название привычки' : 'Әдет атауы'}</label>
          <input class="input" id="hTitle" value="${esc(h ? h.title : '')}" placeholder="${prefs.lang === 'ru' ? 'Например: Читать 15 минут перед сном' : 'Мысалы: Ұйықтар алдында 15 минут кітап оқу'}" />
          <div class="field-err hidden" id="hErr">${prefs.lang === 'ru' ? 'Введите название' : 'Әдет атауын енгізіңіз'}</div>
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Сфера' : 'Саласы'}</label>
            <select class="input" id="hCat">
              ${Object.entries(dict.categories).map(([k, v]) => `<option value="${k}" ${h?.category === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Напоминание' : 'Еске салу уақыты'}</label>
            <input class="input" type="time" id="hRem" value="${esc(h?.reminder || '20:00')}" />
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px">
          ${h ? `<button type="button" class="btn btn-danger" data-del-habit="${h.id}">${esc(ui.delete)}</button>` : '<span></span>'}
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-overlay>${esc(ui.cancel)}</button>
            <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
          </div>
        </div>
      </form>
    `);
  }

  function openGoalModal() {
    const u = currentUser();
    const dict = L();
    const ui = dict.ui;
    showModal(`
      <div class="card-head">
        <h2 class="card-title">${esc(ui.newGoal)}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="goalForm" class="col-stack">
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Название цели' : 'Мақсат атауы'}</label>
          <input class="input" id="gTitle" placeholder="${prefs.lang === 'ru' ? 'Например: Сдать IELTS на 7.0' : 'Мысалы: IELTS 7.0 тапсыру'}" />
          <div class="field-err hidden" id="gErr">${prefs.lang === 'ru' ? 'Введите название цели' : 'Мақсат атауын енгізіңіз'}</div>
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Сфера жизни' : 'Өмір саласы'}</label>
            <select class="input" id="gCat">
              ${Object.entries(dict.categories).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Срок' : 'Мерзімі'}</label>
            <input class="input" id="gDead" value="${prefs.lang === 'ru' ? '30 декабря' : '30 желтоқсан'}" />
          </div>
        </div>
        <div>
          <label class="field-label">${esc(ui.linkedHabit)}</label>
          <select class="input" id="gHabit">
            ${u.habits.map((h) => `<option value="${esc(h.title)}">${esc(h.title)}</option>`).join('')}
          </select>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
            <label class="field-label" style="margin:0">${prefs.lang === 'ru' ? 'Этапы (через запятую)' : 'Кезеңдер (үтір арқылы)'}</label>
            <button type="button" class="btn btn-soft btn-sm" id="aiSuggestMilestonesBtn">${esc(ui.aiMilestones)}</button>
          </div>
          <input class="input" id="gMilestones" value="${prefs.lang === 'ru' ? 'Оценить стартовый уровень, Еженедельная практика, Финальная проверка' : 'Бастапқы деңгейді анықтау, Апталық тәжірибе, Қорытынды тексеру'}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-ghost" data-close-overlay>${esc(ui.cancel)}</button>
          <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
        </div>
      </form>
    `);
  }

  function openCourseModal() {
    const dict = L();
    const ui = dict.ui;
    showModal(`
      <div class="card-head">
        <h2 class="card-title">${esc(ui.newCourse)}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="courseForm" class="col-stack">
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Название курса' : 'Курс атауы'}</label>
          <input class="input" id="cTitle" placeholder="${prefs.lang === 'ru' ? 'Например: Frontend разработка' : 'Мысалы: Frontend әзірлеу негіздері'}" required />
        </div>
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Описание' : 'Қысқаша сипаттама'}</label>
          <input class="input" id="cSub" placeholder="${prefs.lang === 'ru' ? 'Практический курс по модулям' : 'Модульдік практикалық курс'}" />
        </div>
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Модули (через запятую)' : 'Модульдер (үтір арқылы)'}</label>
          <input class="input" id="cMods" value="${prefs.lang === 'ru' ? 'Введение и настройка, Базовая практика, Мини-проект' : 'Кіріспе және баптау, Базалық тәжірибе, Шағын жоба'}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-ghost" data-close-overlay>${esc(ui.cancel)}</button>
          <button type="submit" class="btn btn-primary">${esc(ui.save)}</button>
        </div>
      </form>
    `);
  }

  function openSlotDrawer(slotId) {
    const u = currentUser();
    const s = u.timeline.find((x) => x.id === slotId);
    if (!s) return;
    const dict = L();
    const ui = dict.ui;
    const d = document.getElementById('drawer');
    d.innerHTML = `
      <div class="card-head">
        <h2 class="card-title">${prefs.lang === 'ru' ? 'Редактировать блок времени' : 'Уақыт блогын өңдеу'}</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-close-overlay>✕</button>
      </div>
      <form id="slotForm" data-slot-id="${s.id}" class="col-stack" style="flex:1">
        <div>
          <label class="field-label">${prefs.lang === 'ru' ? 'Название блока' : 'Блок атауы'}</label>
          <input class="input" id="sTitle" value="${esc(s.status === 'free' ? '' : s.title)}" placeholder="${prefs.lang === 'ru' ? 'Чем займётесь?' : 'Қандай тапсырма орындайсыз?'}" />
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Начало' : 'Басталуы'}</label>
            <input class="input" type="time" id="sStart" value="${esc(s.start)}" />
          </div>
          <div>
            <label class="field-label">${prefs.lang === 'ru' ? 'Конец' : 'Аяқталуы'}</label>
            <input class="input" type="time" id="sEnd" value="${esc(s.end)}" />
          </div>
        </div>
        <div class="ai-banner">✦ ${prefs.lang === 'ru' ? 'Рекомендуемая энергия слота:' : 'Ұсынылатын энергия деңгейі:'} <strong>${esc(dict[s.energy] || dict.medium)}</strong></div>
        <div style="margin-top:auto;display:flex;gap:8px">
          <button type="button" class="btn btn-ghost" style="flex:1" data-close-overlay>${esc(ui.cancel)}</button>
          <button type="submit" class="btn btn-primary" style="flex:1">${esc(ui.save)}</button>
        </div>
      </form>
    `;
    document.getElementById('overlay').classList.remove('hidden');
    d.classList.remove('hidden');
  }

  /* ===================== SMART PARSER & AI REBALANCE ===================== */
  function parseSmartTask(raw, defaultBucket = 'today') {
    let text = ' ' + String(raw || '').trim() + ' ';
    let time = '16:00';
    let duration = 30;
    let energy = currentUser()?.energy || 'medium';
    let category = 'study';
    let priority = false;
    let bucket = defaultBucket;
    let explicitCat = false;
    let explicitPrio = false;
    let explicitEnergy = false;
    let explicitBucket = false;
    let explicitTime = false;
    let explicitDur = false;
    const chips = [];
    const dict = L();
    const ui = dict.ui;

    // 1. Category hashtag (#учеба, #здоровье, #рост, #сознание, etc.)
    const catMatch = text.match(/(?:^|\s)#([a-zа-яёәіңғүұқөһ0-9_]+)(?=\s|$)/i);
    if (catMatch) {
      explicitCat = true;
      const tag = catMatch[1].toLowerCase();
      if (/^(учеб|учёб|работ|курс|оқу|жұмыс|study|work)/.test(tag)) category = 'study';
      else if (/^(здоров|спорт|сон|денсау|жаттығ|health)/.test(tag)) category = 'health';
      else if (/^(рост|книг|развит|портфол|даму|кітап|growth)/.test(tag)) category = 'growth';
      else if (/^(сознан|фокус|медит|отдых|сана|ой|mind)/.test(tag)) category = 'mind';
      chips.push({ text: `# ${catLabel(category)}` });
      text = text.replace(catMatch[0], ' ');
    }

    // 2. Priority (! or !важно / !маңызды)
    if (/(?:^|\s)!(?:важно|маңызды)?(?=\s|$)/i.test(text) || /(?:^|\s)!+(?=[a-zа-яёәіңғүұқөһ])/i.test(text)) {
      priority = true;
      explicitPrio = true;
      text = text.replace(/(?:^|\s)!(?:важно|маңызды)?(?=\s|$)/gi, ' ').replace(/(?:^|\s)!+/g, ' ');
      chips.push({ text: `★ ${ui.fPrio}`, prio: true });
    }

    // 3. Energy (^в / ^с / ^н, ^ж / ^о / ^т, or words)
    if (/(?:^|\s)(?:\^(?:в|ж|h)|жоғары|высокая|high)(?=\s|$|[.,;])/i.test(text)) {
      energy = 'high';
      explicitEnergy = true;
      text = text.replace(/(?:^|\s)(?:\^(?:в|ж|h)|жоғары|высокая|high)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: `⚡ ${dict.high}` });
    } else if (/(?:^|\s)(?:\^(?:н|т|l)|төмен|низкая|low)(?=\s|$|[.,;])/i.test(text)) {
      energy = 'low';
      explicitEnergy = true;
      text = text.replace(/(?:^|\s)(?:\^(?:н|т|l)|төмен|низкая|low)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: `⚡ ${dict.low}` });
    } else if (/(?:^|\s)(?:\^(?:с|о|m)|орташа|средняя|medium)(?=\s|$|[.,;])/i.test(text)) {
      energy = 'medium';
      explicitEnergy = true;
      text = text.replace(/(?:^|\s)(?:\^(?:с|о|m)|орташа|средняя|medium)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: `⚡ ${dict.medium}` });
    }

    // 4. Date / Bucket (завтра / сегодня / без даты / потом)
    if (/(?:^|\s)(?:завтра|ертең|tomorrow)(?=\s|$|[.,;])/i.test(text)) {
      bucket = 'tomorrow';
      explicitBucket = true;
      text = text.replace(/(?:^|\s)(?:завтра|ертең|tomorrow)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: ui.grpTomorrow });
    } else if (/(?:^|\s)(?:сегодня|бүгін|today)(?=\s|$|[.,;])/i.test(text)) {
      bucket = 'today';
      explicitBucket = true;
      text = text.replace(/(?:^|\s)(?:сегодня|бүгін|today)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: ui.grpToday });
    } else if (/(?:^|\s)(?:потом|бэклог|кейін|backlog)(?=\s|$|[.,;])/i.test(text)) {
      bucket = 'backlog';
      explicitBucket = true;
      text = text.replace(/(?:^|\s)(?:потом|бэклог|кейін|backlog)(?=\s|$|[.,;])/gi, ' ');
      chips.push({ text: ui.grpBacklog });
    }

    // 5. Time (HH:MM)
    const timeMatch = text.match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?=\s|$)/);
    if (timeMatch) {
      time = `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`;
      explicitTime = true;
      text = text.replace(timeMatch[0], ' ');
      chips.push({ text: `◷ ${time}` });
    }

    // 6. Duration (25 мин / 30м)
    const durMatch = text.match(/(?:^|\s)(\d{1,3})\s*(?:минут|мин|min|м)(?=\s|$|[.,;])/i);
    if (durMatch) {
      duration = Math.min(180, Math.max(5, parseInt(durMatch[1], 10)));
      explicitDur = true;
      text = text.replace(durMatch[0], ' ');
      chips.push({ text: `⏱ ${duration} ${ui.minUnit}` });
    }

    const title = text.replace(/\s{2,}/g, ' ').trim();
    return {
      title, time, duration, energy, category, priority, bucket, chips,
      explicitCat, explicitPrio, explicitEnergy, explicitBucket, explicitTime, explicitDur,
    };
  }

  function updateQuickChipsPreview(raw) {
    const bar = document.getElementById('quickChipsBar');
    if (bar) bar.innerHTML = renderQuickChipsInner(raw);
    const wrap = document.getElementById('quickWrap');
    if (wrap) wrap.classList.toggle('has-draft', hasQuickDraft(raw));
  }

  function rebalanceDay() {
    const u = currentUser();
    if (!u) return;
    const overdueTasks = u.tasks.filter((t) => isTodayTask(t) && t.overdue && !t.done);
    if (!overdueTasks.length) {
      toast(L().ui.rebalanceEmptyMsg);
      return;
    }
    u.prevSnapshot = {
      tasks: structuredClone(u.tasks),
    };

    const fixedTasks = u.tasks.filter((t) => isTodayTask(t) && !t.overdue);
    const occupied = fixedTasks.map((t) => {
      const s = timeToMinutes(t.time || '12:00');
      return [s, s + Math.max(15, Number(t.duration) || 30)];
    });

    const candidateStarts = ['12:30', '13:30', '15:00', '16:30', '18:00', '19:30', '20:45'].map(timeToMinutes);

    for (const t of overdueTasks) {
      const dur = Math.max(15, Number(t.duration) || 30);
      let chosen = candidateStarts.find((sMin) => {
        const eMin = sMin + dur;
        return !occupied.some(([os, oe]) => !(eMin <= os || sMin >= oe));
      });
      if (chosen === undefined) {
        const maxEnd = occupied.length ? Math.max(...occupied.map((x) => x[1])) : 780;
        chosen = Math.min(1380, Math.ceil((maxEnd + 15) / 15) * 15);
      }
      t.aiMovedFrom = t.time || '10:00';
      t.time = minutesToTime(chosen);
      t.overdue = false;
      t.bucket = 'today';
      occupied.push([chosen, chosen + dur]);
    }

    u.rebalanced = true;
    saveAll();
    render();
    showRebalanceSnackbar();
  }

  function undoRebalance() {
    const u = currentUser();
    if (!u || !u.prevSnapshot) return;
    if (u.prevSnapshot.tasks) u.tasks = u.prevSnapshot.tasks;
    u.prevSnapshot = null;
    u.rebalanced = false;
    document.querySelectorAll('.rebalance-snack').forEach((n) => n.remove());
    saveAll();
    render();
  }

  /* ===================== GLOBAL EVENTS ===================== */
  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : e.target?.parentElement;
    if (!el) return;

    const dismissBtn = el.closest('[data-dismiss-toast]');
    if (dismissBtn) {
      dismissBtn.closest('.toast')?.remove();
      return;
    }

    // Global language & theme
    if (el.closest('[data-toggle-lang]') || el.closest('#sidebarLangBtn')) {
      prefs.lang = prefs.lang === 'kk' ? 'ru' : 'kk';
      saveAll(); render(); return;
    }
    if (el.closest('[data-toggle-theme]') || el.closest('#mobileThemeBtn')) {
      prefs.theme = prefs.theme === 'light' ? 'dark' : 'light';
      saveAll(); render(); return;
    }
    const themeBtn = el.closest('[data-theme-set]');
    if (themeBtn) {
      prefs.theme = themeBtn.dataset.themeSet;
      saveAll(); render(); return;
    }

    const pickRwIcon = el.closest('[data-pick-rw-icon]');
    if (pickRwIcon) {
      const inp = document.getElementById('rwIcon');
      if (inp) inp.value = pickRwIcon.dataset.pickRwIcon;
      return;
    }

    // Auth & Onboarding actions
    const modeBtn = el.closest('[data-auth-mode]');
    if (modeBtn) {
      session.authMode = modeBtn.dataset.authMode;
      saveAll(); renderAuthScreen(); return;
    }
    if (el.closest('#demoLoginBtn')) {
      const demoEmail = 'demo@progress.kz';
      if (!accounts[demoEmail]) {
        accounts[demoEmail] = buildAccount({
          name: prefs.lang === 'ru' ? 'Алия' : 'Айдана',
          email: demoEmail,
          password: 'demo',
        });
      }
      session.email = demoEmail;
      session.authMode = 'login';
      saveAll();
      render();
      return;
    }
    const onbArea = el.closest('[data-onb-area]');
    if (onbArea) {
      const key = onbArea.dataset.onbArea;
      if (onbSelected.includes(key)) {
        if (onbSelected.length > 1) onbSelected = onbSelected.filter((x) => x !== key);
      } else {
        onbSelected.push(key);
      }
      renderAuthScreen();
      return;
    }
    const onbM = el.closest('[data-onb-mins]');
    if (onbM) {
      onbMins = parseInt(onbM.dataset.onbMins, 10);
      renderAuthScreen();
      return;
    }
    if (el.closest('#finishOnbBtn') && session.pendingOnb) {
      const p = session.pendingOnb;
      accounts[p.email] = buildAccount({
        name: p.name,
        email: p.email,
        password: p.password,
        areas: onbSelected,
        dailyMins: onbMins,
      });
      session.email = p.email;
      session.pendingOnb = null;
      session.authMode = 'login';
      saveAll();
      toast(`🎉 ${L().hello}, ${p.name}!`);
      render();
      return;
    }

    const u = currentUser();
    if (!u) return;

    // Navigation
    const routeEl = el.closest('[data-route]');
    if (routeEl) {
      u.route = routeEl.dataset.route;
      saveAll(); render(); return;
    }

    // Energy & Filters
    const energyBtn = el.closest('[data-energy]');
    if (energyBtn) {
      u.energy = energyBtn.dataset.energy;
      saveAll(); render(); return;
    }
    const filterBtn = el.closest('[data-filter]');
    if (filterBtn) {
      u.filter = filterBtn.dataset.filter;
      saveAll(); render(); return;
    }
    if (el.closest('[data-reset-filters]')) {
      u.filter = 'all';
      u.searchQuery = '';
      saveAll(); render(); return;
    }
    const statsBtn = el.closest('[data-stats-period]');
    if (statsBtn) {
      u.statsPeriod = statsBtn.dataset.statsPeriod;
      saveAll(); render(); return;
    }

    // Tasks
    if (el.closest('#undoDeleteTaskBtn') && lastDeletedTask) {
      u.tasks.splice(lastDeletedTask.index, 0, lastDeletedTask.task);
      lastDeletedTask = null;
      document.querySelectorAll('.del-snack').forEach((n) => n.remove());
      saveAll(); render(); return;
    }
    const tglPrio = el.closest('[data-toggle-prio]');
    if (tglPrio) {
      const t = u.tasks.find((x) => x.id === tglPrio.dataset.togglePrio);
      if (t) { t.priority = !t.priority; saveAll(); render(); }
      return;
    }
    const cycEn = el.closest('[data-cycle-energy]');
    if (cycEn) {
      const t = u.tasks.find((x) => x.id === cycEn.dataset.cycleEnergy);
      if (t) {
        const order = ['low', 'medium', 'high'];
        t.energy = order[(order.indexOf(t.energy) + 1) % 3];
        if (t.overdue) t.overdue = false;
        saveAll(); render();
      }
      return;
    }
    const mvToday = el.closest('[data-move-today]');
    if (mvToday) {
      const t = u.tasks.find((x) => x.id === mvToday.dataset.moveToday);
      if (t) {
        t.bucket = 'today';
        t.overdue = false;
        saveAll();
        toast(L().ui.movedToToday);
        render();
      }
      return;
    }
    const qDel = el.closest('[data-quick-del-task]');
    if (qDel) {
      const id = qDel.dataset.quickDelTask;
      const idx = u.tasks.findIndex((x) => x.id === id);
      if (idx !== -1) {
        const [removed] = u.tasks.splice(idx, 1);
        lastDeletedTask = { task: removed, index: idx };
        saveAll();
        render();
        showDeleteUndoSnackbar(removed.title);
      }
      return;
    }
    const tglTask = el.closest('[data-toggle-task]');
    if (tglTask) {
      const t = u.tasks.find((x) => x.id === tglTask.dataset.toggleTask);
      if (t) {
        t.done = !t.done;
        const isRu = prefs.lang === 'ru';
        if (t.done) {
          let xpGain = t.priority ? 30 : 15;
          const coinGain = t.priority ? 20 : 10;
          const mindful = t.energy === u.energy;
          if (mindful) xpGain += 10;

          const curHour = new Date().getHours();
          const taskHour = parseInt((t.time || '12:00').split(':')[0], 10);
          if (curHour < 9 || (!Number.isNaN(taskHour) && taskHour < 9)) {
            u.earlyBirdDone = true;
          }

          t._grantedReward = { xp: xpGain, coins: coinGain, dateKey: G.todayKey(), cat: t.category };
          addXP(u, xpGain);
          u.coins = (u.coins || 0) + coinGain;

          const mindfulNote = mindful ? (isRu ? ' · ⚡ В энергии' : ' · ⚡ Энергияға сай') : '';
          toast(`+${xpGain} XP · +${coinGain} 🪙${mindfulNote}`);

          if (u.equipped?.confetti) {
            G.spawnConfetti(tglTask);
          }

          const todayPool = u.tasks.filter((x) => isTodayTask(x));
          if (todayPool.length >= 3 && todayPool.every((x) => x.done) && u.cleanDayClaimedDate !== G.todayKey()) {
            u.cleanDayClaimedDate = G.todayKey();
            addXP(u, 50);
            u.coins = (u.coins || 0) + 30;
            toast(isRu ? '🎉 Чистый день! +50 XP · +30 🪙' : '🎉 Таза күн! +50 XP · +30 🪙');
          }

          G.evaluateNewAchievements(u, prefs.lang, toast);
        } else {
          const prev = t._grantedReward || { xp: t.priority ? 30 : 15, coins: t.priority ? 20 : 10 };
          u.xp = Math.max(0, (u.xp || 0) - prev.xp);
          u.coins = Math.max(0, (u.coins || 0) - prev.coins);
          delete t._grantedReward;
          toast(`−${prev.xp} XP · −${prev.coins} 🪙`);
        }
        saveAll(); render();
      }
      return;
    }
    const openTaskEl = el.closest('[data-open-task]');
    if (openTaskEl) { openTaskModal(openTaskEl.dataset.openTask); return; }

    const addSlotEl = el.closest('[data-add-slot]');
    if (addSlotEl) {
      openTaskModal(null, {
        time: addSlotEl.dataset.addSlot || '14:00',
        duration: parseInt(addSlotEl.dataset.slotDur, 10) || 45,
        bucket: 'today',
      });
      return;
    }

    if (el.closest('[data-open-new-task]') || el.closest('#heroAddTaskBtn')) {
      openTaskModal(null, { bucket: u.route === 'tasks' ? 'backlog' : 'today' });
      return;
    }

    if (el.closest('#openTaskModalBtn')) {
      const raw = document.getElementById('quickAddInput')?.value || '';
      const defBucket = u.route === 'tasks' ? 'backlog' : 'today';
      const parsed = raw.trim() ? parseSmartTask(raw, defBucket) : null;
      openTaskModal(null, {
        title: parsed?.title || '',
        category: parsed?.explicitCat ? parsed.category : (qaDraft.category || 'study'),
        energy: parsed?.explicitEnergy ? parsed.energy : (qaDraft.energy || u.energy || 'medium'),
        priority: Boolean(parsed?.explicitPrio || qaDraft.priority),
        bucket: parsed?.explicitBucket ? parsed.bucket : (qaDraft.bucket || defBucket),
        time: parsed?.explicitTime ? parsed.time : '15:00',
        duration: parsed?.explicitDur ? parsed.duration : 30,
      });
      return;
    }

    const addTplEl = el.closest('[data-add-template]');
    if (addTplEl) {
      const isRu = prefs.lang === 'ru';
      const key = addTplEl.dataset.addTemplate;
      const presets = {
        study: {
          title: isRu ? 'Английский язык · практика' : 'Ағылшын тілі · практика',
          category: 'study',
          time: '18:30',
          duration: 30,
          energy: 'medium',
          priority: true,
        },
        health: {
          title: isRu ? 'Прогулка на свежем воздухе' : 'Таза ауада серуендеу',
          category: 'health',
          time: '12:30',
          duration: 20,
          energy: 'low',
          priority: false,
        },
        focus: {
          title: isRu ? 'Глубокая работа над проектом' : 'Жоба бойынша терең жұмыс',
          category: 'growth',
          time: '10:00',
          duration: 45,
          energy: 'high',
          priority: true,
        },
      };
      const p = presets[key] || presets.study;
      u.tasks.unshift({
        id: 't' + Date.now(),
        ...p,
        bucket: u.route === 'tasks' ? 'backlog' : 'today',
        overdue: false,
        done: false,
        notes: '',
      });
      saveAll();
      toast(L().ui.savedToast);
      render();
      return;
    }

    // Interactive Quick-Add Chips
    const qaCatBtn = el.closest('[data-qa-cat]');
    if (qaCatBtn) {
      const val = qaCatBtn.dataset.qaCat;
      qaDraft.category = qaDraft.category === val ? null : val;
      updateQuickChipsPreview(document.getElementById('quickAddInput')?.value || '');
      document.getElementById('quickAddInput')?.focus();
      return;
    }
    const qaEnBtn = el.closest('[data-qa-energy]');
    if (qaEnBtn) {
      const val = qaEnBtn.dataset.qaEnergy;
      qaDraft.energy = qaDraft.energy === val ? null : val;
      updateQuickChipsPreview(document.getElementById('quickAddInput')?.value || '');
      document.getElementById('quickAddInput')?.focus();
      return;
    }
    if (el.closest('[data-qa-prio]')) {
      qaDraft.priority = !qaDraft.priority;
      updateQuickChipsPreview(document.getElementById('quickAddInput')?.value || '');
      document.getElementById('quickAddInput')?.focus();
      return;
    }
    if (el.closest('[data-qa-tomorrow]')) {
      qaDraft.bucket = qaDraft.bucket === 'tomorrow' ? null : 'tomorrow';
      updateQuickChipsPreview(document.getElementById('quickAddInput')?.value || '');
      document.getElementById('quickAddInput')?.focus();
      return;
    }

    const delTaskBtn = el.closest('[data-confirm-del-task]');
    if (delTaskBtn) {
      const id = delTaskBtn.dataset.confirmDelTask;
      u.tasks = u.tasks.filter((x) => x.id !== id);
      saveAll(); closeOverlays(); render(); return;
    }

    const focusTaskBtn = el.closest('[data-focus-task]');
    if (focusTaskBtn) {
      const t = u.tasks.find((x) => x.id === focusTaskBtn.dataset.focusTask);
      if (t) startFocusSession({ title: t.title, mins: t.duration || 25, taskId: t.id });
      return;
    }
    if (el.closest('[data-quick-focus]')) {
      startFocusSession({ title: prefs.lang === 'ru' ? 'Глубокая фокус-сессия' : 'Терең фокус-сессия', mins: 20 });
      return;
    }

    // Courses & Focus Timer
    const openCourseEl = el.closest('[data-open-course]');
    if (openCourseEl) {
      u.activeCourseId = openCourseEl.dataset.openCourse;
      u.route = 'courseDetail';
      saveAll(); render(); return;
    }
    if (el.closest('#openCourseModalBtn')) { openCourseModal(); return; }

    const addModBtn = el.closest('[data-add-module]');
    if (addModBtn) {
      const c = u.courses.find((x) => x.id === addModBtn.dataset.addModule);
      if (c) {
        const num = c.modules.length + 1;
        c.modules.push({
          id: 'm' + Date.now(),
          title: prefs.lang === 'ru' ? `Модуль ${num} · Практическое занятие` : `${num}-модуль · Практикалық сабақ`,
          mins: 20,
          done: false,
        });
        saveAll(); render();
      }
      return;
    }

    const tglMod = el.closest('[data-toggle-module]');
    if (tglMod) {
      const [cid, mid] = tglMod.dataset.toggleModule.split(':');
      const c = u.courses.find((x) => x.id === cid);
      const m = c?.modules.find((x) => x.id === mid);
      if (m) { m.done = !m.done; if (m.done) addXP(u, 20); saveAll(); render(); }
      return;
    }

    const startMod = el.closest('[data-start-module]');
    if (startMod) {
      const [cid, mid] = startMod.dataset.startModule.split(':');
      const c = u.courses.find((x) => x.id === cid);
      const m = c?.modules.find((x) => x.id === mid);
      if (c && m) startFocusSession({ title: `${c.title} · ${m.title}`, mins: m.mins || 20, courseId: cid, moduleId: mid });
      return;
    }

    const presetBtn = el.closest('[data-timer-preset]');
    if (presetBtn) { setTimerPreset(parseInt(presetBtn.dataset.timerPreset, 10)); return; }
    if (el.closest('#toggleTimerBtn')) { toggleTimerRun(); return; }
    if (el.closest('#completeTimerBtn')) { completeFocusSession(); return; }
    if (el.closest('#toggleAmbientBtn')) { setAmbientSound(!focusTimer.ambientOn); render(); return; }

    // Habits
    if (el.closest('#openHabitModalBtn')) { openHabitModal(null); return; }
    const openHab = el.closest('[data-open-habit]');
    if (openHab) { openHabitModal(openHab.dataset.openHabit); return; }
    const delHab = el.closest('[data-del-habit]');
    if (delHab) {
      u.habits = u.habits.filter((x) => x.id !== delHab.dataset.delHabit);
      saveAll(); closeOverlays(); render(); return;
    }
    const habDay = el.closest('[data-toggle-habit-day]');
    if (habDay) {
      const [hid, idxStr] = habDay.dataset.toggleHabitDay.split(':');
      const h = u.habits.find((x) => x.id === hid);
      const idx = parseInt(idxStr, 10);
      if (h) {
        h.days[idx] = h.days[idx] === 1 ? 0 : 1;
        h.streak = Math.max(1, h.days.filter((v) => v > 0).length + 2);
        G.evaluateNewAchievements(u, prefs.lang, toast);
        saveAll(); render();
      }
      return;
    }
    const chkHab = el.closest('[data-checkin-habit]');
    if (chkHab) {
      const h = u.habits.find((x) => x.id === chkHab.dataset.checkinHabit);
      if (h && h.days[6] !== 1) {
        h.days[6] = 1; h.streak += 1; h.frozenToday = false;
        addXP(u, 15);
        u.coins = (u.coins || 0) + 5;
        toast('+15 XP · +5 🪙 ✓');
        G.evaluateNewAchievements(u, prefs.lang, toast);
        saveAll(); render();
      }
      return;
    }
    const frzHab = el.closest('[data-freeze-habit]');
    if (frzHab) {
      const h = u.habits.find((x) => x.id === frzHab.dataset.freezeHabit);
      if (h && h.freezesLeft > 0 && !h.frozenToday) {
        h.frozenToday = true; h.freezesLeft -= 1; h.days[6] = 2;
        toast('❄ Streak Freeze ✓');
        saveAll(); render();
      }
      return;
    }

    // Goals
    if (el.closest('#openGoalModalBtn')) { openGoalModal(); return; }
    if (el.closest('#aiSuggestMilestonesBtn')) {
      const titleVal = (document.getElementById('gTitle')?.value || '').toLowerCase();
      const inp = document.getElementById('gMilestones');
      if (inp) {
        if (/ielts|english|ағылшын|английск/i.test(titleVal)) {
          inp.value = prefs.lang === 'ru'
            ? 'Диагностический тест, 400 академических слов, 8 разговорных сессий, Пробный экзамен'
            : 'Диагностикалық тест, 400 академиялық сөз, 8 сөйлеу сессиясы, Сынақ емтиханы';
        } else if (/ux|ui|портфолио|дизайн|код|web/i.test(titleVal)) {
          inp.value = prefs.lang === 'ru'
            ? 'Исследование и CJM, Сборка UI Kit, Интерактивный прототип, Публикация рабочего сайта'
            : 'Зерттеу және CJM, UI Kit құрастыру, Интерактивті прототип, Веб-сайтты жариялау';
        } else {
          inp.value = prefs.lang === 'ru'
            ? 'Составить план на 4 недели, Выполнить первые 5 практик, Промежуточный замер, Финальный результат'
            : '4 апталық жоспар құру, Алғашқы 5 тәжірибені орындау, Аралық тексеру, Қорытынды нәтиже';
        }
      }
      return;
    }
    const tglMs = el.closest('[data-toggle-milestone]');
    if (tglMs) {
      const [gid, mid] = tglMs.dataset.toggleMilestone.split(':');
      const g = u.goals.find((x) => x.id === gid);
      const m = g?.milestones.find((x) => x.id === mid);
      if (m) {
        m.done = !m.done;
        if (m.done) { addXP(u, 40); toast('+40 XP ✓'); }
        saveAll(); render();
      }
      return;
    }
    const delGoal = el.closest('[data-delete-goal]');
    if (delGoal) {
      u.goals = u.goals.filter((x) => x.id !== delGoal.dataset.deleteGoal);
      saveAll(); render(); return;
    }

    // Timeline & Summary
    if (el.closest('#rebalanceBtn')) { rebalanceDay(); return; }
    if (el.closest('#undoRebalanceBtn')) { undoRebalance(); return; }
    if (el.closest('#toggleSummaryBtn')) { u.summaryOpen = !u.summaryOpen; saveAll(); render(); return; }
    const slotBtn = el.closest('[data-edit-slot]');
    if (slotBtn) { openSlotDrawer(slotBtn.dataset.editSlot); return; }

    // Profile actions & Avatar picker
    if (el.closest('#uploadAvatarBtn') || el.closest('#triggerAvatarUploadBtn')) {
      document.getElementById('avatarFileInput')?.click();
      return;
    }
    const selAv = el.closest('[data-select-avatar]');
    if (selAv) {
      u.avatar = selAv.dataset.selectAvatar || null;
      saveAll();
      toast(L().ui.savedToast);
      render();
      return;
    }
    const profTgl = el.closest('[data-prof-toggle]');
    if (profTgl) {
      const key = profTgl.dataset.profToggle;
      u.settings = u.settings || {};
      u.settings[key] = !u.settings[key];
      saveAll(); render(); return;
    }
    if (el.closest('#logoutBtn')) {
      clearInterval(focusTimer.intervalId);
      setAmbientSound(false);
      session.email = null;
      session.authMode = 'login';
      saveAll(); render(); return;
    }
    if (el.closest('#newAccFromProfileBtn')) {
      clearInterval(focusTimer.intervalId);
      setAmbientSound(false);
      session.email = null;
      session.authMode = 'register';
      saveAll(); render(); return;
    }
    const swAcc = el.closest('[data-switch-acc]');
    if (swAcc) {
      session.email = swAcc.dataset.switchAcc;
      saveAll(); render(); return;
    }

    // Shop, Cosmetics, Personal Rewards & Habit Boosts
    const shopTabBtn = el.closest('[data-shop-tab]');
    if (shopTabBtn) {
      u.shopTab = shopTabBtn.dataset.shopTab;
      shopPreview = null;
      saveAll(); render(); return;
    }
    if (el.closest('#resetShopPreviewBtn')) {
      shopPreview = null;
      render(); return;
    }
    const buyItemBtn = el.closest('[data-buy-item]');
    if (buyItemBtn) {
      const isRu = prefs.lang === 'ru';
      const item = G.SHOP_ITEMS.find((x) => x.id === buyItemBtn.dataset.buyItem);
      if (item && !G.isItemUnlocked(u, item) && !item.exclusive) {
        if ((u.coins || 0) < item.price) {
          toast(isRu ? 'Недостаточно монет 🪙' : 'Монета жеткіліксіз 🪙');
          return;
        }
        u.coins -= item.price;
        u.ownedItems.push(item.id);
        u.shopPurchasesCount = (u.shopPurchasesCount || 0) + 1;

        u.equipped = u.equipped || {};
        if (item.cat === 'frame') u.equipped.frame = item.id;
        else if (item.cat === 'title') u.equipped.title = item.id;
        else if (item.cat === 'banner') u.equipped.banner = item.id;
        else if (item.cat === 'theme') { u.equipped.theme = item.id; prefs.theme = 'dark'; }
        else if (item.cat === 'effect' && item.id === 'fx-confetti') u.equipped.confetti = true;

        shopPreview = null;
        G.spawnConfetti(buyItemBtn);
        const itemName = isRu ? item.ru[0] : item.kk[0];
        toast(isRu ? `✨ Куплено и применено: «${itemName}»` : `✨ Сатып алынды: «${itemName}»`);
        G.evaluateNewAchievements(u, prefs.lang, toast);
        saveAll(); render();
      }
      return;
    }
    const equipItemBtn = el.closest('[data-equip-item]');
    if (equipItemBtn) {
      const isRu = prefs.lang === 'ru';
      const item = G.SHOP_ITEMS.find((x) => x.id === equipItemBtn.dataset.equipItem);
      if (item && G.isItemUnlocked(u, item)) {
        u.equipped = u.equipped || {};
        if (item.cat === 'frame') {
          u.equipped.frame = u.equipped.frame === item.id ? null : item.id;
        } else if (item.cat === 'title') {
          u.equipped.title = u.equipped.title === item.id ? null : item.id;
        } else if (item.cat === 'banner') {
          u.equipped.banner = u.equipped.banner === item.id ? null : item.id;
        } else if (item.cat === 'theme') {
          u.equipped.theme = item.id;
          prefs.theme = 'dark';
        } else if (item.cat === 'effect' && item.id === 'fx-confetti') {
          u.equipped.confetti = !u.equipped.confetti;
        }
        shopPreview = null;
        toast(isRu ? 'Оформление обновлено ✓' : 'Безендіру жаңартылды ✓');
        saveAll(); render();
      }
      return;
    }
    const prevCard = el.closest('[data-preview-item]');
    if (prevCard) {
      const item = G.SHOP_ITEMS.find((x) => x.id === prevCard.dataset.previewItem);
      if (item) {
        if (shopPreview && shopPreview.id === item.id) {
          shopPreview = null;
        } else {
          shopPreview = { cat: item.cat, id: item.id };
          if (item.cat === 'theme') prefs.theme = 'dark';
        }
        render();
      }
      return;
    }
    if (el.closest('#openCustomRewardModalBtn')) {
      openCustomRewardModal(null);
      return;
    }
    const editRwBtn = el.closest('[data-edit-reward]');
    if (editRwBtn) {
      openCustomRewardModal(editRwBtn.dataset.editReward);
      return;
    }
    const delRwBtn = el.closest('[data-del-reward]');
    if (delRwBtn) {
      u.customRewards = (u.customRewards || []).filter((x) => x.id !== delRwBtn.dataset.delReward);
      saveAll(); render(); return;
    }
    const claimRwBtn = el.closest('[data-claim-reward]');
    if (claimRwBtn) {
      const isRu = prefs.lang === 'ru';
      const rw = (u.customRewards || []).find((x) => x.id === claimRwBtn.dataset.claimReward);
      if (rw) {
        if ((u.coins || 0) < rw.price) {
          toast(isRu ? 'Недостаточно монет 🪙' : 'Монета жеткіліксіз 🪙');
          return;
        }
        u.coins -= rw.price;
        u.rewardHistory = u.rewardHistory || [];
        u.rewardHistory.unshift({
          id: 'rh' + Date.now(),
          icon: rw.icon || '🎁',
          title: rw.title,
          price: rw.price,
          date: formatToday(),
        });
        G.spawnConfetti(claimRwBtn);
        toast(isRu ? `🎉 Награда получена: ${rw.title}!` : `🎉 Марапат алынды: ${rw.title}!`);
        saveAll(); render();
      }
      return;
    }
    const buyFreezeBtn = el.closest('#buyStreakFreezeBtn');
    if (buyFreezeBtn) {
      const isRu = prefs.lang === 'ru';
      if ((u.coins || 0) < 100) {
        toast(isRu ? 'Недостаточно монет (нужно 100 🪙)' : 'Монета жеткіліксіз (100 🪙 қажет)');
        return;
      }
      const sel = document.getElementById('boostHabitSelect');
      const h = u.habits.find((x) => x.id === sel?.value) || u.habits[0];
      if (!h) {
        toast(isRu ? 'Сначала создайте привычку' : 'Алдымен әдет қосыңыз');
        return;
      }
      u.coins -= 100;
      h.freezesLeft = (h.freezesLeft || 0) + 1;
      u.shopPurchasesCount = (u.shopPurchasesCount || 0) + 1;
      G.spawnConfetti(buyFreezeBtn);
      toast(isRu ? `❄️ +1 Заморозка для «${h.title}»` : `❄️ «${h.title}» үшін +1 мұздату`);
      G.evaluateNewAchievements(u, prefs.lang, toast);
      saveAll(); render();
      return;
    }

    if (el.closest('#overlay') || el.closest('[data-close-overlay]')) {
      closeOverlays();
    }
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const dict = L();

    // Auth Form
    if (e.target.id === 'authForm') {
      const isReg = session.authMode === 'register';
      const email = (document.getElementById('authEmail')?.value || '').trim().toLowerCase();
      const pass = (document.getElementById('authPass')?.value || '').trim();
      const name = (document.getElementById('authName')?.value || '').trim();

      if (isReg && name.length < 2) { renderAuthScreen(dict.auth.errName); return; }
      if (!email || !email.includes('@')) { renderAuthScreen(dict.auth.errEmail); return; }
      if (pass.length < 4) { renderAuthScreen(dict.auth.errPass); return; }

      if (isReg) {
        if (accounts[email]) { renderAuthScreen(dict.auth.errExists); return; }
        session.pendingOnb = { name, email, password: pass };
        session.authMode = 'onboarding';
        saveAll(); renderAuthScreen();
      } else {
        const acc = accounts[email];
        if (!acc || acc.password !== pass) { renderAuthScreen(dict.auth.errInvalid); return; }
        session.email = email;
        saveAll(); render();
      }
      return;
    }

    const u = currentUser();
    if (!u) return;

    // Quick Add Task
    if (e.target.id === 'quickAddForm') {
      const inp = document.getElementById('quickAddInput');
      if (!inp || !inp.value.trim()) return;
      const defaultBucket = u.route === 'tasks' ? 'backlog' : 'today';
      const parsed = parseSmartTask(inp.value, defaultBucket);
      if (!parsed.title) return;
      u.tasks.unshift({
        id: 't' + Date.now(),
        title: parsed.title,
        category: parsed.explicitCat ? parsed.category : (qaDraft.category || 'study'),
        time: parsed.time,
        duration: parsed.duration,
        energy: parsed.explicitEnergy ? parsed.energy : (qaDraft.energy || u.energy || 'medium'),
        priority: Boolean(parsed.explicitPrio || qaDraft.priority),
        bucket: parsed.explicitBucket ? parsed.bucket : (qaDraft.bucket || defaultBucket),
        overdue: false,
        done: false,
        notes: '',
      });
      qaDraft = { category: null, energy: null, priority: false, bucket: null };
      saveAll();
      toast(dict.ui.savedToast);
      render();
      return;
    }

    // Day Summary
    if (e.target.id === 'summaryForm') {
      u.dailyWin = (document.getElementById('dailyWinInput')?.value || '').trim();
      saveAll();
      toast(dict.ui.savedToast);
      render();
      return;
    }

    // Task Modal
    if (e.target.id === 'taskForm') {
      const title = (document.getElementById('tTitle')?.value || '').trim();
      if (!title) {
        document.getElementById('tTitle')?.classList.add('error');
        document.getElementById('tErr')?.classList.remove('hidden');
        return;
      }
      const existingId = e.target.dataset.taskId;
      const bucketVal = document.getElementById('tBucket')?.value || 'today';
      const payload = {
        title,
        energy: document.getElementById('tEnergy').value,
        category: document.getElementById('tCat').value,
        bucket: bucketVal,
        time: document.getElementById('tTime').value || '15:00',
        duration: parseInt(document.getElementById('tDur').value, 10) || 30,
        notes: (document.getElementById('tNotes').value || '').trim(),
        priority: document.getElementById('tPrio').checked,
      };
      if (bucketVal !== 'today' && existingId) {
        payload.overdue = false;
      }
      if (existingId) {
        const t = u.tasks.find((x) => x.id === existingId);
        if (t) {
          if (t.time !== payload.time) delete t.aiMovedFrom;
          Object.assign(t, payload);
        }
      } else {
        u.tasks.unshift({ id: 't' + Date.now(), overdue: false, done: false, ...payload });
      }
      qaDraft = { category: null, energy: null, priority: false, bucket: null };
      saveAll(); closeOverlays(); toast(dict.ui.savedToast); render();
      return;
    }

    // Habit Modal
    if (e.target.id === 'habitForm') {
      const title = (document.getElementById('hTitle')?.value || '').trim();
      if (!title) {
        document.getElementById('hTitle')?.classList.add('error');
        document.getElementById('hErr')?.classList.remove('hidden');
        return;
      }
      const hid = e.target.dataset.habitId;
      if (hid) {
        const h = u.habits.find((x) => x.id === hid);
        if (h) {
          h.title = title;
          h.category = document.getElementById('hCat').value;
          h.reminder = document.getElementById('hRem').value;
        }
      } else {
        u.habits.push({
          id: 'h' + Date.now(),
          title,
          category: document.getElementById('hCat').value,
          reminder: document.getElementById('hRem').value || '20:00',
          streak: 1,
          freezesLeft: 2,
          frozenToday: false,
          days: [0, 0, 0, 0, 0, 0, 0],
        });
      }
      saveAll(); closeOverlays(); toast(dict.ui.savedToast); render();
      return;
    }

    // Goal Modal
    if (e.target.id === 'goalForm') {
      const title = (document.getElementById('gTitle')?.value || '').trim();
      if (!title) {
        document.getElementById('gTitle')?.classList.add('error');
        document.getElementById('gErr')?.classList.remove('hidden');
        return;
      }
      const ms = (document.getElementById('gMilestones')?.value || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
      u.goals.unshift({
        id: 'g' + Date.now(),
        title,
        category: document.getElementById('gCat').value,
        deadline: (document.getElementById('gDead').value || '').trim() || '30 желтоқсан',
        linkedHabit: document.getElementById('gHabit')?.value || '',
        milestones: (ms.length ? ms : ['1-кезең']).map((m, i) => ({ id: 'm' + Date.now() + i, title: m, done: false })),
      });
      saveAll(); closeOverlays(); toast(dict.ui.savedToast); render();
      return;
    }

    // Course Modal
    if (e.target.id === 'courseForm') {
      const title = (document.getElementById('cTitle')?.value || '').trim();
      if (!title) return;
      const sub = (document.getElementById('cSub')?.value || '').trim();
      const mods = (document.getElementById('cMods')?.value || '').split(',').map((x) => x.trim()).filter(Boolean);
      const cid = 'c' + Date.now();
      u.courses.push({
        id: cid,
        title,
        subtitle: sub || 'Progress Course',
        category: 'study',
        modules: (mods.length ? mods : ['1-модуль']).map((m, i) => ({ id: 'cm' + Date.now() + i, title: m, mins: 20, done: false })),
      });
      u.activeCourseId = cid;
      u.route = 'courseDetail';
      saveAll(); closeOverlays(); toast(dict.ui.savedToast); render();
      return;
    }

    // Slot Drawer
    if (e.target.id === 'slotForm') {
      const s = u.timeline.find((x) => x.id === e.target.dataset.slotId);
      if (s) {
        const newTitle = (document.getElementById('sTitle')?.value || '').trim();
        if (newTitle) s.title = newTitle;
        s.start = document.getElementById('sStart').value || s.start;
        s.end = document.getElementById('sEnd').value || s.end;
        if (s.status === 'free' && newTitle) {
          s.status = 'default';
          s.meta = `${dict[s.energy] || dict.medium}`;
        }
        saveAll(); closeOverlays(); toast(dict.ui.savedToast); render();
      }
      return;
    }

    // Profile Form
    if (e.target.id === 'profileForm') {
      const newName = (document.getElementById('profName')?.value || '').trim();
      if (newName.length >= 2) u.name = newName;
      prefs.lang = document.getElementById('profLang').value;
      u.settings = u.settings || {};
      u.settings.reminderTime = document.getElementById('profRemTime').value || '19:00';
      saveAll();
      toast(L().ui.savedToast);
      render();
      return;
    }

    // Custom Reward Modal
    if (e.target.id === 'customRewardForm') {
      const title = (document.getElementById('rwTitle')?.value || '').trim();
      if (!title) {
        document.getElementById('rwTitle')?.classList.add('error');
        document.getElementById('rwErr')?.classList.remove('hidden');
        return;
      }
      const icon = (document.getElementById('rwIcon')?.value || '').trim() || '🎁';
      const price = Math.max(5, parseInt(document.getElementById('rwPrice')?.value || '100', 10) || 100);
      const rwId = e.target.dataset.rewardId;
      u.customRewards = u.customRewards || [];
      if (rwId) {
        const rw = u.customRewards.find((x) => x.id === rwId);
        if (rw) {
          rw.icon = icon;
          rw.title = title;
          rw.price = price;
        }
      } else {
        u.customRewards.unshift({ id: 'rw' + Date.now(), icon, title, price });
      }
      saveAll();
      closeOverlays();
      toast(L().ui.savedToast);
      render();
    }
  });

  document.addEventListener('input', (e) => {
    if (!e.target) return;
    if (e.target.id === 'quickAddInput') {
      updateQuickChipsPreview(e.target.value);
      return;
    }
    if (e.target.id === 'taskSearchInput') {
      const u = currentUser();
      if (!u) return;
      u.searchQuery = e.target.value;
      saveAll();
      const box = document.getElementById('tasksListResults');
      if (box) {
        box.innerHTML = u.route === 'tasks' ? renderBacklogGroupedResults(u) : renderTodayTasksResults(u);
      }
    }
  });

  document.addEventListener('change', async (e) => {
    if (!e.target) return;
    if (e.target.id === 'taskSortSelect') {
      const u = currentUser();
      if (!u) return;
      u.sortBy = e.target.value;
      saveAll();
      render();
      return;
    }
    if (e.target.id === 'avatarFileInput') {
      const file = e.target.files?.[0];
      const u = currentUser();
      if (!file || !u) return;
      try {
        const dataUrl = await cropFileToAvatarDataUrl(file);
        u.avatar = dataUrl;
        saveAll();
        toast(L().ui.savedToast);
        render();
      } catch {
        toast(prefs.lang === 'ru' ? 'Не удалось загрузить изображение' : 'Суретті жүктеу мүмкін болмады');
      }
    }
  });

  render();
})();
