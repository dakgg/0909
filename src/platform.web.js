export const storage = {
  async getItem(key) {
    return window.localStorage.getItem(key);
  },
  async setItem(key, value) {
    window.localStorage.setItem(key, value);
  },
};

export function runWithStorageLock(key, callback) {
  return navigator.locks?.request(key, callback) ?? callback();
}

export function watchStorage(callback) {
  const listener = ({ key }) => callback(key);
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

export function watchForeground(callback) {
  const listener = () => {
    if (!document.hidden) callback();
  };
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
}

export function catalogBaseUrl() {
  return window.location.href;
}

export async function openExternal(url) {
  if (url.startsWith('mailto:')) window.location.href = url;
  else window.open(url, '_blank', 'noopener');
}
