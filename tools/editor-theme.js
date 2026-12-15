(function () {
  const value = new URLSearchParams(location.search).get('theme');
  const saved = sessionStorage.getItem('athenaEditorTheme');
  let theme = value === 'dark' || value === 'light' ? value : saved === 'dark' ? 'dark' : 'light';
  function apply() {
    document.documentElement.setAttribute('data-theme', theme);
    sessionStorage.setItem('athenaEditorTheme', theme);
    const button = document.getElementById('editorTheme');
    if (button) { const label = theme === 'dark' ? '切换到浅色' : '切换到深色'; button.setAttribute('aria-label', label); button.title = label; }
  }
  apply();
  document.addEventListener('DOMContentLoaded', function () {
    const button = document.getElementById('editorTheme');
    if (button) button.addEventListener('click', function () { theme = theme === 'dark' ? 'light' : 'dark'; apply(); });
    apply();
  });
})();
