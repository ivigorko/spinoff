'use strict';

(function () {
  var toggles = Array.from(document.querySelectorAll('[data-toggle]'));
  function closePanel(button, restoreFocus) {
    var panel = document.getElementById(button.dataset.toggle);
    button.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    panel.classList.remove('panel-enter');
    if (restoreFocus) button.focus();
  }
  toggles.forEach(function (button) {
    button.addEventListener('click', function () {
      var opening = button.getAttribute('aria-expanded') !== 'true';
      toggles.forEach(function (other) { closePanel(other, false); });
      if (!opening) return;
      var panel = document.getElementById(button.dataset.toggle);
      button.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      panel.classList.add('panel-enter');
      if (button.dataset.toggle === 'search-panel') document.getElementById('search-q').focus();
    });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    toggles.forEach(function (button) {
      if (button.getAttribute('aria-expanded') === 'true') closePanel(button, true);
    });
  });
  document.addEventListener('click', function (event) {
    if (event.target.closest('.site-header')) return;
    toggles.forEach(function (button) { closePanel(button, false); });
  });
  var tabs = Array.from(document.querySelectorAll('.craft-tab'));
  function activateTab(tab, shouldFocus) {
    tabs.forEach(function (item) {
      var active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
    if (shouldFocus) tab.focus();
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { activateTab(tab, false); });
    tab.addEventListener('keydown', function (event) {
      var next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activateTab(tabs[next], true);
    });
  });
})();
