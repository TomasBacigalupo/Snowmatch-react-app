import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useSnackbar } from 'notistack';
// @mui
import { useTheme } from '@mui/material/styles';
import { TableRow, TableCell, Typography, MenuItem, Tooltip, Checkbox, Stack, Box } from '@mui/material';
// components
import Label from '../../../../components/Label';
import Iconify from '../../../../components/Iconify';
import { TableMoreMenu } from '../../../../components/table';
import BookingDetailsDrawer from './BookingDetailsDrawer';
import GearBookingDetailsDrawer from './GearBookingDetailsDrawer';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';
import { formatCompactBookingDateRange, formatDateQueryParam } from '../../../../utils/adminTodayBookings';
import { pickListSessionEvent } from '../../../../utils/lessonSessions';
import LessonSessionStatus from '../LessonSessionStatus';
import { getBookingCustomerLabel } from '../../../../utils/adminBookingParticipants';
import { setBookingInvoiceCreated } from '../../../../redux/slices/admin';

// ----------------------------------------------------------------------

AdminBookingTableRow.propTypes = {
    row: PropTypes.object,
    isGearAdminList: PropTypes.bool,
    compact: PropTypes.bool,
    showPrice: PropTypes.bool,
    showAgencyColumn: PropTypes.bool,
    groupedChild: PropTypes.bool,
    selected: PropTypes.bool,
    onSelectRow: PropTypes.func,
    onEditRow: PropTypes.func,
    onConfirmRow: PropTypes.func,
    onDeclineRow: PropTypes.func,
    onWapp: PropTypes.func,
    onEvents: PropTypes.func,
    onDeleteRow: PropTypes.func,
    refreshBookings: PropTypes.func,
    onOpenDetails: PropTypes.func,
    onBookingUpdated: PropTypes.func,
};

export default function AdminBookingTableRow({
    row,
    isGearAdminList = false,
    compact = false,
    showPrice = true,
    showAgencyColumn = false,
    groupedChild = false,
    selected = false,
    onSelectRow,
    onEditRow,
    onConfirmRow,
    onDeclineRow,
    onWapp,
    onEvents,
    onDeleteRow,
    refreshBookings,
    onOpenDetails,
    onBookingUpdated,
}) {
    const theme = useTheme();
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const { enqueueSnackbar } = useSnackbar();
    const [openDrawer, setOpenDrawer] = useState(false);

    const { userComment, state, resort, adults, children, eventList, id, price, currency, internalComment, includesEquipments, paymentStatus, invoiceCreated, type, agency } = row;
    const teacher = row.teacher;
    const { name, lastname } = teacher || {};
    const { id: studentId } = row.student || {};
    const customerLabel = getBookingCustomerLabel(row);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-AR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const getDateRange = () => {
        if (!eventList?.length) return '-';
        if (compact) return formatCompactBookingDateRange(eventList);
        const dates = eventList.map(event => new Date(event.end));
        const start = new Date(Math.min(...dates));
        const end = new Date(Math.max(...dates));
        return `${formatDate(start)} - ${formatDate(end)}`;
    };

    const getHours = () => {
        if (!eventList?.length) return '-';

        let totalHours = 0;

        eventList.forEach(event => {
            const start = new Date(event.start);
            const end = new Date(event.end);
            const durationInHours = (end - start) / (1000 * 60 * 60); // Convertir milisegundos a horas
            console.log({ durationInHours }, { event });
            if (durationInHours == 4) {
                totalHours += 3;
                console.log('3hs');
            } else if (durationInHours > 5) {
                totalHours += 6;
                console.log('6hs');
            } else {
                totalHours += durationInHours;
                console.log('otro');
            }
        });

        return t('adminBookings.row.hoursCount', { count: Math.round(totalHours) });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: currency || 'ARS'
        }).format(price);
    };

    const getResortLabel = (resortValue) => {
        if (resortValue === 'CERRO_CATEDRAL') return 'Catedral';
        return formatAdminBookingResortLabel(resortValue, t);
    };

    const truncateComment = (comment, maxLength = 20) => {
        if (!comment) return '-';
        if (comment.length <= maxLength) return comment;
        return `${comment.slice(0, maxLength)}…`;
    };

    const [openMenu, setOpenMenuActions] = useState(null);

    const handleOpenMenu = (event) => {
        event.stopPropagation();
        setOpenMenuActions(event.currentTarget);
    };

    const handleCloseMenu = () => {
        setOpenMenuActions(null);
    };

    const handleInvoiceCreatedChange = async (checked) => {
        try {
            await dispatch(setBookingInvoiceCreated(id, checked));
            onBookingUpdated?.({ ...row, invoiceCreated: checked });
            enqueueSnackbar(
                t(
                    checked
                        ? 'adminBookings.drawer.invoiceMarkedCreated'
                        : 'adminBookings.drawer.invoiceMarkedPending'
                ),
                { variant: 'success' }
            );
        } catch {
            enqueueSnackbar(t('adminBookings.drawer.invoiceUpdateError'), { variant: 'error' });
        }
    };

    const handleRowClick = (event) => {
        // Prevent click if clicking on menu
        if (event.target.closest('.MuiIconButton-root')) {
            return;
        }
        if (onOpenDetails) {
            onOpenDetails(id);
            return;
        }
        setOpenDrawer(true);
    };

    const notesCombined = [internalComment, userComment].filter(Boolean).join(' — ') || '-';

    const rowSx = {
        cursor: 'pointer',
        ...(groupedChild
            ? {
                  backgroundColor:
                      theme.palette.mode === 'light'
                          ? theme.palette.grey[100]
                          : theme.palette.grey[900],
                  borderLeft: `3px solid ${theme.palette.grey[400]}`,
                  '& > td:first-of-type': {
                      pl: 3,
                  },
                  '&:hover': {
                      backgroundColor:
                          theme.palette.mode === 'light'
                              ? theme.palette.grey[200]
                              : theme.palette.grey[800],
                  },
              }
            : {
                  '&:hover': {
                      backgroundColor: theme.palette.action.hover,
                  },
              }),
    };

    const rowMenuActions = (
        <>
            {!isGearAdminList && eventList?.length > 0 && (
                <MenuItem
                    onClick={() => {
                        onEvents();
                        handleCloseMenu();
                    }}
                >
                    <Iconify icon={'eva:calendar-fill'} />
                    {t('adminBookings.menu.viewCalendar')}
                </MenuItem>
            )}
            <MenuItem
                onClick={() => {
                    onWapp();
                    handleCloseMenu();
                }}
            >
                <Iconify icon={'mdi:whatsapp'} />
                {t('adminBookings.menu.whatsapp')}
            </MenuItem>
            <MenuItem
                onClick={() => {
                    onEditRow();
                    handleCloseMenu();
                }}
            >
                <Iconify icon={'eva:edit-fill'} />
                {t('adminBookings.menu.edit')}
            </MenuItem>
            <MenuItem
                onClick={() => {
                    onDeleteRow();
                    handleCloseMenu();
                }}
                sx={{ color: 'error.main' }}
            >
                <Iconify icon={'eva:trash-2-outline'} />
                {t('adminBookings.menu.delete')}
            </MenuItem>
        </>
    );

    const selectCell = onSelectRow ? (
        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()} sx={{ overflow: 'visible' }}>
            <Checkbox checked={!!selected} onChange={() => onSelectRow()} />
        </TableCell>
    ) : null;

    const agencyCell = showAgencyColumn ? (
        <TableCell align="left">
            <Typography variant="body2" noWrap>
                {agency?.name || '—'}
            </Typography>
        </TableCell>
    ) : null;

    if (isGearAdminList) {
        return (
            <>
                <TableRow hover onClick={handleRowClick} sx={rowSx}>
                    {selectCell}
                    {!compact && (
                    <TableCell align="left">
                        <Typography variant="subtitle2" noWrap>
                            {id}
                        </Typography>
                    </TableCell>
                    )}

                    {agencyCell}

                    <TableCell align="left">
                        <Typography variant="subtitle2" noWrap>
                            {customerLabel}
                        </Typography>
                        {!compact && (
                            <Typography variant="caption" color="text.secondary">
                                ID: {studentId ?? '—'}
                            </Typography>
                        )}
                    </TableCell>

                    <TableCell align="left">
                        <Label
                            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                            color={
                                (state === 'DECLINED' && 'error') ||
                                (state === 'PENDING' && 'warning') ||
                                'success'
                            }
                            sx={{ textTransform: 'capitalize' }}
                        >
                            {state || '—'}
                        </Label>
                        {!compact && type === 'GEAR_ONLY' && (
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                {t('adminBookings.row.equipment')}
                            </Typography>
                        )}
                        {!compact && type !== 'GEAR_ONLY' && includesEquipments && (
                            <Typography variant="caption" color="info.main" display="block" sx={{ mt: 0.5 }}>
                                {t('adminBookings.rental.lessonBookingCaption', { id })}
                            </Typography>
                        )}
                    </TableCell>

                    {!compact && <TableCell align="left">{getResortLabel(resort)}</TableCell>}

                    {showPrice && (
                        <TableCell align="left">
                            <Typography variant="subtitle2" color="primary.main">
                                {formatPrice(price)}
                            </Typography>
                        </TableCell>
                    )}

                    <TableCell align="left">
                        <Label
                            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                            color={
                                (paymentStatus === 'PENDING' && 'warning') ||
                                (paymentStatus === 'PAID' && 'success') ||
                                'error'
                            }
                            sx={{ textTransform: 'capitalize' }}
                        >
                            {paymentStatus || 'PENDING'}
                        </Label>
                    </TableCell>

                    <TableCell align="center" onClick={(e) => e.stopPropagation()} sx={{ overflow: 'visible' }}>
                        <Checkbox
                            checked={!!invoiceCreated}
                            onChange={(e) => handleInvoiceCreatedChange(e.target.checked)}
                            inputProps={{ 'aria-label': t('adminBookings.table.invoiceCreated') }}
                        />
                    </TableCell>

                    <TableCell align="left" sx={{ maxWidth: 200 }}>
                        {notesCombined !== '-' && notesCombined.length > 20 ? (
                            <Tooltip title={notesCombined} arrow>
                                <Typography variant="body2" noWrap sx={{ cursor: 'help' }}>
                                    {truncateComment(notesCombined)}
                                </Typography>
                            </Tooltip>
                        ) : (
                            <Typography variant="body2" noWrap>
                                {truncateComment(notesCombined)}
                            </Typography>
                        )}
                    </TableCell>

                    {!compact && (onEditRow || onDeleteRow) && (
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <TableMoreMenu
                                open={openMenu}
                                onOpen={handleOpenMenu}
                                onClose={handleCloseMenu}
                                actions={rowMenuActions}
                            />
                        </TableCell>
                    )}
                </TableRow>

                {!onOpenDetails && (isGearAdminList ? (
                    <GearBookingDetailsDrawer
                        open={openDrawer}
                        onClose={() => setOpenDrawer(false)}
                        booking={row}
                        refreshBookings={refreshBookings}
                    />
                ) : (
                    <BookingDetailsDrawer
                        open={openDrawer}
                        onClose={() => setOpenDrawer(false)}
                        booking={row}
                        refreshBookings={refreshBookings}
                    />
                ))}
            </>
        );
    }

    const dateMetaParts = [getHours()];
    if (!compact) {
        dateMetaParts.push(t('adminBookings.card.adultsChildren', { adults: adults ?? 0, children: children ?? 0 }));
    }
    const dateMeta = dateMetaParts.filter(Boolean).join(' · ');
    const hasInternalNote = Boolean(internalComment?.trim());

    return (
        <>
            <TableRow hover onClick={handleRowClick} sx={rowSx}>
                {selectCell}
                <TableCell align="left" sx={{ minWidth: 0 }}>
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography variant="subtitle2" noWrap>
                                {customerLabel}
                            </Typography>
                            {!compact && !showAgencyColumn && agency?.name ? (
                                <Typography variant="caption" color="text.secondary" noWrap display="block">
                                    {agency.name}
                                </Typography>
                            ) : null}
                        </Box>
                        {!compact && hasInternalNote ? (
                            <Tooltip title={internalComment} arrow>
                                <Box component="span" sx={{ display: 'inline-flex', color: 'text.secondary', flexShrink: 0 }}>
                                    <Iconify icon="eva:file-text-outline" width={16} height={16} />
                                </Box>
                            </Tooltip>
                        ) : null}
                    </Stack>
                </TableCell>

                {agencyCell}

                <TableCell align="left" sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                        {teacher
                            ? compact
                                ? name
                                : `${name} ${lastname}`
                            : type === 'GEAR_ONLY'
                              ? t('adminBookings.row.gearOnly')
                              : t('adminBookings.intent.unassigned')}
                    </Typography>
                </TableCell>

                <TableCell align="left">
                    <Typography variant="subtitle2" noWrap>
                        {getDateRange()}
                    </Typography>
                    {dateMeta ? (
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {dateMeta}
                        </Typography>
                    ) : null}
                    <LessonSessionStatus
                        event={pickListSessionEvent(row, formatDateQueryParam(new Date()))}
                        sx={{ mt: 0.5 }}
                    />
                </TableCell>

                {showPrice && (
                    <TableCell align="left">
                        <Typography variant="subtitle2" color="primary.main" noWrap>
                            {formatPrice(price)}
                        </Typography>
                    </TableCell>
                )}

                <TableCell align="left">
                    <Label
                        variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                        color={
                            (paymentStatus === 'PENDING' && 'warning') ||
                            (paymentStatus === 'PAID' && 'success') ||
                            'error'
                        }
                        sx={{ textTransform: 'capitalize' }}
                    >
                        {paymentStatus || 'PENDING'}
                    </Label>
                </TableCell>

                <TableCell align="center" onClick={(e) => e.stopPropagation()} sx={{ overflow: 'visible' }}>
                    <Checkbox
                        checked={!!invoiceCreated}
                        onChange={(e) => handleInvoiceCreatedChange(e.target.checked)}
                        inputProps={{ 'aria-label': t('adminBookings.table.invoiceCreated') }}
                    />
                </TableCell>

                {!compact && (onEditRow || onDeleteRow) && (
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableMoreMenu
                            open={openMenu}
                            onOpen={handleOpenMenu}
                            onClose={handleCloseMenu}
                            actions={rowMenuActions}
                        />
                    </TableCell>
                )}
            </TableRow>

            {!onOpenDetails && (isGearAdminList ? (
                <GearBookingDetailsDrawer
                    open={openDrawer}
                    onClose={() => setOpenDrawer(false)}
                    booking={row}
                    refreshBookings={refreshBookings}
                />
            ) : (
                <BookingDetailsDrawer
                    open={openDrawer}
                    onClose={() => setOpenDrawer(false)}
                    booking={row}
                    refreshBookings={refreshBookings}
                />
            ))}
        </>
    );
}