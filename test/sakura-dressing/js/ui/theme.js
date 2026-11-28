import { settings } from '../data/repo.js';

export async function applyTheme() {
  const theme = await settings.get('theme', 'auto');
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1E1817' : '#F8F4ED');
}
