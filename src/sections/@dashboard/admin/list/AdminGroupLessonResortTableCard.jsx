import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { Avatar, Box, Card, MenuItem, Stack, Typography } from '@mui/material';
import Label from '../../../../components/Label';
import Iconify from '../../../../components/Iconify';
import { TableMoreMenu } from '../../../../components/table';
import {
  formatGroupLessonAge,
  formatGroupLessonGearLabel,
  formatGroupLessonMinDays,
  formatGroupLessonPrice,
  formatGroupLessonSchedule,
  getGroupLessonOfferMeta,
  getGroupLessonOfferTitle,
  getGroupLessonResortLabel,
} from '../../../../utils/adminGroupLessonResortList';

AdminGroupLessonResortTableCard.propTypes = {
  row: PropTypes.object,
  onEditRow: PropTypes.func,
  onDeleteRow: PropTypes.func,
};

export default function AdminGroupLessonResortTableCard({ row, onEditRow, onDeleteRow }) {
  const theme = useTheme();
  const [openMenu, setOpenMenu] = useState(null);

  const handleOpenMenu = (event) => {
    event.stopPropagation();
    setOpenMenu(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setOpenMenu(null);
  };

  const handleCardClick = (event) => {
    if (event.target.closest('.MuiIconButton-root')) return;
    onEditRow?.(row);
  };

  const title = getGroupLessonOfferTitle(row);
  const description = row?.description?.trim() || '';

  return (
    <Card
      sx={{
        width: '100%',
        my: 0.5,
        cursor: 'pointer',
        '&:hover': { backgroundColor: theme.palette.action.hover },
      }}
      onClick={handleCardClick}
    >
      <Box sx={{ p: 2 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Stack direction="row" spacing={1.5} sx={{ minWidth: 0, flex: 1 }}>
            <Avatar
              src={row?.imageUrl || undefined}
              alt={title}
              variant="rounded"
              sx={{ width: 64, height: 48, flexShrink: 0, bgcolor: 'background.neutral' }}
            >
              <Iconify icon="eva:image-outline" width={20} height={20} />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {getGroupLessonResortLabel(row)} · {getGroupLessonOfferMeta(row)}
              </Typography>
              <Typography variant="subtitle2" color="primary.main" sx={{ mt: 0.5 }}>
                {formatGroupLessonPrice(row)}
              </Typography>
            </Box>
          </Stack>
          <Box onClick={(event) => event.stopPropagation()}>
            <TableMoreMenu
              open={openMenu}
              onOpen={handleOpenMenu}
              onClose={handleCloseMenu}
              actions={
                <>
                  <MenuItem
                    onClick={() => {
                      onEditRow?.(row);
                      handleCloseMenu();
                    }}
                  >
                    <Iconify icon="eva:edit-fill" />
                    Editar
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      onDeleteRow?.(row);
                      handleCloseMenu();
                    }}
                    sx={{ color: 'error.main' }}
                  >
                    <Iconify icon="eva:trash-2-outline" />
                    Eliminar
                  </MenuItem>
                </>
              }
            />
          </Box>
        </Stack>

        <Stack spacing={0.5} sx={{ mt: 1.5 }}>
          <Typography variant="body2">{row?.skiLevel || '—'}</Typography>
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap">
            <Typography variant="caption" color="text.secondary">
              {formatGroupLessonAge(row)} · {formatGroupLessonMinDays(row)} · {formatGroupLessonSchedule(row)}
            </Typography>
            <Label
              variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
              color={row?.includesGear ? 'success' : 'default'}
            >
              {formatGroupLessonGearLabel(row)}
            </Label>
          </Stack>
          {description ? (
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          ) : null}
        </Stack>
      </Box>
    </Card>
  );
}
