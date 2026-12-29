const MemoType = Symbol.for('react.memo');
const MaxNodes = 200000;

export const findRowFiber = (): any => {
  const pending = [findRoot()].filter(Boolean);
  for (let i = 0; pending.length > 0 && i < MaxNodes; i++) {
    const fiber = pending.pop();
    if (isRow(fiber)) return fiber;
    if (fiber.sibling) pending.push(fiber.sibling);
    if (fiber.child) pending.push(fiber.child);
  }
  return null;
};

const findRoot = (): any => {
  const container: any = document.getElementById('root');
  if (!container) return null;
  const containerKey = Object.keys(container).find((key) => key.startsWith('__reactContainer$'));
  return containerKey ? container[containerKey]?.stateNode?.current : null;
};

const isRow = ({ elementType, memoizedProps }: any) =>
  elementType?.$$typeof === MemoType &&
  typeof elementType.type === 'function' &&
  typeof memoizedProps?.showBackground === 'boolean' &&
  typeof memoizedProps?.autoFocus === 'boolean';

// React keeps the function on the mounted fiber, or on its child when the memo has a comparer.
export const swapMountedType = (rowFiber: any, from: unknown, to: unknown) => {
  for (const fiber of [rowFiber, rowFiber.child]) {
    for (const version of [fiber, fiber?.alternate]) {
      if (version?.type === from) version.type = to;
    }
  }
};

// React skips components whose props look unchanged, so mark every one down to the row as changed.
export const redraw = (rowFiber: any) => {
  let fiber = rowFiber.child ?? rowFiber;
  while (fiber && typeof fiber.stateNode?.forceUpdate !== 'function') {
    fiber.memoizedProps = copyAsChanged(fiber);
    fiber = fiber.return;
  }
  fiber?.stateNode.forceUpdate();
};

const copyAsChanged = ({ type, memoizedProps }: any) => {
  if (Array.isArray(memoizedProps)) return [...memoizedProps];
  if (typeof memoizedProps !== 'object' || memoizedProps === null) return memoizedProps;
  if (typeof type === 'string') return { ...memoizedProps };
  return { ...memoizedProps, hasForcedRedraw: true };
};
