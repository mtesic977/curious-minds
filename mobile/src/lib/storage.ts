export interface SessionStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  deleteItem(key: string): Promise<void>;
}

export const sessionStorage: SessionStorage = {
  async getItem() {
    throw new Error("Platform storage is not configured.");
  },
  async setItem() {
    throw new Error("Platform storage is not configured.");
  },
  async deleteItem() {
    throw new Error("Platform storage is not configured.");
  },
};
