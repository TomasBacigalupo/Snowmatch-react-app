import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
// @mui
import { styled } from '@mui/material/styles';
import { List, Box, ListSubheader } from '@mui/material';
//
import { NavListRoot } from './NavList';
import { findActiveNavKey, getNavItemKey, getSiblingPaths, toggleExclusiveOpen } from '../navAccordion';

// ----------------------------------------------------------------------

export const ListSubheaderStyle = styled((props) => <ListSubheader disableSticky disableGutters {...props} />)(
  ({ theme }) => ({
    ...theme.typography.overline,
    paddingTop: theme.spacing(3),
    paddingLeft: theme.spacing(2),
    paddingBottom: theme.spacing(1),
    color: theme.palette.text.primary,
    transition: theme.transitions.create('opacity', {
      duration: theme.transitions.duration.shorter,
    }),
  })
);

// ----------------------------------------------------------------------

NavSectionVertical.propTypes = {
  isCollapse: PropTypes.bool,
  navConfig: PropTypes.array,
};

export default function NavSectionVertical({ navConfig, isCollapse = false, ...other }) {
  const { pathname } = useLocation();
  const items = useMemo(() => navConfig.flatMap((group) => group.items || []), [navConfig]);
  const siblingPaths = useMemo(() => getSiblingPaths(items), [items]);
  const activeKey = useMemo(() => findActiveNavKey(items, pathname), [items, pathname]);
  const [openKey, setOpenKey] = useState(activeKey);

  useEffect(() => {
    setOpenKey(activeKey);
  }, [activeKey]);

  return (
    <Box {...other}>
      {navConfig.map((group) => (
        <List key={group.subheader || group.items[0]?.title} disablePadding sx={{ px: 2 }}>
          {group.subheader && (
            <ListSubheaderStyle
              sx={{
                ...(isCollapse && {
                  opacity: 0,
                }),
              }}
            >
              {group.subheader}
            </ListSubheaderStyle>
          )}

          {group.items.map((list) => (
            <NavListRoot
              key={list.title}
              list={list}
              isCollapse={isCollapse}
              siblingPaths={siblingPaths}
              open={openKey === getNavItemKey(list)}
              onToggle={() => setOpenKey((current) => toggleExclusiveOpen(current, getNavItemKey(list)))}
            />
          ))}
        </List>
      ))}
    </Box>
  );
}
