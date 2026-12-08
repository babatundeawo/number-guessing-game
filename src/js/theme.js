// Runs before first paint so the saved theme never flashes.
(() => {
  let choice = 'system';
  try {
    choice = localStorage.getItem('closingin:theme') || 'system';
  } catch {
    /* storage blocked: follow the system */
  }
  const apply = (value) => {
    const root = document.documentElement;
    if (value === 'light' || value === 'dark') root.dataset.theme = value;
    else delete root.dataset.theme;
    const dark =
      value === 'dark' || (value !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#11122a' : '#f4f1e8');
  };
  apply(choice);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    apply(document.documentElement.dataset.theme || 'system');
  });
  window.closingInTheme = { apply, choice };
})();
