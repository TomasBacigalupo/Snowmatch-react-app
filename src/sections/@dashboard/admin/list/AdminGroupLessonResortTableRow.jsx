import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { Avatar, Box, MenuItem, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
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

AdminGroupLessonResortTableRow.propTypes = {
  row: PropTypes.object,
  onEditRow: PropTypes.func,
  onDeleteRow: PropTypes.func,
};

export default function AdminGroupLessonResortTableRow({ row, onEditRow, onDeleteRow }) {
  const theme = useTheme();
  const [openMenu, setOpenMenu] = useState(null);

  const handleOpenMenu = (event) => {
    event.stopPropagation();
    setOpenMenu(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setOpenMenu(null);
  };

  const handleRowClick = (event) => {
    if (event.target.closest('.MuiIconButton-root')) return;
    onEditRow?.(row);
  };

  const title = getGroupLessonOfferTitle(row);
  const description = row?.description?.trim() || '';

  return (
    <TableRow hover onClick={handleRowClick} sx={{ cursor: 'pointer' }}>
      <TableCell sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
          <Avatar
            src={row?.imageUrl || undefined}
            alt={title}
            variant="rounded"
            sx={{ width: 48, height: 36, flexShrink: 0, bgcolor: 'background.neutral' }}
          >
            <Iconify icon="eva:image-outline" width={18} height={18} />
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" noWrap>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {getGroupLessonResortLabel(row)}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {getGroupLessonOfferMeta(row)}
            </Typography>
          </Box>
        </Stack>
      </TableCell>

      <TableCell sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2" color="primary.main" noWrap>
          {formatGroupLessonPrice(row)}
        </Typography>
      </TableCell>

      <TableCell sx={{ minWidth: 0 }}>
        <Typography variant="body2" noWrap>
          {row?.skiLevel || '—'}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.25, minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" noWrap>
            {formatGroupLessonAge(row)}
          </Typography>
          <Label
            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
            color={row?.includesGear ? 'success' : 'default'}
            sx={{ flexShrink: 0 }}
          >
            {formatGroupLessonGearLabel(row)}
          </Label>
        </Stack>
        <Typography variant="caption" color="text.secondary" noWrap display="block">
          {formatGroupLessonMinDays(row)} · {formatGroupLessonSchedule(row)}
        </Typography>
        {description ? (
          <Tooltip title={description} arrow>
            <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ cursor: 'help' }}>
              {description}
            </Typography>
          </Tooltip>
        ) : null}
      </TableCell>

      <TableCell align="right" onClick={(event) => event.stopPropagation()} sx={{ overflow: 'visible', width: 64 }}>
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
      </TableCell>
    </TableRow>
  );
}
