const StorageKey = 'hide-family-recent-games';

export interface Settings {
  isEnabled: boolean;
}

const DefaultSettings: Settings = { isEnabled: true };

export const loadSettings = (): Settings => {
  try {
    const saved = JSON.parse(localStorage.getItem(StorageKey) ?? '{}');
    return { ...DefaultSettings, ...saved };
  } catch {
    return DefaultSettings;
  }
};

export const saveSettings = (settings: Settings) => {
  localStorage.setItem(StorageKey, JSON.stringify(settings));
};
