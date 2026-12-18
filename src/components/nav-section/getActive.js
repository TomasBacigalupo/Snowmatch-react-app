import { matchPath } from 'react-router-dom';

// ----------------------------------------------------------------------

function normalizePath(path) {
  if (!path || path === '/') {
    return path;
  }

  return path.endsWith('/') ? path.slice(0, -1) : path;
}

function matchesPath(path, pathname) {
  return path ? !!matchPath({ path, end: false }, pathname) : false;
}

function isDescendantPath(parentPath, childPath) {
  const parent = normalizePath(parentPath);
  const child = normalizePath(childPath);

  return Boolean(parent && child && child !== parent && child.startsWith(`${parent}/`));
}

export default function getActive(path, pathname, siblingPaths = []) {
  if (!matchesPath(path, pathname)) {
    return false;
  }

  const hasMoreSpecificActiveSibling = siblingPaths.some(
    (siblingPath) => siblingPath && isDescendantPath(path, siblingPath) && matchesPath(siblingPath, pathname)
  );

  return !hasMoreSpecificActiveSibling;
}
