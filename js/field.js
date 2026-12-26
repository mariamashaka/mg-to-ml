start(async () => {
  const areas = await getJSON('data/areas.json');
  return () => {
    const n = dueIds().length;
    return [
      header(ui('app')),
      n ? el('a', { class: 'btn wide passed big', href: 'pages/review.html' }, `${ui('review')}: ${n}`)
        : el('div', { class: 'card' }, ui('nothing')),
      el('div', { class: 'grid' }, areas.map(a => el('a', { class: 'tile', href: 'pages/area.html?id=' + a.id },
        icon(a.icon), t(a.title),
        el('span', { class: 'dots' }, a.topics.map(x => el('i', { class: status(x.id) })))))),
      el('div', { class: 'legend' }, ['new', 'passed', 'done'].map(s => el('span', {}, el('i', { class: s }), ui(s))))
    ];
  };
});
