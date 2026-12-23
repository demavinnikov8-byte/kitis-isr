/* Шаг 05 · дни, избранное, таймер. */

var FAV_KEY = 'kitis-de:fav';
var GROUP = 'ИСр24-1';
var timerInterval = null;

// 1. renderDay из шага 4
function renderDay(dayIndex) {
  var day = SCHEDULE.days[dayIndex];
  if (!day || !day.lessons.length) {
    document.getElementById('app').innerHTML = '<p class="empty">Пар нет</p>';
    return;
  }

  var cards = day.lessons.map(function (l) {
    var room = l.room === null ? 'Дистант' : 'ауд. ' + l.room;
    return '<div class="lesson-card" data-start="' + l.start + '" data-end="' + l.end + '" style="--subject-color:' + l.color + '">' +
      '<span class="lesson-num">' + l.badge + '</span>' +
      '<div class="lesson-body">' +
        '<div class="lesson-subject">' + l.subject + '</div>' +
        '<div class="lesson-meta">' + l.start + '–' + l.end + ' · ' + l.teacher + ' · ' + room + '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  document.getElementById('app').innerHTML =
    '<h2 class="day-title">' + day.weekday + '</h2>' +
    '<div class="lessons">' + cards + '</div>';
}

// 2. selectDay: переключить активную кнопку и отрисовать день
function selectDay(i) {
  document.querySelectorAll('.day-btn').forEach(function (btn) {
    btn.classList.remove('active');
  });
  var target = document.querySelector('.day-btn[data-day="' + i + '"]');
  if (target) target.classList.add('active');
  renderDay(i);
}

// 3. Клики по кнопкам дней
document.querySelectorAll('.day-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    selectDay(Number(btn.dataset.day));
  });
});

// 4. Избранное
function updateFavButton() {
  var isFav = localStorage.getItem(FAV_KEY) === GROUP;
  var btn = document.getElementById('fav-btn');
  btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
  btn.textContent = isFav ? '★ В избранном' : '☆ В избранное';
}

document.getElementById('fav-btn').addEventListener('click', function () {
  if (localStorage.getItem(FAV_KEY) === GROUP) {
    localStorage.removeItem(FAV_KEY);
  } else {
    localStorage.setItem(FAV_KEY, GROUP);
  }
  updateFavButton();
});

// 5. Время и таймер
function getNow() {
  var params = new URLSearchParams(location.search);
  var nowStr = params.get('now');
  if (nowStr) return new Date(nowStr);
  return new Date();
}

function timeToMinutes(timeStr) {
  var parts = timeStr.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function tick() {
  var now = getNow();
  var nowMinutes = now.getHours() * 60 + now.getMinutes();
  var nowSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  // Снимаем .current со всех карточек
  document.querySelectorAll('.lesson-card').forEach(function (card) {
    card.classList.remove('current');
  });

  // Ищем текущую пару
  var cards = document.querySelectorAll('.lesson-card');
  var currentCard = null;
  var endMinutes = 0;

  cards.forEach(function (card) {
    var start = timeToMinutes(card.dataset.start);
    var end = timeToMinutes(card.dataset.end);
    if (nowMinutes >= start && nowMinutes < end) {
      card.classList.add('current');
      currentCard = card;
      endMinutes = end;
    }
  });

  // Обновляем таймер
  var timerEl = document.getElementById('timer');
  if (currentCard) {
    var endSeconds = Math.floor(endMinutes / 60) * 3600 + (endMinutes % 60) * 60;
    var remainingSeconds = endSeconds - nowSeconds;
    var remainingMinutes = Math.ceil(remainingSeconds / 60);
    timerEl.textContent = 'До конца пары: ' + remainingMinutes + ' мин';
  } else {
    timerEl.textContent = '';
  }
}

// 6. Старт
var now = getNow();
var params = new URLSearchParams(location.search);
var nowStr = params.get('now');

if (nowStr) {
  // С ?now=: находим день по локальной дате
  var nowDate = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');

  var dayIndex = SCHEDULE.days.findIndex(function (d) {
    return d.date === nowDate;
  });

  if (dayIndex >= 0) {
    selectDay(dayIndex);
  } else {
    selectDay(0);
  }
} else {
  // Без ?now: понедельник
  selectDay(0);
}

// Восстанавливаем избранное
updateFavButton();

// Запускаем таймер
tick();
timerInterval = setInterval(tick, 1000);