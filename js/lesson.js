start(async () => {
  const id = new URLSearchParams(location.search).get('id') || 'peds-glucose';
  const lesson = await getJSON(`data/lessons/${encodeURIComponent(id)}.json`);
  const open = new Set(), answers = {};
  const list = items => el('ul', {}, items.map(i => el('li', {}, t(i))));
  const total = lesson.blocks.filter(b => b.type === 'case').length;

  function block(b, i) {
    if (b.type === 'case') return el('section', { class: 'card case' },
      el('h2', {}, ui('think')), el('p', {}, t(b.q)),
      open.has(i) ? [answers[i] ? el('p', {}, '✏️ ' + answers[i]) : null, list(b.a)]
        : [el('textarea', { placeholder: ui('placeholder'), oninput: e => answers[i] = e.target.value }, answers[i] || ''),
           el('button', { class: 'btn', onclick: () => { open.add(i); render(); } }, ui('show'))]);
    if (b.type === 'flow') return el('section', { class: 'card' }, el('h2', {}, t(b.h)),
      b.steps.map((s, k) => [k ? el('div', { class: 'arrow' }, '▼') : null,
        el('div', { class: 'step' }, icon(s.icon, 50), el('span', {}, t(s.t)))]));
    if (b.type === 'practice') return el('section', { class: 'card' },
      el('h2', {}, ui(b.h)), el('h3', {}, t(b.title)),
      [['ideal', '⭐'], ['real', '🔧'], ['watch', '⚠️']].map(([k, mark]) =>
        el('div', { class: 'row ' + k }, el('b', {}, `${mark} ${ui(k)}`), list(b[k]))));
    return el('section', { class: 'card' }, el('h2', {}, t(b.h)), list(b.items));
  }

  return () => {
    const passed = !!status(id);
    return [
      header(t(lesson.title), 'area.html?id=peds-endo'),
      lesson.blocks.map(block),
      el('button', { class: 'btn wide big ' + (passed ? status(id) : ''), disabled: !passed && open.size < total,
        onclick: () => { passLesson(id); render(); } }, ui(passed ? 'finished' : 'finish')),
      !passed && open.size < total ? el('div', { class: 'card' }, ui('first')) : null,
      el('section', { class: 'card sources' }, el('h3', {}, ui('sources')),
        el('ul', {}, lesson.sources.map(s => el('li', {}, el('a', { href: s.u, target: '_blank', rel: 'noopener' }, s.t)))))
    ];
  };
});
