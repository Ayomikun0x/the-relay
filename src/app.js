(function () {
  var state = JSON.parse(JSON.stringify({ bible: window.RELAY_SEED.bible, chapters: window.RELAY_SEED.chapters }));
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderChapters(highlight) {
    $('chapters').innerHTML = state.chapters.map(function (c) {
      return '<article class="chapter' + (c.n === highlight ? ' new' : '') + '"><div class="meta">Chapter ' + c.n +
        ' · <b>' + esc(c.author) + '</b> · ' + esc(c.place) + ' · ' + esc(c.via) + '</div><p>' + esc(c.text) + '</p></article>';
    }).join('');
  }
  function renderBible() {
    var b = state.bible;
    $('bible-body').innerHTML =
      '<h3>Characters</h3>' + b.characters.map(function (c) { return '<div><b>' + esc(c.name) + '</b> — ' + esc(c.desc) + ' <span class="meta">(last seen ' + esc(c.lastSeen) + ')</span></div>'; }).join('') +
      '<h3>Places</h3>' + b.places.map(function (p) { return '<div><b>' + esc(p.name) + '</b> — ' + esc(p.desc) + '</div>'; }).join('') +
      '<h3>Open threads</h3>' + b.threads.filter(function (t) { return t.status === 'open'; }).map(function (t) { return '<div>🧵 ' + esc(t.title) + '</div>'; }).join('') +
      '<h3>Timeline</h3>' + b.timeline.map(function (t) { return '<div class="meta">' + esc(t) + '</div>'; }).join('');
  }
  function renderTrace(trace) {
    $('trace-list').innerHTML = '';
    trace.forEach(function (s, i) {
      setTimeout(function () {
        var li = document.createElement('li');
        li.innerHTML = '<b>' + esc(s.tool) + '</b> — ' + esc(s.detail);
        $('trace-list').appendChild(li);
      }, i * 450);
    });
  }
  $('text').addEventListener('input', function () { $('count').textContent = $('text').value.length + ' / 1800'; });
  $('submit').addEventListener('click', function () {
    $('error').textContent = '';
    var r = window.RelayAgent.processContribution({
      author: $('author').value.trim() || 'Anonymous', place: $('place').value.trim() || 'Earth',
      via: 'web', text: $('text').value
    }, state);
    renderTrace(r.trace);
    if (!r.accepted) { $('error').textContent = r.issues.join(' '); return; }
    state = { bible: r.bible, chapters: r.chapters };
    setTimeout(function () {
      renderChapters(r.chapter.n); renderBible();
      document.querySelector('.chapter.new').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('text').value = ''; $('count').textContent = '0 / 1800';
    }, r.trace.length * 450);
  });
  renderChapters(); renderBible();
})();
