// ----------------------------------------------------------------------

export { default as NavSectionVertical } from './vertical';
export { default as NavSectionHorizontal } from './horizontal';
export { default as getActive } from './getActive';

export function isExternalLink(path) {
  return path.includes('http');
}
