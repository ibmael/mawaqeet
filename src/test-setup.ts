/** Recent Node versions define their own empty localStorage, which hides the one from jsdom. */
const items = new Map<string, string>();
const storage: Storage = {
  get length() { return items.size; },
  clear: () => items.clear(),
  getItem: (key) => items.get(key) ?? null,
  key: (index) => [...items.keys()][index] ?? null,
  removeItem: (key) => void items.delete(key),
  setItem: (key, value) => void items.set(key, String(value)),
};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
