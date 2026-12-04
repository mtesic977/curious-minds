const storagePrefix = "curious-minds:";

export const sessionStorage = {
  async getItem(key: string): Promise<string | null> {
    return window.localStorage.getItem(`${storagePrefix}${key}`);
  },
  async setItem(key: string, value: string): Promise<void> {
    window.localStorage.setItem(`${storagePrefix}${key}`, value);
  },
  async deleteItem(key: string): Promise<void> {
    window.localStorage.removeItem(`${storagePrefix}${key}`);
  },
};
