// Routeur par fragment (#/…) : compatible avec un hébergement statique (GitHub Pages).

const routes = [];
let notFound = null;
let current = null;
let beforeEach = null;

export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  routes.push({ re, keys, handler });
}

export const otherwise = (handler) => { notFound = handler; };
export const onBeforeEach = (fn) => { beforeEach = fn; };
export const navigate = (path, { replace = false } = {}) => {
  const url = '#' + path;
  if (replace) location.replace(url); else location.hash = path;
};
export const currentPath = () => (location.hash.slice(1) || '/').split('?')[0];
export const queryParams = () => new URLSearchParams(location.hash.split('?')[1] || '');

async function resolve() {
  const path = currentPath();
  if (beforeEach) beforeEach(path);
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      current = path;
      return r.handler(params);
    }
  }
  return notFound && notFound();
}

export function start() {
  window.addEventListener('hashchange', resolve);
  return resolve();
}

export const refresh = () => resolve();
export const isCurrent = (p) => current === p;
