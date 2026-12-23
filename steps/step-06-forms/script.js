/* Шаг 06 · регистрация и вход. */

var USERS_KEY = 'kitis-de:users';
var SESSION_KEY = 'kitis-de:session';

function showError(name, msg) {
  var el = document.querySelector('[data-error-for="' + name + '"]');
  if (el) el.textContent = msg;
}
function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
}
function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

var FIO_RE = /^[А-ЯЁа-яё-]+ [А-ЯЁа-яё-]+( [А-ЯЁа-яё-]+)?$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PASS_RE = /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/;
var PHONE_RE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;

/* 1. Маска телефона */
document.getElementById('phone').addEventListener('input', function () {
  var digits = this.value.replace(/\D/g, '');
  if (digits.length > 0 && (digits[0] === '7' || digits[0] === '8')) {
    digits = digits.substring(1);
  }
  var result = '+7';
  if (digits.length > 0) result += '(' + digits.substring(0, 3);
  if (digits.length >= 3) result += ')-' + digits.substring(3, 6);
  if (digits.length >= 6) result += '-' + digits.substring(6, 8);
  if (digits.length >= 8) result += '-' + digits.substring(8, 10);
  this.value = result;
});

/* 2. Регистрация */
document.getElementById('reg-form').addEventListener('submit', function (e) {
  e.preventDefault();
  clearErrors(this);
  document.getElementById('reg-success').textContent = '';

  var fio = document.getElementById('fio').value.trim();
  var phone = document.getElementById('phone').value.trim();
  var email = document.getElementById('email').value.trim();
  var password = document.getElementById('password').value;
  var password2 = document.getElementById('password2').value;

  var hasError = false;

  if (!FIO_RE.test(fio)) {
    showError('fio', 'ФИО: 2–3 слова на кириллице');
    hasError = true;
  }
  if (!PHONE_RE.test(phone)) {
    showError('phone', 'Введите полный номер телефона');
    hasError = true;
  }
  if (!EMAIL_RE.test(email)) {
    showError('email', 'Неверный формат email');
    hasError = true;
  }
  if (!PASS_RE.test(password)) {
    showError('password', 'Пароль: ≥8 символов, буквы и цифры');
    hasError = true;
  }
  if (password !== password2) {
    showError('password2', 'Пароли не совпадают');
    hasError = true;
  }

  var users = getUsers();
  if (!hasError && users.some(function (u) { return u.email === email; })) {
    showError('email', 'Этот email уже занят');
    hasError = true;
  }

  if (!hasError) {
    users.push({ fio: fio, phone: phone, email: email, password: password });
    saveUsers(users);
    document.getElementById('reg-success').textContent = 'Готово! Теперь войди';
    this.reset();
  }
});

/* 3. Вход */
document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  document.getElementById('login-error').textContent = '';

  var email = document.getElementById('login-email').value.trim();
  var password = document.getElementById('login-password').value;

  var users = getUsers();
  var user = users.find(function (u) { return u.email === email; });

  if (!user || user.password !== password) {
    document.getElementById('login-error').textContent = 'Неверный e-mail или пароль';
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email }));
});