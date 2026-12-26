start(async () => {
  const lessons = await Promise.all(dueIds().map(id => getJSON(`data/lessons/${id}.json`)));
  const queue = lessons.map(l => ({ lesson: l, i: 0, shown: false, misses: 0 }));
  return () => {
    const cur = queue[0];
    if (!cur) return [header(ui('review'), '../index.html'), el('div', { class: 'card done' }, ui('allDone'))];
    const q = cur.lesson.review[cur.i];
    const answer = ok => {
      if (!ok) cur.misses++;
      cur.i++; cur.shown = false;
      if (cur.i >= cur.lesson.review.length) { reviewed(cur.lesson.id, cur.misses === 0); queue.shift(); }
      render();
    };
    return [
      header(ui('review'), '../index.html'),
      el('section', { class: 'card case' }, el('h2', {}, `${t(cur.lesson.title)} · ${cur.i + 1}/${cur.lesson.review.length}`),
        el('p', {}, t(q.q)),
        cur.shown ? el('p', {}, el('b', {}, t(q.a))) : null),
      cur.shown
        ? el('div', { class: 'grid' }, el('button', { class: 'btn done', onclick: () => answer(true) }, ui('knew')),
            el('button', { class: 'btn passed', onclick: () => answer(false) }, ui('forgot')))
        : el('button', { class: 'btn wide', onclick: () => { cur.shown = true; render(); } }, ui('show')),
      el('p', {}, el('a', { class: 'btn', href: 'lesson.html?id=' + cur.lesson.id }, t(cur.lesson.title)))
    ];
  };
});
