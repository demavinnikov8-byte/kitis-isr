/* Шаг 04 · рендер дня из данных. */

function renderDay(dayIndex) {
  // 1. Берём день из данных
  var day = SCHEDULE.days[dayIndex];

  // 2. Если дня нет или lessons пустой → «Пар нет»
  if (!day || !day.lessons.length) {
    document.getElementById('app').innerHTML = '<p>Пар нет</p>';
    return;
  }

  // 3. Собираем HTML карточек
  var cards = day.lessons.map(function (l) {
    var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
    return '<div class="lesson-card" style="--subject-color:' + l.color + '">' +
      '<span class="lesson-num">' + l.badge + '</span>' +
      '<div class="lesson-body">' +
        '<div class="lesson-subject">' + l.subject + '</div>' +
        '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  // 4. Вставляем заголовок дня + карточки в #app
  document.getElementById('app').innerHTML = 
    '<h2 class="day-title">' + day.weekday + ', ' + day.date.split('-')[2] + ' ноября</h2>' + 
    '<div class="lessons">' + cards + '</div>';
}

// 5. При открытии страницы показываем понедельник (индекс 0)
renderDay(0);