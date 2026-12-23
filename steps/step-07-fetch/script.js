/* Шаг 07 · fetch + состояния. */

var DATA_URL = '../../data/schedule.json';
var lastUrl = DATA_URL;
var statusEl = document.getElementById('status');
var retryEl = document.getElementById('retry');
var appEl = document.getElementById('app');

function renderDay(day) {
  if (!day || !day.lessons.length) {
    appEl.innerHTML = '<p class="empty">Пар нет</p>';
    return;
  }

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

  appEl.innerHTML =
    '<h2 class="day-title">' + day.weekday + ', ' + day.date.split('-')[2] + ' ноября</h2>' +
    '<div class="lessons">' + cards + '</div>';
}

function isEmpty(data) {
  if (!data.days || data.days.length === 0) return true;
  return data.days.every(function (d) { return !d.lessons || d.lessons.length === 0; });
}

async function loadSchedule(url) {
  lastUrl = url;
  statusEl.textContent = 'Загрузка…';
  statusEl.hidden = false;
  retryEl.hidden = true;
  appEl.innerHTML = '';

  try {
    var response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    var data = await response.json();

    if (isEmpty(data)) {
      statusEl.textContent = 'Пар нет';
      appEl.innerHTML = '<p class="empty">Пар нет</p>';
      return;
    }

    // Рисуем понедельник (первый день в массиве)
        renderDay(data.days[0]);
    statusEl.textContent = 'Готово';
    statusEl.hidden = true;
  } catch (e) {
    statusEl.textContent = 'Не удалось загрузить расписание';
    retryEl.hidden = false;
  }
}

/* Повтор — последний адрес */
retryEl.addEventListener('click', function () { loadSchedule(lastUrl); });

/* Автозагрузка при открытии */
loadSchedule(DATA_URL);