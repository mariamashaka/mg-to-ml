start(async () => {
  const areas = await getJSON('data/areas.json');
  const area = areas.find(a => a.id === new URLSearchParams(location.search).get('id')) || areas[0];
  return () => [
    header(t(area.title), '../index.html'),
    area.topics.length
      ? el('div', { class: 'grid' }, area.topics.map(x => el(x.lesson ? 'a' : 'div',
          { class: 'tile ' + status(x.id), href: x.lesson ? 'lesson.html?id=' + x.lesson : false },
          x.lesson ? icon(area.icon, 40) : null, t(x.title),
          el('small', {}, ui(x.level)), x.lesson ? null : el('small', {}, '⏳ ' + ui('soon')))))
      : el('div', { class: 'card' }, ui('topicsSoon'))
  ];
});
