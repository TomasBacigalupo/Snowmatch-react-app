import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
// @mui
import { List, Collapse } from '@mui/material';
//
import { NavItemRoot, NavItemSub } from './NavItem';
import { getActive } from '..';
import {
  findActiveNavKey,
  getNavItemKey,
  getSiblingPaths,
  isListActive,
  toggleExclusiveOpen,
} from '../navAccordion';

// ----------------------------------------------------------------------

NavListRoot.propTypes = {
  isCollapse: PropTypes.bool,
  list: PropTypes.object,
  open: PropTypes.bool,
  onToggle: PropTypes.func,
  siblingPaths: PropTypes.arrayOf(PropTypes.string),
};

export function NavListRoot({ list, isCollapse, open = false, onToggle, siblingPaths = [] }) {
  const { pathname } = useLocation();

  const active = isListActive(list, pathname, siblingPaths);

  const hasChildren = list.children;
  const childSiblingPaths = getSiblingPaths(list.children);
  const activeSubKey = findActiveNavKey(list.children || [], pathname);
  const [openSubKey, setOpenSubKey] = useState(activeSubKey);

  useEffect(() => {
    if (open) {
      setOpenSubKey(activeSubKey);
    }
  }, [open, activeSubKey]);

  if (hasChildren) {
    return (
      <>
        <NavItemRoot item={list} isCollapse={isCollapse} active={active} open={open} onOpen={onToggle} />
        {!isCollapse && (
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {(list.children || []).map((item) => (
                <NavListSub
                  key={item.title}
                  list={item}
                  siblingPaths={childSiblingPaths}
                  open={openSubKey === getNavItemKey(item)}
                  onToggle={() => setOpenSubKey((current) => toggleExclusiveOpen(current, getNavItemKey(item)))}
                />
              ))}
            </List>
          </Collapse>
        )}
      </>
    );
  }

  return <NavItemRoot item={list} active={active} isCollapse={isCollapse} />;
}

// ----------------------------------------------------------------------

NavListSub.propTypes = {
  list: PropTypes.object,
  siblingPaths: PropTypes.arrayOf(PropTypes.string),
  open: PropTypes.bool,
  onToggle: PropTypes.func,
};

function NavListSub({ list, siblingPaths = [], open = false, onToggle }) {
  const { pathname } = useLocation();

  const active = getActive(list.path, pathname, siblingPaths);

  const hasChildren = list.children;

  if (hasChildren) {
    return (
      <>
        <NavItemSub item={list} onOpen={onToggle} open={open} active={active} />

        <Collapse in={open} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 3 }}>
            {(list.children || []).map((item) => (
              <NavItemSub
                key={item.title}
                item={item}
                active={getActive(item.path, pathname, getSiblingPaths(list.children))}
              />
            ))}
          </List>
        </Collapse>
      </>
    );
  }

  return <NavItemSub item={list} active={active} />;
}
