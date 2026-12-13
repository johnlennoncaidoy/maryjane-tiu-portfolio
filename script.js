(function () {
  'use strict';

  var root = document.documentElement;

  /* Day / Night toggle */
  var toggle = document.getElementById('theme-toggle');
  var label = document.getElementById('theme-label');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var dark = theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to day (light) mode' : 'Switch to night (dark) mode');
    label.textContent = dark ? 'Day' : 'Night';
  }
  applyTheme(root.getAttribute('data-theme') || 'light');
  toggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('mjt-theme', next); } catch (e) {}
  });

  /* Elevator: track the floor in view and light its windows */
  var names = { R: 'Rooftop', '3': 'Level 3', '2': 'Level 2', '1': 'Level 1', G: 'Lobby', B: 'Foundation' };
  var display = document.getElementById('elevator-floor');
  var announcer = document.getElementById('floor-announcer');
  var buttons = document.querySelectorAll('.elevator a[data-floor]');
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-floor-section]'));
  var current = null;

  function setFloor(code) {
    if (code === current) return;
    current = code;
    display.textContent = code;
    announcer.textContent = 'Now on ' + names[code];
    buttons.forEach(function (b) {
      if (b.getAttribute('data-floor') === code) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  function onScroll() {
    var mid = window.innerHeight * 0.5;
    var code = 'G';
    sections.forEach(function (s) {
      var top = s.getBoundingClientRect().top;
      if (top < mid) {
        code = s.getAttribute('data-floor-section');
        if (s.classList.contains('floor')) s.classList.add('lit');
      }
    });
    setFloor(code);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* Leasing units and rooftop pre-fill the enquiry topic */
  var topic = document.getElementById('e-topic');
  document.querySelectorAll('[data-topic]').forEach(function (link) {
    link.addEventListener('click', function () {
      topic.value = link.getAttribute('data-topic');
    });
  });

  /* Front desk form: validate, then open a pre-filled email */
  var form = document.getElementById('enquiry');
  var thanks = document.getElementById('thanks');
  var EMAIL = 'tiumaryjane15@gmail.com';

  function check(id, errId, ok) {
    var input = document.getElementById(id);
    var err = document.getElementById(errId);
    err.hidden = ok;
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) input.setAttribute('aria-describedby', errId);
    else input.removeAttribute('aria-describedby');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var okName = check('e-name', 'err-name', !!name);
    var okEmail = check('e-email', 'err-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    var okMsg = check('e-msg', 'err-msg', !!message);
    if (!(okName && okEmail && okMsg)) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    var subject = 'Portfolio enquiry: ' + form.topic.value;
    var body = message + '\n\n' + name + '\n' + email;
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.getElementById('thanks-name').textContent = ', ' + name;
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus && thanks.setAttribute('tabindex', '-1');
    thanks.focus();
  });

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    thanks.hidden = true;
    form.hidden = false;
    document.getElementById('e-name').focus();
  });

  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
