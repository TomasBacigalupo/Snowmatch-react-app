import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, Chip, MenuItem, TableCell, TableRow, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';
import Label from '../../../../components/Label';
import { TableMoreMenu } from '../../../../components/table';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';
import {
  getSchoolMemberDisplayName,
  getSchoolMemberResorts,
  isSchoolMemberAuthorized,
} from '../../../../utils/schoolMembers';

SchoolMemberTableRow.propTypes = {
  row: PropTypes.object,
  selected: PropTypes.bool,
  isPending: PropTypes.bool,
  onClick: PropTypes.func,
  onEvents: PropTypes.func,
  onWapp: PropTypes.func,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onRemove: PropTypes.func,
  overSickLimit: PropTypes.bool,
};

export default function SchoolMemberTableRow({
  row,
  selected = false,
  isPending = false,
  onClick,
  onEvents,
  onWapp,
  onApprove,
  onReject,
  onRemove,
  overSickLimit = false,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [openMenu, setOpenMenu] = useState(null);
  const name = getSchoolMemberDisplayName(row);
  const resorts = getSchoolMemberResorts(row)
    .map((resort) => formatAdminBookingResortLabel(resort, t))
    .join(', ');
  const phone = [row?.countryCode, row?.cellphone].filter(Boolean).join(' ');
  const authorized = isSchoolMemberAuthorized(row);

  const handleOpenMenu = (event) => {
    event.stopPropagation();
    setOpenMenu(event.currentTarget);
  };

  const handleCloseMenu = () => setOpenMenu(null);

  return (
    <TableRow hover selected={selected} onClick={onClick} sx={{ cursor: 'pointer' }}>
      <TableCell sx={{ display: 'flex', alignItems: 'center' }}>
        <Avatar alt={name} src={row?.imageLink} sx={{ mr: 2 }} />
        <StackName name={name} email={row?.email} />
        {overSickLimit ? (
          <Chip size="small" color="warning" label={t('blockLimits.overSickLimit')} sx={{ ml: 1 }} />
        ) : null}
      </TableCell>
      <TableCell>{resorts || '—'}</TableCell>
      <TableCell>{row?.level ?? '—'}</TableCell>
      <TableCell>{phone || '—'}</TableCell>
      <TableCell align="center">
        <Label
          variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
          color={authorized ? 'success' : 'warning'}
        >
          {authorized ? t('adminSchoolMembers.authorizedYes') : t('adminSchoolMembers.authorizedNo')}
        </Label>
      </TableCell>
      <TableCell align="right" onClick={(event) => event.stopPropagation()}>
        <TableMoreMenu
          open={openMenu}
          onOpen={handleOpenMenu}
          onClose={handleCloseMenu}
          actions={
            <>
              <MenuItem
                onClick={() => {
                  onClick?.();
                  handleCloseMenu();
                }}
              >
                <Iconify icon="eva:eye-fill" />
                {t('adminSchoolMembers.menu.viewDetails')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  onEvents?.();
                  handleCloseMenu();
                }}
              >
                <Iconify icon="eva:calendar-fill" />
                {t('adminSchoolMembers.menu.events')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  onWapp?.();
                  handleCloseMenu();
                }}
              >
                <Iconify icon="mdi:whatsapp" />
                {t('adminSchoolMembers.menu.wapp')}
              </MenuItem>
              {isPending ? (
                <>
                  <MenuItem
                    onClick={() => {
                      onApprove?.();
                      handleCloseMenu();
                    }}
                  >
                    <Iconify icon="eva:checkmark-circle-2-fill" />
                    {t('adminSchoolMembers.menu.approve')}
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      onReject?.();
                      handleCloseMenu();
                    }}
                    sx={{ color: 'error.main' }}
                  >
                    <Iconify icon="eva:close-circle-fill" />
                    {t('adminSchoolMembers.menu.reject')}
                  </MenuItem>
                </>
              ) : (
                <MenuItem
                  onClick={() => {
                    onRemove?.();
                    handleCloseMenu();
                  }}
                  sx={{ color: 'error.main' }}
                >
                  <Iconify icon="eva:person-remove-fill" />
                  {t('adminSchoolMembers.menu.remove')}
                </MenuItem>
              )}
            </>
          }
        />
      </TableCell>
    </TableRow>
  );
}

function StackName({ name, email }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="subtitle2" noWrap>
        {name || '—'}
      </Typography>
      <Typography variant="caption" color="text.secondary" noWrap>
        {email || '—'}
      </Typography>
    </Box>
  );
}

StackName.propTypes = {
  name: PropTypes.string,
  email: PropTypes.string,
};
