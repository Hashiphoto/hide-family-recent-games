import type { Settings } from './settings';

declare const appStore: any;
declare const collectionStore: any;

export interface Selection {
  games: number[];
  hidden: number[];
}

export const selectGames = (steamGames: number[], settings: Settings): Selection => {
  if (!settings.isEnabled) return { games: steamGames, hidden: [] };
  const familyGames = listFamilyGames();
  const isHidden = (appId: number) => {
    if (!familyGames.has(appId)) return false;
    return settings.isHidingPlayed || !hasPlayed(appId);
  };
  const hidden = steamGames.filter(isHidden);
  if (hidden.length === 0) return { games: steamGames, hidden };
  const kept = steamGames.filter((appId) => !isHidden(appId));
  const others = listPlayedGames().filter((appId) => !steamGames.includes(appId) && !isHidden(appId));
  const games = [...kept, ...others.slice(0, hidden.length)];
  return { games, hidden };
};

const listFamilyGames = (): Set<number> => {
  const appIds = new Set<number>();
  for (const collection of collectionStore.sharedLibrariesCollections ?? []) {
    for (const app of collection.allApps) appIds.add(app.appid);
  }
  return appIds;
};

const hasPlayed = (appId: number): boolean => {
  const overview = appStore.GetAppOverviewByAppID(appId);
  return overview?.rt_last_time_played > 0;
};

const listPlayedGames = (): number[] => {
  const library: any[] = collectionStore.allGamesCollection?.visibleApps ?? [];
  return library
    .filter((app) => app.rt_last_time_played > 0)
    .sort((first, second) => second.rt_last_time_played - first.rt_last_time_played)
    .map((app) => app.appid);
};

export const getGameName = (appId: number): string => {
  const overview = appStore.GetAppOverviewByAppID(appId);
  return overview?.display_name ?? String(appId);
};
