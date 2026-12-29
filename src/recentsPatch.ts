import { replaceGames } from './elements';
import { findRowFiber, redraw, swapMountedType } from './fibers';
import { getGameName, selectGames } from './selectGames';
import { loadSettings, saveSettings, type Settings } from './settings';

const SearchIntervalMs = 1000;

export interface PatchState {
  status: string;
  hiddenNames: string[];
}

export const createRecentsPatch = () => {
  let settings = loadSettings();
  let state: PatchState = { status: 'Waiting for the home screen', hiddenNames: [] };
  let lastGames: number[] = [];
  let restore = () => {};

  const search = () => {
    const rowFiber = findRowFiber();
    if (!rowFiber) return;
    clearInterval(searchTimer);
    restore = wrapRow(rowFiber);
    redraw(rowFiber);
  };

  const wrapRow = (rowFiber: any) => {
    const memo = rowFiber.elementType;
    const original = memo.type;
    const wrapped = Object.assign(function (this: unknown, ...args: unknown[]) {
      const output = original.apply(this, args);
      return filterOutput(output);
    }, original);
    memo.type = wrapped;
    swapMountedType(rowFiber, original, wrapped);
    return () => {
      if (memo.type === wrapped) memo.type = original;
      const mounted = findRowFiber();
      if (!mounted) return;
      swapMountedType(mounted, wrapped, original);
      redraw(mounted);
    };
  };

  const filterOutput = (output: unknown) => {
    try {
      const filtered = replaceGames(output, chooseGames);
      if (filtered) return filtered;
      state = { status: 'Recent Games was not recognized', hiddenNames: [] };
    } catch (error) {
      state = { status: String(error), hiddenNames: [] };
    }
    return output;
  };

  const chooseGames = (steamGames: number[]) => {
    const { games, hidden } = selectGames(steamGames, settings);
    state = { status: settings.isEnabled ? 'On' : 'Off', hiddenNames: hidden.map(getGameName) };
    if (hidden.length === 0) return steamGames;
    // A new array on every render would make Steam redraw the tiles each time.
    const isUnchanged = games.length === lastGames.length && games.every((appId, i) => appId === lastGames[i]);
    if (!isUnchanged) lastGames = games;
    return lastGames;
  };

  const updateSettings = (changes: Partial<Settings>) => {
    settings = { ...settings, ...changes };
    saveSettings(settings);
    const rowFiber = findRowFiber();
    if (rowFiber) redraw(rowFiber);
  };

  const remove = () => {
    clearInterval(searchTimer);
    restore();
  };

  const searchTimer = setInterval(search, SearchIntervalMs);

  return { getSettings: () => settings, getState: () => state, updateSettings, remove };
};

export type RecentsPatch = ReturnType<typeof createRecentsPatch>;
