import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, Button, Card, Chip, Stack, Typography } from '@mui/material';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';
import {
  getSchoolMemberDisplayName,
  getSchoolMemberResorts,
  isSchoolMemberAuthorized,
} from '../../../../utils/schoolMembers';

SchoolMemberTableCard.propTypes = {
  row: PropTypes.object,
  selected: PropTypes.bool,
  isPending: PropTypes.bool,
  onClick: PropTypes.func,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onRemove: PropTypes.func,
  overSickLimit: PropTypes.bool,
};

export default function SchoolMemberTableCard({
  row,
  selected = false,
  isPending = false,
  onClick,
  onApprove,
  onReject,
  onRemove,
  overSickLimit = false,
}) {
  const { t } = useTranslation();
  const name = getSchoolMemberDisplayName(row);
  const resorts = getSchoolMemberResorts(row)
    .map((resort) => formatAdminBookingResortLabel(resort, t))
    .join(', ');
  const authorized = isSchoolMemberAuthorized(row);

  return (
    <Card
      onClick={onClick}
      sx={{
        width: '100%',
        my: 0.5,
        p: 2,
        cursor: 'pointer',
        border: (theme) => `1px solid ${theme.palette.divider}`,
        boxShadow: 'none',
        ...(selected && {
          outline: (theme) => `2px solid ${theme.palette.primary.main}`,
          outlineOffset: -2,
          bgcolor: 'action.selected',
        }),
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar alt={name} src={row?.imageLink} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle2" noWrap>
            {name || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {row?.email || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {[resorts || null, row?.level != null ? `${t('adminSchoolMembers.table.level')} ${row.level}` : null]
              .filter(Boolean)
              .join(' · ') || '—'}
          </Typography>
        </Box>
        <Stack alignItems="flex-end" spacing={0.5}>
          <Typography variant="caption" color={authorized ? 'success.main' : 'warning.main'}>
            {authorized ? t('adminSchoolMembers.authorizedYes') : t('adminSchoolMembers.authorizedNo')}
          </Typography>
          {overSickLimit ? <Chip size="small" color="warning" label={t('blockLimits.overSickLimit')} /> : null}
        </Stack>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} onClick={(event) => event.stopPropagation()}>
        {isPending ? (
          <>
            <Button size="small" variant="contained" onClick={onApprove}>
              {t('adminSchoolMembers.menu.approve')}
            </Button>
            <Button size="small" color="error" variant="outlined" onClick={onReject}>
              {t('adminSchoolMembers.menu.reject')}
            </Button>
          </>
        ) : (
          <Button size="small" color="error" variant="outlined" onClick={onRemove}>
            {t('adminSchoolMembers.menu.remove')}
          </Button>
        )}
      </Stack>
    </Card>
  );
}
