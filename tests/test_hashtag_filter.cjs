const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("dtf.user.js", "utf8");
const start = source.indexOf("  const feedKeywords =");
const end = source.indexOf("  const page = unsafeWindow;", start);
assert(start > 0 && end > start);
const values = {
  feedKeywords: "  spoiler \nGTA VI  \n\n",
  hashtagModes: {
    игры: "include",
    кино: "include",
    реклама: "exclude",
    новости: "exclude",
  },
};
const cards = [];
const context = {
  get: (key, fallback) => values[key] ?? fallback,
  URL,
  location: { origin: "https://dtf.ru" },
  document: { querySelectorAll: () => cards },
};
vm.runInNewContext(
  `String.prototype.toLocaleLowerCase = function() { const value = String(this); return value === "AI" ? "aı" : value.toLowerCase(); };\n${source.slice(start, end)}\nglobalThis.syncCard = syncHashtagCard; globalThis.syncCards = syncHashtagCards; globalThis.syncFeedItems = syncHashtagFeedItems; globalThis.getKeywords = feedKeywords;`,
  context,
);
const card = (text, { connected = true, entry = false, links = [] } = {}) => {
  const classes = new Set();
  const item = {
    isConnected: connected,
    textContent: text,
    closest: () => (entry ? {} : null),
    querySelectorAll: () => links,
    classList: { toggle(name, value) { value ? classes.add(name) : classes.delete(name); } },
    hidden: () => classes.has("dtf-vm-hashtag-hidden"),
    keywordHidden: () => classes.has("dtf-vm-keyword-hidden"),
  };
  cards.push(item);
  return item;
};
const game = card("Пост про #Игры");
const movie = card("Пост про #кино и #сериалы");
const other = card("Пост про #музыка");
const untagged = card("Пост без тегов");
const advert = card("Пост #игры и #реклама");
const gameNews = card("Новость в игровой теме", {
  links: [{ href: "https://dtf.ru/tag/новости" }],
});
const apiNews = card("Карточка без тегов в DOM", {
  links: [{ href: "https://dtf.ru/games/5346137-esoteric-ebb" }],
});
const apiUntagged = card("Пост без API-хэштегов", {
  links: [{ href: "https://dtf.ru/games/5346138-no-tags" }],
});
context.syncCards();
assert.equal(game.hidden(), false, "keep a selected hashtag");
assert.deepEqual([...context.getKeywords()], ["spoiler", "gta vi"], "normalize and deduplicate saved keywords");
assert.equal(game.keywordHidden(), false, "keep posts without configured keywords");
const matchingKeyword = card("SPOILER: GTA VI");
const unmatchedKeyword = card("No matching terms");
context.syncCards();
assert.equal(matchingKeyword.keywordHidden(), true, "hide matching keywords case-insensitively");
assert.equal(unmatchedKeyword.keywordHidden(), false, "keep posts without a keyword match");
values.feedKeywords = "\n   \n";
context.syncCards();
assert.equal(game.keywordHidden(), false, "ignore blank keyword lines");
values.feedKeywords = "AI";
assert.deepEqual([...context.getKeywords()], ["ai"], "normalize keywords independently of locale");
const keywordCases = [
  ["AI", true],
  ["ai", true],
  ["Ai", true],
  ["(AI), yes", true],
  ["aibol", false],
  ["xAI", false],
  ["AIбот", false],
  ["mail", false],
];
for (const [text, expected] of keywordCases) {
  const item = card(text);
  context.syncCard(item);
  assert.equal(item.keywordHidden(), expected, `whole-word match for ${text}`);
}
values.feedKeywords = "C++ guide";
const phrase = card("Read the C++ guide!");
const embeddedPhrase = card("xC++ guidebook");
context.syncCard(phrase);
context.syncCard(embeddedPhrase);
assert.equal(phrase.keywordHidden(), true, "match literal phrase at punctuation boundaries");
assert.equal(embeddedPhrase.keywordHidden(), false, "do not match phrase inside a larger word");
values.feedKeywords = "  spoiler \nGTA VI  \n\n";
context.syncCards();
assert.equal(game.hidden(), false, "keep a selected hashtag");
assert.equal(movie.hidden(), false, "include any selected hashtag");
assert.equal(other.hidden(), true, "hide other tagged posts when include mode is set");
assert.equal(untagged.hidden(), false, "keep posts without hashtags");
assert.equal(advert.hidden(), true, "exclude mode takes precedence");
assert.equal(gameNews.hidden(), true, "exclude a hashtag linked without # text");
context.syncFeedItems([
  { type: "entry", data: { id: 5346137, blocks: [{ data: { text: '<a href="/tag/новости">Новости</a>' } }] } },
  { type: "entry", data: { id: 5346138, blocks: [{ data: { text: "Без тегов" } }] } },
]);
assert.equal(apiNews.hidden(), true, "exclude a hashtag found only in API blocks");
assert.equal(apiUntagged.hidden(), false, "keep API post without hashtags visible");
values.hashtagModes = { реклама: "exclude" };
context.syncCard(other);
assert.equal(other.hidden(), false, "exclude-only mode leaves unrelated tags visible");
console.log("OK: per-hashtag include/exclude modes and untagged posts");
