interface Step {
  node: any;
  index?: number;
}

export const replaceGames = (output: any, selectGames: (games: number[]) => number[]) => {
  const listPath = findPath(output, isTileList);
  if (!listPath) return null;
  const steamGames = listPath[listPath.length - 1].node.props.games;
  const games = selectGames(steamGames);
  if (games === steamGames) return output;

  // The background art element holds the same array as the tile list.
  const hasSteamGames = (node: any) => node.props.games === steamGames;
  let replaced = output;
  let path: Step[] | null = listPath;
  while (path) {
    replaced = replaceAtPath(path, games);
    path = findPath(replaced, hasSteamGames);
  }
  return replaced;
};

const isTileList = (node: any) => Array.isArray(node.props.games) && typeof node.props.onItemFocus === 'function';

const findPath = (output: any, isMatch: (node: any) => boolean): Step[] | null => {
  const pending: Step[][] = [[{ node: output }]];
  while (pending.length > 0) {
    const path = pending.pop()!;
    const { node } = path[path.length - 1];
    if (Array.isArray(node)) {
      node.forEach((child, index) => pending.push([...path, { node: child, index }]));
    } else if (node?.$$typeof && node.props) {
      if (isMatch(node)) return path;
      pending.push([...path, { node: node.props.children }]);
    }
  }
  return null;
};

const replaceAtPath = (path: Step[], games: number[]) => {
  const target = path[path.length - 1].node;
  let replacement: any = { ...target, props: { ...target.props, games } };
  for (let i = path.length - 2; i >= 0; i--) {
    const parent = path[i].node;
    const { index } = path[i + 1];
    const child = replacement;
    replacement = Array.isArray(parent)
      ? parent.map((sibling, siblingIndex) => (siblingIndex === index ? child : sibling))
      : { ...parent, props: { ...parent.props, children: child } };
  }
  return replacement;
};
