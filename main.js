(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const nav = $('nav');
  const lang = $('#lang');
  const langLabel = $('#lang span');
  const choices = $('#choices');
  const choiceButtons = $$('#choices button');
  const motionButton = $('#motion');
  const focusButton = $('#focus');
  const focusPath = $('#focus path');
  const logoImage = $('.logo img');
  const descriptionMeta = $('meta[name="description"]');
  const tagElement = $('.tag');
  const joinHeading = $('#works dt:not([data-i])');
  const joinMail = $('#works a[href^="mailto:"]');
  const sections = $$('main section[id]');
  const navLinks = $$('nav a');
  const validHashes = new Set(sections.map(section => `#${section.id}`));

  const [mailBase = '', mailQuery = ''] = (joinMail?.getAttribute('href') ?? '').split('?');
  const initialMail = new URLSearchParams(mailQuery);

  const copy = {
    'zh-Hans': {
      title: document.title,
      description: descriptionMeta?.content ?? '星织结社是一个独立同人创作社团。',
      logo: logoImage?.alt ?? '星织结社 Hoshiori Covenant',
      nav: nav?.getAttribute('aria-label') ?? '导航',
      language: lang?.getAttribute('aria-label') ?? '切换语言',
      motion: motionButton?.getAttribute('aria-label') ?? '飘落特效',
      focus: focusButton?.getAttribute('aria-label') ?? '欣赏插画',
      exit: '返回主页界面',
      join: joinHeading?.textContent ?? '我们欢迎任何有想法、有能力的伙伴加入',
      mailSubject: initialMail.get('subject') ?? '申请加入',
      mailBody: initialMail.get('body') ?? '你好，我想申请加入星织结社。',
      ...Object.fromEntries($$('[data-i]').map(el => [el.dataset.i, el.textContent]))
    },
    'zh-Hant': {
      title: '星織結社 | Hoshiori Covenant',
      description: '星織結社是一個獨立同人創作社團。',
      logo: '星織結社 Hoshiori Covenant',
      nav: '導覽',
      language: '切換語言',
      motion: '飄落特效',
      focus: '欣賞插畫',
      exit: '返回主頁介面',
      home: '首頁',
      about: '關於我們',
      works: '加入我們',
      line1: '紡星為線，',
      line2: '織夢成境。',
      tag: 'Spinning stars, weaving worlds.',
      intro: '星織結社 | Hoshiori Covenant 是一家線上同人社團。',
      name: '我們致力於讓你的奇妙想法成為繽紛多彩的現實。',
      join: '我們歡迎任何有想法、有能力的夥伴加入',
      mailSubject: '申請加入',
      mailBody: '你好，我想申請加入星織結社。',
      open: '佔位文本',
      dev: '佔位文本',
      art: '佔位文本',
      story: '佔位文本'
    },
    en: {
      title: 'Hoshiori Covenant',
      description: 'Hoshiori Covenant is an independent doujin creative circle.',
      logo: 'Hoshiori Covenant',
      nav: 'Navigation',
      language: 'Choose language',
      motion: 'Drifting petals',
      focus: 'View illustration',
      exit: 'Show interface',
      home: 'Home',
      about: 'About us',
      works: 'Join us',
      line1: 'Spinning stars,',
      line2: 'weaving worlds.',
      tag: '纺星为线，织梦成境。',
      intro: 'Hoshiori Covenant is an online doujin creative circle.',
      name: 'We are dedicated to turning your wonderful ideas into a vibrant reality.',
      join: 'We welcome anyone with ideas and skills to join us',
      mailSubject: 'Application to Join',
      mailBody: 'Hello, I would like to apply to join Hoshiori Covenant.',
      open: 'Placeholder text',
      dev: 'Placeholder text',
      art: 'Placeholder text',
      story: 'Placeholder text'
    }
  };

  let labels = copy['zh-Hans'];

  function updateFocus() {
    const viewing = document.body.classList.contains('viewing');
    focusButton.setAttribute('aria-pressed', String(viewing));
    focusButton.title = viewing ? labels.exit : labels.focus;
    focusButton.setAttribute('aria-label', focusButton.title);
    focusPath.setAttribute('d', viewing
      ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5'
      : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
  }

  function changeLanguage(code) {
    labels = copy[code];
    document.documentElement.lang = code;
    document.title = labels.title;
    if (descriptionMeta) descriptionMeta.content = labels.description;
    if (logoImage) logoImage.alt = labels.logo;

    $$('[data-i]').forEach(el => {
      const value = labels[el.dataset.i];
      if (value !== undefined) el.textContent = value;
    });

    if (tagElement) tagElement.lang = code === 'en' ? 'zh-Hans' : 'en';
    if (joinHeading) joinHeading.textContent = labels.join;
    if (joinMail && mailBase) {
      joinMail.href = `${mailBase}?subject=${encodeURIComponent(labels.mailSubject)}&body=${encodeURIComponent(labels.mailBody)}`;
    }

    motionButton.title = labels.motion;
    motionButton.setAttribute('aria-label', labels.motion);
    nav.setAttribute('aria-label', labels.nav);
    lang.setAttribute('aria-label', labels.language);

    choiceButtons.forEach(button => {
      const active = code === button.lang;
      button.setAttribute('aria-pressed', String(active));
      if (active) langLabel.textContent = button.textContent;
    });

    updateFocus();
  }

  function menu(open) {
    choices.hidden = !open;
    lang.setAttribute('aria-expanded', String(open));
  }

  lang.onclick = () => menu(choices.hidden);

  choiceButtons.forEach(button => {
    button.onclick = () => {
      changeLanguage(button.lang);
      try { localStorage.setItem('hoshiori-language', button.lang); } catch {}
      menu(false);
      lang.focus();
    };
  });

  function dismissMenu(event) {
    if (!event.target.closest('.languages')) menu(false);
  }

  document.addEventListener('click', dismissMenu);
  document.addEventListener('focusin', dismissMenu);

  focusButton.onclick = () => {
    document.body.classList.toggle('viewing');
    updateFocus();
  };

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!choices.hidden) {
      menu(false);
      lang.focus();
    }
    document.body.classList.remove('viewing');
    updateFocus();
  });

  function navigate() {
    document.body.classList.remove('viewing');
    updateFocus();
    const hash = validHashes.has(location.hash) ? location.hash : '#home';
    sections.forEach(section => {
      section.hidden = `#${section.id}` !== hash;
    });
    navLinks.forEach(link => {
      if (link.hash === hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  addEventListener('hashchange', navigate);

  let initial;
  try { initial = localStorage.getItem('hoshiori-language'); } catch {}
  changeLanguage(Object.hasOwn(copy, initial) ? initial : 'zh-Hans');
  navigate();
})();
