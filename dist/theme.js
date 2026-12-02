/* Runs before first paint (loaded in <head>) so the saved theme shows without a flash. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var theme = 'dark';
  try {
    var saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {
    /* storage can be blocked; default to dark */
  }
  root.setAttribute('data-theme', theme);
})();
