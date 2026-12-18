const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const script = fs.readFileSync(
  path.join(__dirname, "..", "dtf.user.js"),
  "utf8",
);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dtf-chromium-"));
const html = path.join(dir, "test.html");
const fixture = `<!doctype html><meta charset="utf-8"><body><div class="layout"></div><a href="/settings/pro">Подписка Pro</a><div class="content" id="hashtag-keep">#games</div><div class="content" id="keyword-spoiler">SPOILER: reveal</div><div class="content" id="keyword-game">GTA VI trailer</div><div class="content" id="keyword-ai">AI news</div><div class="content" id="keyword-aibol">aibol</div><div class="content" id="hashtag-other">#other</div><div class="content" id="hashtag-exclude">#games #ads</div><div class="content" id="hashtag-untagged">untagged</div><div class="content" id="hashtag-linked-news">Новость из игры <a href="https://dtf.ru/tag/новости">Новости</a></div><div class="content" id="hashtag-api-news">Карточка из ленты <a href="https://dtf.ru/games/5346137-esoteric-ebb">Пост</a></div><aside class="random-nav"><section class="random-group" id="games-section"><button aria-controls="games-links"><span>Игры</span></button><div id="games-links"><a href="/quiz">Викторина</a><a href="/terminal">Терминал</a></div></section><section class="random-group" id="footer-section"><button aria-controls="footer-links"><span>DTF</span></button><div id="footer-links"><a href="/about">О проекте</a><a href="/rules">Правила</a><a href="/ads">Реклама</a><a href="/design">Оформление</a></div></section><section class="random-group"><button class="random-heading" aria-controls="topic-links"><span>Темы</span></button><div class="random-links" id="topic-links"><a class="random-link" href="https://dtf.ru/games"><span>Игры</span></a><a class="random-link" href="https://dtf.ru/cinema"><span>Кино</span></a><a class="random-link" href="https://dtf.ru/iron"><span>Железо</span></a><a class="random-link" href="https://dtf.ru/capycomic"><span>CapyComic</span></a><a class="random-link" href="https://edu.vc.ru" target="_blank"><div><span>Обучение <svg></svg></span></div></a></div></section><section class="random-group"><button class="random-heading" data-section="services"><span>Сервисы</span></button><div class="random-links"><a class="random-link" href="/service">Сервис</a></div></section><section class="random-group" id="services-current"><button aria-controls="services-links"><span>Сервисы</span></button><div id="services-links"><a href="https://edu.vc.ru">Обучение</a><a href="/store">Маркет</a></div></section></aside><script>
document.body.insertAdjacentHTML('beforeend', \`
  <style>
    :root { --layout-feed-gap-y: 1px; }
    .content-list { display: grid; gap: var(--layout-feed-gap-y); }
    .content-list__item { height: 30px; }
    .content-list__trigger:not(:first-child) { margin-top: calc(-1 * var(--layout-feed-gap-y)); }
  </style>
  <main class="feed-page"><div id="feed-gap-list" class="content-list">
    <div class="content content-list__item"></div><div class="content content-list__item"></div>
    <div class="content-list__trigger"><div class="content-list__loader" style="display:none"></div></div>
  </div></main>
  <div id="outside-feed" class="content-list"><div class="content-list__item"></div><div class="content-list__item"></div></div>
\`);
const values = new Map([['smallFixes', false], ['hashtagModes', {games:'include', ads:'exclude', новости:'exclude'}], ['feedKeywords', ' spoiler \\nSPOILER \\n'], ['hiddenTopics', [{path:'/stored-topic',name:'Saved topic'}]], ['subscribedTopics', [{href:'/games',name:'Игры'}, {href:'/hardware',name:'Железо'}, {href:'/journey',name:'Путешествия'}]]]);
window.GM_getValue = (key, fallback) => values.has(key) ? values.get(key) : fallback;
window.GM_setValue = (key, value) => values.set(key, value);
window.GM_addValueChangeListener = () => 1;
window.GM_removeValueChangeListener = () => {};
window.GM_registerMenuCommand = (label, callback) => { window.menuCommand = callback; };
String.prototype.toLocaleLowerCase = function() { const value = String(this); return value === 'AI' ? 'aı' : value.toLowerCase(); };
window.hashtagRequests = [];
const topicRequests = [];
window.GM_xmlhttpRequest = options => {
  const request = { ...options, aborted: false };
  (new URL(options.url).pathname.endsWith('/search/subsites') ? topicRequests : window.hashtagRequests).push(request);
  return { abort: () => { request.aborted = true; } };
};
window.sockets = [];
window.WebSocket = class { constructor() { this.sent = []; window.sockets.push(this); } send(value) { this.sent.push(value); } close() { this.closed = true; } };
window.unsafeWindow = window;
window.fetch = async () => new Response(JSON.stringify({result:{items:[{type:'entry',data:{id:5346137,blocks:[{type:'text',data:{text:'<a href="https://dtf.ru/tag/новости">Новости</a>'}}]}}]}}), {headers:{'Content-Type':'application/json'}});
</script><script>${script}</script><script>
setTimeout(async () => {
  const fail = message => { document.body.dataset.result = 'FAIL: ' + message; };
  const nativeSetTimeout = window.setTimeout.bind(window);
  const nativeClearTimeout = window.clearTimeout.bind(window);
  const reconnects = [];
  window.setTimeout = (callback, delay, ...args) => {
    if (delay === 3000) { const timer = { callback, cleared: false }; reconnects.push(timer); return timer; }
    return nativeSetTimeout(callback, delay, ...args);
  };
  window.clearTimeout = timer => {
    if (timer && typeof timer === 'object') timer.cleared = true;
    else nativeClearTimeout(timer);
  };
  if (document.querySelector('.dtf-vm-topic-search')) return fail('enabled by default');
  window.menuCommand();
  const gapList = document.querySelector('#feed-gap-list');
  const outsideFeed = document.querySelector('#outside-feed');
  const measureGap = (before, after) => after.getBoundingClientRect().top - before.getBoundingClientRect().bottom;
  const gapSelect = () => document.querySelector('[name=feedPostGap]');
  if (gapSelect()?.value !== '' || measureGap(...gapList.children) !== 1) return fail('native feed gap by default');
  for (const [value, pixels] of [['8', 8], ['24', 24], ['', 1]]) {
    gapSelect().value = value;
    gapSelect().dispatchEvent(new Event('change', {bubbles:true}));
    if (measureGap(...gapList.children) !== pixels || values.get('feedPostGap') !== value) return fail('apply and save feed gap: ' + pixels);
    if (measureGap(...outsideFeed.children) !== 1) return fail('changed spacing outside feed');
    const triggerOffset = measureGap(gapList.lastElementChild.previousElementSibling, gapList.lastElementChild);
    const loaderDisplay = getComputedStyle(gapList.querySelector('.content-list__loader')).display;
    if (triggerOffset !== 0 || loaderDisplay !== 'none') return fail('loader offset/display: ' + triggerOffset + '/' + loaderDisplay);
    if (value !== '24') continue;
    gapList.lastElementChild.before(gapList.firstElementChild.cloneNode());
    if (measureGap(gapList.children[1], gapList.children[2]) !== 24) return fail('feed gap on new card');
    document.querySelector('.dtf-vm-close').click();
    window.menuCommand();
    if (gapSelect()?.value !== '24') return fail('saved feed gap when reopening settings');
  }
  const hashtagSection = [...document.querySelectorAll('.dtf-vm-section')].find(section => section.querySelector('h3')?.textContent.trim() === 'Хэштеги');
  if (!hashtagSection?.querySelector('.dtf-vm-manage-hashtags') || document.querySelectorAll('.dtf-vm-manage-hashtags').length !== 1) return fail('dedicated hashtag settings category');
  const manageKeywordsButton = hashtagSection.querySelector('.dtf-vm-manage-keywords');
  if (!manageKeywordsButton || document.querySelector('#keyword-spoiler').classList.contains('dtf-vm-keyword-hidden') === false) return fail('load and apply saved keyword filter');
  manageKeywordsButton.click();
  const keywordManager = document.querySelector('.dtf-vm-keyword-manager-overlay');
  const keywordInput = keywordManager?.querySelector('.dtf-vm-keyword-input');
  const keywordForm = keywordManager?.querySelector('.dtf-vm-keyword-form');
  const keywordRows = () => [...keywordManager.querySelectorAll('.dtf-vm-keyword-manager-list li')];
  if (!keywordManager || keywordRows().length !== 1 || keywordRows()[0].textContent.includes('spoiler') === false) return fail('render normalized keyword list');
  keywordInput.value = '  GTA VI  ';
  keywordForm.dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}));
  if (keywordRows().length !== 2 || values.get('feedKeywords') !== 'spoiler\\ngta vi' || !document.querySelector('#keyword-game').classList.contains('dtf-vm-keyword-hidden')) return fail('add and apply keyword');
  keywordInput.value = 'SPOILER';
  keywordForm.dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}));
  if (keywordRows().length !== 2) return fail('prevent duplicate keywords ignoring case');
  keywordInput.value = 'AI';
  keywordForm.dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}));
  if (!document.querySelector('#keyword-ai').classList.contains('dtf-vm-keyword-hidden') || document.querySelector('#keyword-aibol').classList.contains('dtf-vm-keyword-hidden')) return fail('match whole keyword without matching embedded text');
  keywordRows()[0].querySelector('button').click();
  if (values.get('feedKeywords') !== 'gta vi\\nai' || document.querySelector('#keyword-spoiler').classList.contains('dtf-vm-keyword-hidden')) return fail('remove keyword and restore matching card');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  if (document.querySelector('.dtf-vm-keyword-manager-overlay') || document.activeElement !== manageKeywordsButton) return fail('close keyword manager and restore focus');
  if (document.querySelector('#hashtag-keep').classList.contains('dtf-vm-hashtag-hidden') || !document.querySelector('#hashtag-other').classList.contains('dtf-vm-hashtag-hidden') || !document.querySelector('#hashtag-exclude').classList.contains('dtf-vm-hashtag-hidden') || document.querySelector('#hashtag-untagged').classList.contains('dtf-vm-hashtag-hidden') || !document.querySelector('#hashtag-linked-news').classList.contains('dtf-vm-hashtag-hidden')) return fail('per-tag filtering, linked hashtag, or untagged card behavior');
  if (document.querySelector('#hashtag-api-news').classList.contains('dtf-vm-hashtag-hidden')) return fail('API fixture should wait for feed metadata');
  await fetch('https://api.dtf.ru/v2.10/feed');
  await new Promise(resolve => setTimeout(resolve, 50));
  if (!document.querySelector('#hashtag-api-news').classList.contains('dtf-vm-hashtag-hidden')) return fail('hashtag present only in API blocks was not filtered');
  const manageHashtagsButton = document.querySelector('.dtf-vm-manage-hashtags');
  if (!manageHashtagsButton) return fail('missing hashtag manager setting');
  manageHashtagsButton.click();
  let hashtagManager = document.querySelector('.dtf-vm-hashtag-manager-overlay');
  let hashtagSearch = hashtagManager.querySelector('input[type=search]');
  hashtagSearch.value = 'OTHER'; hashtagSearch.dispatchEvent(new Event('input', {bubbles:true}));
  await new Promise(resolve => setTimeout(resolve, 300));
  const hashtagRequest = window.hashtagRequests.at(-1);
  if (!hashtagRequest?.url.includes('/v2.6/search-hashtag?q=other')) return fail('search DTF hashtag API after typing');
  hashtagRequest.onload({status: 200, responseText: JSON.stringify({result:{items:[{text:'other',content_count:15}]}})});
  const otherMode = hashtagManager.querySelector('select[aria-label="Режим фильтра для #other"]');
  if (!otherMode || hashtagManager.querySelectorAll('.dtf-vm-hashtag-manager-list label').length !== 1 || !hashtagManager.textContent.includes('Найдено: 1')) return fail('render hashtag API results');
  otherMode.value = 'include'; otherMode.onchange();
  if (document.querySelector('#hashtag-other').classList.contains('dtf-vm-hashtag-hidden') || values.get('hashtagModes').other !== 'include') return fail('save include mode from manager');
  hashtagSearch.value = ''; hashtagSearch.dispatchEvent(new Event('input', {bubbles:true}));
  if (!hashtagManager.textContent.includes('#other')) return fail('show saved hashtag mode when search is empty');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  if (document.querySelector('.dtf-vm-hashtag-manager-overlay')) return fail('close hashtag manager with Escape');
  const manageTopicsButton = document.querySelector('.dtf-vm-manage-hidden-topics');
  if (!manageTopicsButton) return fail('missing topic manager setting');
  manageTopicsButton.click();
  const topicPage = (items, lastId, lastSortingValue) => ({
    status: 200,
    responseText: JSON.stringify({result:{items:items.map(([id, path, name]) => ({data:{id, url:'https://dtf.ru/' + path, name}})), lastId, lastSortingValue}}),
  });
  if (topicRequests.length !== 1) return fail('request first topics page');
  topicRequests[0].onload(topicPage([[1, 'games', 'Игры'], [2, 'cinema', 'Кино']], 2, '0'));
  if (topicRequests.length !== 2 || new URL(topicRequests[1].url).search !== '?q=&type=2&lastId=2&lastSortingValue=0') return fail('use topics cursor');
  topicRequests[1].onload(topicPage([[3, 'iron', 'Железо']], null, null));
  if (topicRequests.length !== 2) return fail('request after terminal topics page');
  if (values.get('topicCatalogCache')?.map(topic => topic.name).join(',') !== 'Игры,Кино,Железо') return fail('cache all topics including terminal page');
  let manager = document.querySelector('.dtf-vm-topic-manager-overlay');
  let managerSearch = manager.querySelector('.dtf-vm-topic-manager-search');
  if (!managerSearch) return fail('missing topic search in manager');
  managerSearch.value = 'SAVED'; managerSearch.dispatchEvent(new Event('input', {bubbles:true}));
  if (manager.querySelectorAll('.dtf-vm-topic-manager-list label').length !== 1 || !manager.textContent.includes('Saved topic')) return fail('case-insensitive topic manager search');
  managerSearch.value = ''; managerSearch.dispatchEvent(new Event('input', {bubbles:true}));
  const initialManagerNames = [...manager.querySelectorAll('.dtf-vm-topic-manager-list label')].map(label => label.textContent.trim());
  if (!initialManagerNames.includes('CapyComic') || !initialManagerNames.includes('Путешествия')) return fail('include sidebar and subscription topics missing from catalog');
  if (initialManagerNames.filter(name => name === 'Железо').length !== 1) return fail('merge topic URL aliases');
  let storedTopic = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Saved topic')?.querySelector('input');
  if (!storedTopic || storedTopic.checked) return fail('load saved hidden topics on startup');
  storedTopic.checked = true; storedTopic.onchange();
  if (values.get('hiddenTopics')?.length) return fail('restore saved hidden topic');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  if (document.querySelector('.dtf-vm-topic-manager-overlay')) return fail('close topic manager with Escape');
  const toggle = document.querySelector('.dtf-vm-dialog [name=topicSearchEnabled]');
  if (!toggle || toggle.checked) return fail('missing disabled-by-default setting');
  const hidePro = document.querySelector('.dtf-vm-dialog [name=hideProSettings]');
  const proSettingsLink = document.querySelector('a[href="/settings/pro"]');
  if (!hidePro || !proSettingsLink || hidePro.checked || getComputedStyle(proSettingsLink).display === 'none') return fail('Pro settings link should be visible by default');
  hidePro.checked = true; hidePro.onchange({target: hidePro});
  if (getComputedStyle(proSettingsLink).display !== 'none') return fail('hide Pro settings link');
  hidePro.checked = false; hidePro.onchange({target: hidePro});
  if (getComputedStyle(proSettingsLink).display === 'none') return fail('restore Pro settings link');
  const hideAds = document.querySelector('.dtf-vm-dialog [name=hidePlusAds]');
  const educationLink = document.querySelector('a[href="https://edu.vc.ru"]');
  const services = document.querySelector(':has(> [data-section="services"])');
  const servicesSection = document.querySelector('#services-current');
  if (!hideAds || !educationLink || !services || !servicesSection) return fail('missing ad setting or sidebar items');
  hideAds.checked = true; hideAds.onchange({target: hideAds});
  if (getComputedStyle(educationLink).display !== 'none' || getComputedStyle(services).display !== 'none' || getComputedStyle(servicesSection).display === 'none') return fail('hide ads without hiding the current services group');
  hideAds.checked = false; hideAds.onchange({target: hideAds});
  if (getComputedStyle(educationLink).display === 'none' || getComputedStyle(services).display === 'none' || getComputedStyle(servicesSection).display === 'none') return fail('restore ads and legacy services group');
  const hideServices = document.querySelector('.dtf-vm-dialog [name=hideServices]');
  if (!hideServices) return fail('missing hide-services setting');
  const sidebarSettings = [...hideServices.closest('.dtf-vm-section').querySelectorAll('label')].map(label => label.textContent.trim());
  if (sidebarSettings.indexOf('Скрыть раздел «Сервисы»') < 0 || sidebarSettings.indexOf('Скрыть раздел «Сервисы»') > sidebarSettings.indexOf('Скрыть раздел «Игры»') || sidebarSettings.indexOf('Скрыть раздел «Игры»') > sidebarSettings.indexOf('Скрыть раздел «Темы»')) return fail('services setting must appear before games and topics settings');
  hideServices.checked = true; hideServices.onchange({target: hideServices});
  if (getComputedStyle(servicesSection).display !== 'none') return fail('hide complete services group');
  hideServices.checked = false; hideServices.onchange({target: hideServices});
  if (getComputedStyle(servicesSection).display === 'none') return fail('restore services group');
  const hideGames = document.querySelector('.dtf-vm-dialog [name=hideGames]');
  const hideFooter = document.querySelector('.dtf-vm-dialog [name=hideFooter]');
  const gamesSection = document.querySelector('#games-section');
  const footerSection = document.querySelector('#footer-section');
  if (!hideGames || !hideFooter || !gamesSection || !footerSection) return fail('missing games/footer fixture or settings');
  hideGames.checked = true; hideGames.onchange({target: hideGames});
  hideFooter.checked = true; hideFooter.onchange({target: hideFooter});
  if (getComputedStyle(gamesSection).display !== 'none' || getComputedStyle(footerSection).display !== 'none') return fail('hide complete games and footer groups');
  hideGames.checked = false; hideGames.onchange({target: hideGames});
  hideFooter.checked = false; hideFooter.onchange({target: hideFooter});
  if (getComputedStyle(gamesSection).display === 'none' || getComputedStyle(footerSection).display === 'none') return fail('restore games and footer groups');
  const links = [...document.querySelector('button[aria-controls="topic-links"]').parentElement.querySelectorAll('a[href]')];
  toggle.checked = true; toggle.onchange({target: toggle});
  let input = document.querySelector('.dtf-vm-topic-search');
  if (!input) return fail('enable');
  input.value = 'КИНО'; input.dispatchEvent(new Event('input', {bubbles:true}));
  if (!links[0].classList.contains('dtf-vm-topic-search-hidden') || links[1].classList.contains('dtf-vm-topic-search-hidden')) return fail('case-insensitive filtering');
  input.value = ' '; input.dispatchEvent(new Event('input', {bubbles:true}));
  if (links.some(link => link.classList.contains('dtf-vm-topic-search-hidden'))) return fail('clear query');
  toggle.checked = false; toggle.onchange({target: toggle});
  if (document.querySelector('.dtf-vm-topic-search') || links.some(link => link.classList.contains('dtf-vm-topic-search-hidden'))) return fail('disable and clear filter');
  toggle.checked = true; toggle.onchange({target: toggle});
  if (!document.querySelector('.dtf-vm-topic-search')) return fail('re-enable');
  const topic = document.querySelector('a[href="https://dtf.ru/games"]');
  if (document.querySelector('.dtf-vm-topic-hide')) return fail('obsolete per-topic hide control remains');
  manageTopicsButton.click();
  manager = document.querySelector('.dtf-vm-topic-manager-overlay');
  managerSearch = manager.querySelector('.dtf-vm-topic-manager-search');
  managerSearch.value = 'КИНО'; managerSearch.dispatchEvent(new Event('input', {bubbles:true}));
  if (manager.querySelectorAll('.dtf-vm-topic-manager-list label').length !== 1) return fail('filter topic list by query');
  managerSearch.value = ''; managerSearch.dispatchEvent(new Event('input', {bubbles:true}));
  const ironLink = document.querySelector('a[href="https://dtf.ru/iron"]');
  const nativeIronToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Железо')?.querySelector('input');
  nativeIronToggle.checked = false; nativeIronToggle.onchange();
  if (!ironLink.classList.contains('dtf-vm-topic-hidden')) return fail('hide native sidebar topic');
  nativeIronToggle.checked = true; nativeIronToggle.onchange();
  if (ironLink.classList.contains('dtf-vm-topic-hidden')) return fail('restore native sidebar topic');
  let gamesToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Игры')?.querySelector('input');
  if (!gamesToggle?.checked) return fail('topic is not initially visible');
  gamesToggle.checked = false; gamesToggle.onchange();
  if (!topic.classList.contains('dtf-vm-topic-hidden') || values.get('hiddenTopics')?.[0]?.path !== '/games') return fail('hide topic from manager');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  manageTopicsButton.click();
  manager = document.querySelector('.dtf-vm-topic-manager-overlay');
  gamesToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Игры')?.querySelector('input');
  if (gamesToggle?.checked) return fail('hidden topic toggle did not persist');
  gamesToggle.checked = true; gamesToggle.onchange();
  if (topic.classList.contains('dtf-vm-topic-hidden') || values.get('hiddenTopics')?.length) return fail('show topic from manager');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  const smallFixes = document.querySelector('.dtf-vm-dialog [name=smallFixes]');
  smallFixes.checked = true; smallFixes.onchange({target: smallFixes});
  manageTopicsButton.click();
  manager = document.querySelector('.dtf-vm-topic-manager-overlay');
  gamesToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Игры')?.querySelector('input');
  gamesToggle.checked = false; gamesToggle.onchange();
  const ironToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Железо')?.querySelector('input');
  ironToggle.checked = false; ironToggle.onchange();
  if (document.querySelector('.dtf-vm-topic-extras a[href="/games"]') || document.querySelector('.dtf-vm-topic-extras a[href="/iron"]')) return fail('hide topic from full catalog');
  document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  const subscribed = document.querySelector('.dtf-vm-dialog [name=onlySubscribedTopics]');
  subscribed.checked = true; subscribed.onchange({target: subscribed});
  if (document.querySelector('.dtf-vm-topic-extras a[href="/games"]') || document.querySelector('.dtf-vm-topic-extras a[href="/hardware"]')) return fail('hide topic from subscriptions');
  manageTopicsButton.click();
  manager = document.querySelector('.dtf-vm-topic-manager-overlay');
  gamesToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Игры')?.querySelector('input');
  const subscribedIronToggle = [...manager.querySelectorAll('label')].find(label => label.textContent.trim() === 'Железо')?.querySelector('input');
  if (gamesToggle.checked || subscribedIronToggle.checked) return fail('hidden topic toggle missing in subscriptions');
  gamesToggle.checked = true; gamesToggle.onchange();
  subscribedIronToggle.checked = true; subscribedIronToggle.onchange();
  if (!document.querySelector('.dtf-vm-topic-extras a[href="/games"]') || !document.querySelector('.dtf-vm-topic-extras a[href="/hardware"]')) return fail('show topic from subscriptions');
  const right = document.querySelector('.dtf-vm-dialog [name=hideRightSidebar]');
  const live = document.querySelector('.dtf-vm-dialog [name=livePanel]');
  right.checked = true; right.onchange({target: right});
  live.checked = true; live.onchange({target: live});
  const oldSocket = window.sockets[0];
  if (!oldSocket) return fail('live socket not created');
  const oldMessage = oldSocket.onmessage;
  const oldClose = oldSocket.onclose;
  live.checked = false; live.onchange({target: live});
  live.checked = true; live.onchange({target: live});
  const currentSocket = window.sockets[1];
  if (!currentSocket) return fail('live socket not recreated');
  oldMessage({data: '2'});
  oldClose();
  if (currentSocket.sent.length || reconnects.length) return fail('stale socket callback affected current connection');
  currentSocket.onclose();
  currentSocket.onclose();
  if (reconnects.length !== 1) return fail('duplicate close scheduled multiple reconnects');
  live.checked = false; live.onchange({target: live});
  if (!reconnects[0].cleared) return fail('disabling panel did not cancel reconnect');
  reconnects[0].callback();
  if (window.sockets.length !== 2) return fail('cancelled reconnect opened a socket');
  live.checked = true; live.onchange({target: live});
  const reconnectSocket = window.sockets[2];
  reconnectSocket.onclose();
  if (reconnects.length !== 2) return fail('close did not schedule reconnect');
  reconnects[1].callback();
  if (window.sockets.length !== 4) return fail('reconnect did not create exactly one socket');
  live.checked = false; live.onchange({target: live});
  document.body.dataset.result = 'PASS';
}, 300);
</script>`;
fs.writeFileSync(html, fixture);
try {
  const result = spawnSync(
    "/usr/bin/chromium",
    [
      "--headless",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--window-size=1920,1080",
      `--user-data-dir=${path.join(dir, "profile")}`,
      "--dump-dom",
      "--virtual-time-budget=1000",
      `file://${html}`,
    ],
    { encoding: "utf8", timeout: 30000 },
  );
  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, result.stderr);
  assert.match(
    result.stdout,
    /data-result="PASS"/,
    `Chromium fixture result: ${result.stdout.match(/data-result="([^"]+)/)?.[1] || "missing"}\n${result.stderr.slice(-500)}`,
  );
  console.log(
    "OK: feed spacing, topic search, visibility manager, and Live reconnect lifecycle in clean Chromium profile",
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
