const test = require('node:test');
const assert = require('node:assert');
const Agent = require('../src/agent.js');
const seed = require('../data/story.js');
const fresh = () => JSON.parse(JSON.stringify({ bible: seed.bible, chapters: seed.chapters }));

test('moderation rejects short, links, personal data, profanity', () => {
  assert.equal(Agent.moderate('too short').ok, false);
  assert.equal(Agent.moderate('Mara ran. Visit https://spam.example for more of this story right now please.').ok, false);
  assert.equal(Agent.moderate('Mara called +234 903 197 3019 and waited for the train to move again slowly.').ok, false);
  assert.equal(Agent.moderate('Mara said this fucking train would never move again in the frozen minute.').ok, false);
  assert.equal(Agent.moderate('Mara held the phone and listened to the frozen minute ticking nowhere at all.').ok, true);
});

test('continuity anchors known characters and open threads', () => {
  const s = fresh();
  const c = Agent.checkContinuity('Mara stared at the phone, wondering whose phone it really was.', s.bible, s.chapters);
  assert.deepEqual(c.mentioned, ['Mara']);
  assert.ok(c.notes.some(n => n.includes('Whose phone')));
});

test('extracts new named entities, ignores known ones', () => {
  const s = fresh();
  const e = Agent.extractEntities('Mara met Tomas beside the frozen river at dawn.', s.bible);
  assert.deepEqual(e, ['Tomas']);
});

test('processContribution publishes, traces every tool, updates bible', () => {
  const s = fresh();
  const r = Agent.processContribution(
    { author: 'Priya', place: 'Pune, India', via: 'web', text: 'Mara whispered her brother\u2019s name into the phone, and from the far end of the train, someone whispered it back. Was the Caller her brother, holding the minute open from the other side?' }, s);
  assert.equal(r.accepted, true);
  assert.equal(r.chapter.n, 6);
  assert.deepEqual(r.trace.map(t => t.tool),
    ['receive', 'moderate', 'continuity_check', 'extract_entities', 'stitch_chapter', 'update_threads', 'update_bible', 'translate', 'publish']);
  assert.ok(r.bible.timeline.some(t => t.includes('Priya')));
  assert.equal(r.bible.characters.find(c => c.name === 'Mara').lastSeen, 'Chapter 6');
});

test('rejected contribution does not publish', () => {
  const s = fresh();
  const r = Agent.processContribution({ author: 'Bot', text: 'buy now https://spam.example buy now buy now' }, s);
  assert.equal(r.accepted, false);
  assert.equal(r.chapters.length, 5);
});

test('false endings are reframed, story never ends', () => {
  const s = fresh();
  const r = Agent.processContribution(
    { author: 'Noah', place: 'Toronto, Canada', text: 'Mara closed her eyes and the minute released them all. The end. But the phone in her pocket was already ringing again.' }, s);
  assert.equal(r.accepted, true);
  assert.ok(!/\bThe end\./.test(r.chapter.text));
  assert.ok(r.trace.some(t => t.detail.includes('false ending')));
});

test('drift chapter gets a continuity bridge', () => {
  const s = fresh();
  const r = Agent.processContribution(
    { author: 'Zoe', place: 'Perth, Australia', text: 'Far below the frozen fields, something ancient turned over in its sleep and dreamed of trains.' }, s);
  assert.ok(r.chapter.text.startsWith('And somewhere in the held-open minute'));
});

test('translation stub produces Spanish edition', () => {
  const t = Agent.translateStub('the train and the phone', 'es');
  assert.ok(t.text.includes('tren') && t.text.includes('teléfono'));
});
