// The Relay — agent core. Zero dependencies; runs in browser and Node.
// The agent receives a stranger's contribution and visibly: moderates,
// checks continuity against the story bible, extracts new entities,
// stitches the chapter in, updates threads/timeline, translates (stub),
// and publishes. Every step is returned as a trace for the UI.
(function (root, factory) { if (typeof module === 'object') module.exports = factory(); else root.RelayAgent = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var BANNED = ['kill yourself', 'hate speech placeholder'];
  var PROFANITY = /\b(fuck\w*|shit\w*|bitch\w*|asshole\w*)\b/i;
  var URL_RE = /(https?:\/\/|www\.)\S+/i;
  var PHONE_RE = /\+?(\d[\s-]?){9,}\d/;

  function moderate(text) {
    var issues = [];
    if (!text || text.trim().length < 40) issues.push('Too short — a Relay chapter needs at least ~40 characters (about 10 seconds spoken).');
    if (text && text.length > 1800) issues.push('Too long — keep it to about 60 seconds spoken (max 1800 characters).');
    if (URL_RE.test(text || '')) issues.push('Links are not allowed in the story.');
    if (PHONE_RE.test(text || '')) issues.push('Phone numbers / personal data are not allowed.');
    if (PROFANITY.test(text || '')) issues.push('Profanity filter: please rephrase.');
    BANNED.forEach(function (b) { if ((text || '').toLowerCase().indexOf(b) >= 0) issues.push('Blocked content.'); });
    if (/(.)\1{12,}/.test(text || '')) issues.push('Spam pattern detected.');
    return { ok: issues.length === 0, issues: issues };
  }

  function knownNames(bible) {
    return bible.characters.map(function (c) { return c.name; })
      .concat(bible.places.map(function (p) { return p.name; }));
  }

  // Capitalised words that are not sentence-initial and not already known
  // are candidate new characters/places.
  function extractEntities(text, bible) {
    var known = knownNames(bible).map(function (n) { return n.toLowerCase(); });
    var found = [];
    var sentences = text.split(/(?<=[.!?])\s+/);
    sentences.forEach(function (s) {
      var words = s.split(/\s+/);
      words.forEach(function (w, i) {
        var clean = w.replace(/[^A-Za-zÀ-ÿ'-]/g, '');
        if (i > 0 && /^[A-ZÀ-Þ][a-zà-ÿ]{2,}$/.test(clean) &&
            known.indexOf(clean.toLowerCase()) < 0 && found.indexOf(clean) < 0) found.push(clean);
      });
    });
    return found;
  }

  function checkContinuity(text, bible, chapters) {
    var notes = [], warnings = [];
    var lower = text.toLowerCase();
    var mentioned = bible.characters.filter(function (c) { return lower.indexOf(c.name.toLowerCase()) >= 0; });
    if (mentioned.length) notes.push('Continuity anchors: ' + mentioned.map(function (c) { return c.name; }).join(', ') + ' carried forward.');
    else warnings.push('No known character mentioned — chapter may drift; agent will bridge it in the stitch.');
    bible.threads.filter(function (t) { return t.status === 'open'; }).forEach(function (t) {
      var keys = t.title.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(function (w) { return w.length > 3; });
      if (keys.some(function (k) { return lower.indexOf(k) >= 0; })) notes.push('Touches open thread: "' + t.title + '".');
    });
    if (/\b(the end|happily ever after|it was all a dream)\b/i.test(text))
      warnings.push('Attempts to end the story — The Relay never ends; agent reframed as a false ending.');
    var last = chapters[chapters.length - 1];
    if (last && lower.indexOf(last.text.slice(0, 40).toLowerCase()) >= 0)
      warnings.push('Repeats the previous chapter opening — possible duplicate.');
    return { notes: notes, warnings: warnings, mentioned: mentioned.map(function (c) { return c.name; }) };
  }

  function stitch(text, continuity, chapterN) {
    var body = text.trim().replace(/\s+/g, ' ');
    if (continuity.warnings.some(function (w) { return w.indexOf('false ending') >= 0; }))
      body = body.replace(/\bthe end\.?/i, '— or so it seemed.').replace(/it was all a dream/i, 'it felt like a dream');
    var bridge = continuity.mentioned.length ? '' :
      'And somewhere in the held-open minute, the story found its way back. ';
    return bridge + body;
  }

  // Translation stub: tiny dictionary demo; real deployment plugs an LLM /
  // translation API behind the same interface (env key, optional).
  var ES = { the: 'el', train: 'tren', phone: 'teléfono', minute: 'minuto', door: 'puerta', night: 'noche' };
  function translateStub(text, lang) {
    if (lang !== 'es') return { lang: lang, text: text, note: 'Passthrough (stub supports es demo only).' };
    var out = text.split(/\b/).map(function (w) { return ES[w.toLowerCase()] || w; }).join('');
    return { lang: 'es', text: out, note: 'Dictionary-stub translation — plug LLM/API for production.' };
  }

  function processContribution(input, state) {
    // input: {author, place, text, via}; state: {bible, chapters} (mutated copy returned)
    var trace = [];
    function step(tool, detail) { trace.push({ tool: tool, detail: detail }); }
    var bible = JSON.parse(JSON.stringify(state.bible));
    var chapters = state.chapters.slice();

    step('receive', 'Contribution from ' + (input.author || 'Anonymous') + ' (' + (input.place || 'somewhere on Earth') + ') via ' + (input.via || 'web') + ', ' + (input.text || '').length + ' chars.');

    var mod = moderate(input.text);
    step('moderate', mod.ok ? 'Passed: length, links, personal data, profanity, spam checks.' : 'Rejected: ' + mod.issues.join(' '));
    if (!mod.ok) return { accepted: false, issues: mod.issues, trace: trace, bible: bible, chapters: chapters };

    var cont = checkContinuity(input.text, bible, chapters);
    step('continuity_check', (cont.notes.concat(cont.warnings).join(' ') || 'No anchors or conflicts detected.'));

    var entities = extractEntities(input.text, bible);
    step('extract_entities', entities.length ? 'New names detected: ' + entities.join(', ') + ' — added to story bible as characters (unverified).' : 'No new named entities.');
    var n = chapters.length + 1;
    entities.forEach(function (name) { bible.characters.push({ name: name, desc: 'Introduced by a stranger in Chapter ' + n, lastSeen: 'Chapter ' + n }); });
    cont.mentioned.forEach(function (name) {
      var c = bible.characters.filter(function (x) { return x.name === name; })[0];
      if (c) c.lastSeen = 'Chapter ' + n;
    });

    var body = stitch(input.text, cont, n);
    step('stitch_chapter', 'Chapter ' + n + ' stitched' + (body !== input.text.trim() ? ' with continuity bridge / false-ending reframe.' : ' verbatim.'));

    if (/\?/.test(body)) { bible.threads.push({ title: 'Question raised in Chapter ' + n, status: 'open' }); step('update_threads', 'New open thread logged from chapter question.'); }
    bible.timeline.push('Chapter ' + n + ' — contributed by ' + (input.author || 'Anonymous') + ', ' + (input.place || 'Earth'));
    step('update_bible', 'Story bible updated: ' + bible.characters.length + ' characters, ' + bible.threads.filter(function (t) { return t.status === 'open'; }).length + ' open threads.');

    var tr = translateStub(body, 'es');
    step('translate', 'Spanish edition prepared (' + tr.note + ')');

    var chapter = { n: n, author: input.author || 'Anonymous', place: input.place || 'Earth', via: input.via || 'web', text: body, translationEs: tr.text };
    chapters.push(chapter);
    step('publish', 'Chapter ' + n + ' published to the living novel. The next stranger continues from here.');
    return { accepted: true, chapter: chapter, trace: trace, bible: bible, chapters: chapters };
  }

  return { moderate: moderate, extractEntities: extractEntities, checkContinuity: checkContinuity, stitch: stitch, translateStub: translateStub, processContribution: processContribution };
});
