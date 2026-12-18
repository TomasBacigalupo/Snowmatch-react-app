import getActive from './getActive';

// ----------------------------------------------------------------------

export function getSiblingPaths(items = []) {
  return items.map((item) => item.path).filter(Boolean);
}

export function isListActive(list, pathname, siblingPaths = []) {
  if (getActive(list.path, pathname, siblingPaths)) {
    return true;
  }

  const childSiblingPaths = getSiblingPaths(list.children);

  return (list.children || []).some((child) => isListActive(child, pathname, childSiblingPaths));
}

export function getNavItemKey(item) {
  return `${item?.title || ''}::${item?.path || ''}`;
}

export function findActiveNavKey(items = [], pathname) {
  const siblingPaths = getSiblingPaths(items);
  const activeParent = items.find(
    (item) => item.children?.length && isListActive(item, pathname, siblingPaths)
  );

  return activeParent ? getNavItemKey(activeParent) : null;
}

export function toggleExclusiveOpen(currentOpenKey, clickedKey) {
  return currentOpenKey === clickedKey ? null : clickedKey;
}
