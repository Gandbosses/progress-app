window.PROGRESS_GAME = (function () {
  const SHOP_ITEMS = [
    // 1. Avatar Frames
    {
      id: 'frame-neon',
      cat: 'frame',
      price: 50,
      cssClass: 'frame-neon',
      swatchBg: 'radial-gradient(circle, rgba(168,85,247,0.35), transparent 70%)',
      ru: ['Неоновый фиолет', 'Тонкое неоновое свечение вокруг аватара'],
      kk: ['Неон күлгін', 'Аватар айналасындағы жұмсақ неон жарығы'],
    },
    {
      id: 'frame-gold',
      cat: 'frame',
      price: 150,
      cssClass: 'frame-gold',
      swatchBg: 'radial-gradient(circle, rgba(251,191,36,0.35), transparent 70%)',
      ru: ['Золотое сияние', 'Тёплая золотая рамка для лидеров продуктивности'],
      kk: ['Алтын шұғыла', 'Өнімділік көшбасшыларына арналған алтын жиек'],
    },
    {
      id: 'frame-emerald',
      cat: 'frame',
      price: 120,
      cssClass: 'frame-emerald',
      swatchBg: 'radial-gradient(circle, rgba(52,211,153,0.35), transparent 70%)',
      ru: ['Изумрудный импульс', 'Свежий мятный контур спокойного фокуса'],
      kk: ['Зүбәржат серпін', 'Тыныш фокусқа арналған жасыл жиек'],
    },
    {
      id: 'frame-cyber',
      cat: 'frame',
      price: 0,
      exclusive: 'streak7',
      cssClass: 'frame-cyber',
      swatchBg: 'linear-gradient(120deg, rgba(139,92,246,0.3), rgba(236,72,153,0.3), rgba(6,182,212,0.3))',
      ru: ['Кибер-градиент', 'Живой перелив градиента · Эксклюзив за серию 7 дней'],
      kk: ['Кибер-градиент', 'Тірі градиент құбылуы · 7 күн серия үшін эксклюзив'],
    },

    // 2. Titles under Name
    {
      id: 'title-flow',
      cat: 'title',
      price: 40,
      ru: ['В потоке', 'Титул в сайдбаре и профиле'],
      kk: ['Ағында', 'Сайдбар мен профильдегі мәртебе'],
    },
    {
      id: 'title-owl',
      cat: 'title',
      price: 60,
      ru: ['Ночная сова', 'Для тех, кто продуктивен вечером'],
      kk: ['Түнгі үкі', 'Кешкі уақытта өнімді жандарға'],
    },
    {
      id: 'title-arch',
      cat: 'title',
      price: 100,
      ru: ['Архитектор дня', 'Мастер системного планирования'],
      kk: ['Күн сәулетшісі', 'Жүйелі жоспарлау шебері'],
    },
    {
      id: 'title-master',
      cat: 'title',
      price: 0,
      exclusive: 'focus5',
      ru: ['Мастер фокуса', 'Эксклюзив: открывается за 5 фокус-сессий'],
      kk: ['Фокус шебері', 'Эксклюзив: 5 фокус-сессия үшін ашылады'],
    },

    // 3. Profile Cover Banners
    {
      id: 'banner-nebula',
      cat: 'banner',
      price: 80,
      cssClass: 'banner-nebula',
      ru: ['Туманность Индиго', 'Мягкое глубокое свечение для шапки профиля'],
      kk: ['Индиго тұмандығы', 'Профиль мұқабасына арналған жұмсақ шұғыла'],
    },
    {
      id: 'banner-grid',
      cat: 'banner',
      price: 100,
      cssClass: 'banner-grid',
      ru: ['Кибер-сетка', 'Минималистичная архитектурная сетка'],
      kk: ['Кибер-тор', 'Минималистік геометриялық тор'],
    },
    {
      id: 'banner-sunset',
      cat: 'banner',
      price: 110,
      cssClass: 'banner-sunset',
      ru: ['Обсидиановый закат', 'Тёплый янтарно-графитовый градиент'],
      kk: ['Обсидиан іңір', 'Жылы кәріптас-графит градиенті'],
    },
    {
      id: 'banner-aurora',
      cat: 'banner',
      price: 120,
      cssClass: 'banner-aurora',
      ru: ['Северное сияние', 'Изумрудно-океанический перелив'],
      kk: ['Солтүстік шұғыла', 'Зүбәржат-көгілдір градиент'],
    },

    // 4. Color Palettes (Dark Themes)
    {
      id: 'default-violet',
      cat: 'theme',
      price: 0,
      freeDefault: true,
      previewColors: ['#09090B', '#121216', '#7C3AED'],
      ru: ['Базовый графит', 'Спокойный графит #09090B и деликатный фиолетовый'],
      kk: ['Базалық графит', 'Тыныш графит #09090B және күлгін екпін'],
    },
    {
      id: 'minimal-mono',
      cat: 'theme',
      price: 100,
      previewColors: ['#09090B', '#121214', '#F4F4F5'],
      ru: ['Минимализм', 'Строгий монохром: белые акценты #F4F4F5 с чёрным текстом'],
      kk: ['Минимализм', 'Қатаң монохром: ақ батырмалар мен қара мәтін'],
    },
    {
      id: 'warm-obsidian',
      cat: 'theme',
      price: 120,
      previewColors: ['#111110', '#1A1917', '#F59E0B'],
      ru: ['Тёплый обсидиан', 'Уютный тёмный камень с янтарным акцентом #F59E0B'],
      kk: ['Жылы обсидиан', 'Кәріптас #F59E0B екпіні бар жылы қараңғы тема'],
    },
    {
      id: 'deep-emerald',
      cat: 'theme',
      price: 120,
      previewColors: ['#0B1114', '#121B20', '#10B981'],
      ru: ['Изумруд', 'Глубокий хвойно-морской тон с мятным #10B981'],
      kk: ['Зүбәржат', 'Жалбыз #10B981 екпіні бар терең жасыл тема'],
    },

    // 5. Micro-effects
    {
      id: 'fx-confetti',
      cat: 'effect',
      price: 80,
      ru: ['Конфетти при закрытии задачи', 'Лёгкий салют частиц при клике на чекбокс'],
      kk: ['Тапсырма жабылғанда конфетти', 'Чекбоксты басқанда жеңіл мерекелік анимация'],
    },
  ];

  function defaultCustomRewards(lang) {
    const isRu = lang === 'ru';
    return [
      { id: 'rw1', icon: '🎬', title: isRu ? 'Серия сериала / аниме' : 'Сериал / аниме бөлімі', price: 80 },
      { id: 'rw2', icon: '🎮', title: isRu ? 'Час игры без чувства вины' : 'Еш алаңсыз 1 сағат ойын', price: 150 },
      { id: 'rw3', icon: '☕', title: isRu ? 'Вкусный перекус / кофе' : 'Дәмді кофе немесе тіскебасар', price: 250 },
    ];
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function ensureGameFields(u, lang) {
    if (!u) return u;
    if (typeof u.coins !== 'number') u.coins = 120;
    if (!Array.isArray(u.ownedItems)) u.ownedItems = ['default-violet'];
    if (!u.ownedItems.includes('default-violet')) u.ownedItems.push('default-violet');
    if (!u.equipped) {
      u.equipped = { frame: null, title: null, banner: null, theme: 'default-violet', confetti: false };
    }
    if (!u.equipped.theme) u.equipped.theme = 'default-violet';
    if (!Array.isArray(u.customRewards)) u.customRewards = defaultCustomRewards(lang);
    if (!Array.isArray(u.rewardHistory)) u.rewardHistory = [];
    if (!Array.isArray(u.unlockedAchievements)) u.unlockedAchievements = [];
    if (typeof u.totalFocusSessions !== 'number') u.totalFocusSessions = u.studySessionsWeek || 4;
    if (!u.dailyFocusByDate) u.dailyFocusByDate = {};
    if (typeof u.shopPurchasesCount !== 'number') u.shopPurchasesCount = 0;
    if (!u.shopTab) u.shopTab = 'cosmetics';
    return u;
  }

  function isItemUnlocked(u, item) {
    if (item.freeDefault) return true;
    if (item.exclusive === 'streak7') {
      const maxS = (u.habits || []).reduce((m, h) => Math.max(m, h.streak || 0), 0);
      return maxS >= 7;
    }
    if (item.exclusive === 'focus5') {
      return (u.totalFocusSessions || 0) >= 5;
    }
    return (u.ownedItems || []).includes(item.id);
  }

  function getTitleText(titleId, lang) {
    if (!titleId) return '';
    const item = SHOP_ITEMS.find((x) => x.id === titleId && x.cat === 'title');
    if (!item) return '';
    return (lang === 'ru' ? item.ru[0] : item.kk[0]);
  }

  function getFrameClass(frameId) {
    if (!frameId) return '';
    const item = SHOP_ITEMS.find((x) => x.id === frameId && x.cat === 'frame');
    return item?.cssClass || '';
  }

  function getBannerClass(bannerId) {
    if (!bannerId) return '';
    const item = SHOP_ITEMS.find((x) => x.id === bannerId && x.cat === 'banner');
    return item?.cssClass || '';
  }

  function getAchievementsStatus(u, lang) {
    const isRu = lang === 'ru';
    const tk = todayKey();
    const doneTotal = (u.tasks || []).filter((t) => t.done).length;
    const todayFocus = (u.dailyFocusByDate && u.dailyFocusByDate[tk]) || 0;
    const maxStreak = (u.habits || []).reduce((m, h) => Math.max(m, h.streak || 0), 0);

    const todayDoneCats = new Set();
    (u.tasks || []).forEach((t) => {
      if (t.done && (!t._grantedReward || t._grantedReward.dateKey === tk)) {
        todayDoneCats.add(t.category);
      }
    });

    const defs = [
      {
        id: 'first_step',
        icon: '🚀',
        title: isRu ? 'Первый шаг' : 'Алғашқы қадам',
        desc: isRu ? 'Выполнить первую задачу' : 'Алғашқы тапсырманы орындау',
        cur: Math.min(1, doneTotal),
        max: 1,
      },
      {
        id: 'early_bird',
        icon: '🌅',
        title: isRu ? 'Ранняя пташка' : 'Ерте тұрған құс',
        desc: isRu ? 'Закрыть любую задачу до 09:00' : 'Кез келген тапсырманы 09:00-ге дейін жабу',
        cur: u.earlyBirdDone ? 1 : 0,
        max: 1,
      },
      {
        id: 'in_flow',
        icon: '🎧',
        title: isRu ? 'В потоке' : 'Ағында',
        desc: isRu ? '3 сессии Фокус-таймера за день' : 'Бір күнде 3 Фокус-сессия аяқтау',
        cur: Math.min(3, todayFocus),
        max: 3,
      },
      {
        id: 'iron_week',
        icon: '🔥',
        title: isRu ? 'Железная неделя' : 'Темір апта',
        desc: isRu ? 'Серия 7 дней подряд в привычке' : 'Әдетте 7 күн үзіліссіз серия',
        cur: Math.min(7, maxStreak),
        max: 7,
      },
      {
        id: 'balance_master',
        icon: '⚖️',
        title: isRu ? 'Мастер баланса' : 'Теңгерім шебері',
        desc: isRu ? 'Задачи из 3 сфер за один день' : 'Бір күнде 3 саладан тапсырма орындау',
        cur: Math.min(3, todayDoneCats.size),
        max: 3,
      },
      {
        id: 'collector',
        icon: '🛍️',
        title: isRu ? 'Коллекционер' : 'Коллекционер',
        desc: isRu ? 'Купить первый предмет в Магазине' : 'Дүкеннен алғашқы затты сатып алу',
        cur: Math.min(1, u.shopPurchasesCount || 0),
        max: 1,
      },
    ];

    return defs.map((d) => ({
      ...d,
      unlocked: (u.unlockedAchievements || []).includes(d.id) || d.cur >= d.max,
    }));
  }

  function evaluateNewAchievements(u, lang, notifyFn) {
    const statuses = getAchievementsStatus(u, lang);
    let gainedXp = 0;
    statuses.forEach((st) => {
      if (st.cur >= st.max && !u.unlockedAchievements.includes(st.id)) {
        u.unlockedAchievements.push(st.id);
        u.xp = (u.xp || 0) + 50;
        gainedXp += 50;
        if (notifyFn) {
          notifyFn(lang === 'ru'
            ? `🏆 Достижение «${st.title}» открыто! +50 XP`
            : `🏆 «${st.title}» жетістігі ашылды! +50 XP`);
        }
      }
    });
    return gainedXp;
  }

  function spawnConfetti(originEl) {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    if (originEl && originEl.getBoundingClientRect) {
      const r = originEl.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }
    const colors = ['#A855F7', '#FBBF24', '#34D399', '#38BDF8', '#F472B6', '#F4F4F5'];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-particle';
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 52;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 14}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 750);
    }
  }

  return {
    SHOP_ITEMS,
    todayKey,
    ensureGameFields,
    isItemUnlocked,
    getTitleText,
    getFrameClass,
    getBannerClass,
    getAchievementsStatus,
    evaluateNewAchievements,
    spawnConfetti,
  };
})();
