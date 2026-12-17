const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const copy = {
  'zh-Hans': {
    nav: '导航', language: '切换语言', motion: '飘落特效', focus: '欣赏背景', exit: '返回主页界面',
    ...Object.fromEntries($$('[data-i]').map(el => [el.dataset.i, el.textContent]))
  },
  'zh-Hant': {
    nav: '導覽', language: '切換語言', motion: '飄落特效', focus: '欣賞背景', exit: '返回主頁介面',
    home: '首頁', about: '關於我們', works: '創作方向',
    line1: '紡星為線，', line2: '織夢成境。', tag: 'Spinning stars, weaving worlds.',
    intro: '星織結社是一個因共同熱愛而相聚的獨立同人創作社團。我們在 Minecraft 裡搭建城市，寫下讓世界運轉的程式碼，也用鏡頭與故事記錄旅途。',
    name: '「星織」取意於把每個人的靈感紡成絲線，一起織出想像中的世界。「結社」是我們因熱愛而締結的約定。',
    build: '建築與地圖、材質包、光影著色器', open: '開源開發', dev: '模組、資料包與創作工具',
    art: '同人與原創', story: '遊戲二創、影像與視覺設計、角色與世界觀'
  },
  en: {
    nav: 'Navigation', language: 'Choose language', motion: 'Drifting petals', focus: 'View scenery', exit: 'Show interface',
    home: 'Home', about: 'About us', works: 'What we create',
    line1: 'Spinning stars,', line2: 'weaving worlds.', tag: '纺星为线，织梦成境。',
    intro: 'Hoshiori Covenant is an independent creative circle. We build cities in Minecraft, write the code that brings them to life, and tell stories about the worlds we explore.',
    name: 'Hoshiori means weaving stars. Each star is an idea we spin into a thread. Our covenant is a promise to weave those threads into worlds together.',
    build: 'Builds, maps, resource packs and shaders', open: 'Open source', dev: 'Mods, data packs and tools for creators',
    art: 'Fanworks and original art', story: 'Game fanworks, video, visual design, characters and worldbuilding'
  }
};

const lang = $('#lang');
const choices = $('#choices');
const focusButton = $('#focus');
let labels;
function updateFocus() {
  const viewing = document.body.classList.contains('viewing');
  focusButton.setAttribute('aria-pressed', String(viewing));
  focusButton.title = viewing ? labels.exit : labels.focus;
  focusButton.setAttribute('aria-label', focusButton.title);
  $('#focus path').setAttribute('d', viewing
    ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5'
    : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
}
function changeLanguage(code) {
  labels = copy[code];
  document.documentElement.lang = code;
  $$('[data-i]').forEach(el => el.textContent = labels[el.dataset.i]);
  $('.tag').lang = code === 'en' ? 'zh-Hans' : 'en';
  $('#motion').title = labels.motion;
  $('#motion').setAttribute('aria-label', labels.motion);
  $('nav').setAttribute('aria-label', labels.nav);
  lang.setAttribute('aria-label', labels.language);
  $$('#choices button').forEach(button => {
    button.setAttribute('aria-pressed', String(code === button.lang));
    if (code === button.lang) $('#lang span').textContent = button.textContent;
  });
  updateFocus();
}
function menu(open) {
  choices.hidden = !open;
  lang.setAttribute('aria-expanded', String(open));
}
lang.onclick = () => menu(choices.hidden);
$$('#choices button').forEach(button => {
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
  if (!choices.hidden) { menu(false); lang.focus(); }
  document.body.classList.remove('viewing');
  updateFocus();
});
function navigate() {
  document.body.classList.remove('viewing');
  updateFocus();
  const hash = ['#about', '#works'].includes(location.hash) ? location.hash : '#home';
  $$('section').forEach(section => section.hidden = '#' + section.id !== hash);
  $$('nav a').forEach(link => {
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
