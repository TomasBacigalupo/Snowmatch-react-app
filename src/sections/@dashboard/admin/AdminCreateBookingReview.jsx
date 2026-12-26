import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { fCurrency } from '../../../utils/formatNumber';
import { formatAdminBookingResortLabel } from '../../../utils/adminBookingResortOptions';
import {
  REVIEW_EDIT_STEP,
  buildDateRows,
  buildRentalSummary,
  countLessonDays,
  formatHeadcountLabel,
  formatPersonName,
  formatReviewDate,
  getReviewOutcome,
  hasSuggestedPayout,
  listReviewExtras,
  resolveBroadcastTeacherLabels,
} from '../../../utils/adminCreateBookingReview';

const cardSx = {
  p: { xs: 1.75, sm: 2 },
  border: (theme) => `1px solid ${theme.palette.divider}`,
  boxShadow: 'none',
  borderRadius: 1.5,
};

const EXTRA_LABEL_KEYS = {
  lunch: 'adminBookings.editModal.includesLunch',
  equipment: 'adminBookings.editModal.includesEquipment',
  showPriceToTeacher: 'adminBookings.editModal.showPriceToTeacher',
  needTeacherInvoice: 'adminBookings.editModal.needTeacherInvoice',
};

function ReviewField({ label, value, multiline }) {
  if (value == null || value === '') return null;
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={multiline ? { whiteSpace: 'pre-line' } : undefined}>
        {value}
      </Typography>
    </Box>
  );
}

ReviewField.propTypes = {
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  multiline: PropTypes.bool,
};

function ReviewSection({ title, onEdit, editLabel, children, testId }) {
  return (
    <Card sx={cardSx} data-testid={testId}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        {onEdit ? (
          <Button size="small" onClick={onEdit}>
            {editLabel}
          </Button>
        ) : null}
      </Stack>
      <Stack spacing={1.25}>{children}</Stack>
    </Card>
  );
}

ReviewSection.propTypes = {
  title: PropTypes.string,
  onEdit: PropTypes.func,
  editLabel: PropTypes.string,
  children: PropTypes.node,
  testId: PropTypes.string,
};

function translateOrFallback(t, key, fallback) {
  const translated = t(key);
  return translated && translated !== key ? translated : fallback;
}

function stripLabelColon(label) {
  return String(label || '').replace(/:\s*$/, '');
}

AdminCreateBookingReview.propTypes = {
  formData: PropTypes.object.isRequired,
  totalPrice: PropTypes.number,
  agencyName: PropTypes.string,
  resolvedTeacherId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  isGroupLessonProduct: PropTypes.bool,
  broadcastTeacherIds: PropTypes.array,
  teachers: PropTypes.array,
  rentalItems: PropTypes.array,
  onEditStep: PropTypes.func,
};

export default function AdminCreateBookingReview({
  formData,
  totalPrice = 0,
  agencyName = '',
  resolvedTeacherId,
  isGroupLessonProduct = false,
  broadcastTeacherIds = [],
  teachers = [],
  rentalItems = [],
  onEditStep,
}) {
  const { t, i18n } = useTranslation();
  const language = i18n?.language || 'es';
  const editLabel = t('adminBookings.createStepper.review.edit', { defaultValue: 'Editar' });
  const outcome = getReviewOutcome({
    teacherId: resolvedTeacherId,
    isGroupLessonProduct,
    broadcastTeacherIds,
  });
  const dateRows = buildDateRows(formData.dateTimes, {
    language,
    currency: formData.currency,
  });
  const extras = listReviewExtras(formData);
  const rental = buildRentalSummary(formData, rentalItems);
  const lessonDays = countLessonDays(formData.dateTimes);
  const studentName = formData.student
    ? formatPersonName(formData.student)
    : t('adminBookings.createStepper.noClient', { defaultValue: 'Sin cliente' });
  const teacherName = formData.teacher ? formatPersonName(formData.teacher) : '';
  const broadcastLabels = resolveBroadcastTeacherLabels(broadcastTeacherIds, teachers);
  const resolvedBroadcastNames = broadcastLabels.filter((row) => row.resolved).map((row) => row.name);
  const paymentStatus = translateOrFallback(
    t,
    `adminBookings.editModal.paymentStatusOptions.${formData.paymentStatus}`,
    formData.paymentStatus
  );
  const paymentMethod = translateOrFallback(
    t,
    `adminBookings.editModal.paymentMethodOptions.${formData.paymentMethod}`,
    formData.paymentMethod
  );
  const bookingType = translateOrFallback(
    t,
    `adminBookings.enums.bookingType.${formData.bookingType}`,
    formData.bookingType
  );
  const groupProductLabel =
    formData.groupLessonOffer?.title ||
    formData.groupLessonOffer?.resortDisplayName ||
    formData.groupLessonOffer?.resort ||
    '';

  const edit = (step) => () => onEditStep?.(step);

  const instructorValue = teacherName
    ? teacherName
    : outcome.shouldBroadcast
      ? resolvedBroadcastNames.length > 0
        ? t('adminBookings.createStepper.review.broadcastNames', {
            count: broadcastTeacherIds.length,
            names: resolvedBroadcastNames.join(', '),
            defaultValue: 'Pendiente · {{names}}',
          })
        : t('adminBookings.createStepper.broadcastPending', {
            count: broadcastTeacherIds.length,
            defaultValue: 'Pendiente · broadcast a {{count}} instructores',
          })
      : t('adminBookings.createStepper.pendingTeacher', { defaultValue: 'Pendiente (sin instructor)' });

  const outcomeMessage = outcome.willConfirm
    ? t('adminBookings.createStepper.willConfirm', {
        defaultValue: 'Se creará una reserva confirmada.',
      })
    : t('adminBookings.createStepper.willPending', {
        defaultValue: 'Se guardará como reserva pendiente.',
      });

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('adminBookings.createStepper.reviewTitle', { defaultValue: 'Revisión' })}
      </Typography>

      <Alert
        severity={outcome.willConfirm ? 'success' : 'warning'}
        sx={{ mb: 2 }}
        data-testid="review-outcome-banner"
      >
        {outcomeMessage}
      </Alert>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8} sx={{ order: { xs: 2, md: 1 } }}>
          <Stack spacing={2}>
            <ReviewSection
              title={t('adminBookings.createStepper.review.client', { defaultValue: 'Cliente' })}
              onEdit={onEditStep ? edit(REVIEW_EDIT_STEP.client) : undefined}
              editLabel={editLabel}
              testId="review-client-card"
            >
              <ReviewField
                label={t('adminBookings.createStepper.review.client', { defaultValue: 'Cliente' })}
                value={studentName}
              />
              <ReviewField
                label={t('adminBookings.createStepper.review.email', { defaultValue: 'Email' })}
                value={formData.student?.email}
              />
              <ReviewField
                label={t('adminBookings.createStepper.review.phone', { defaultValue: 'Teléfono' })}
                value={formData.student?.cellphone}
              />
              <ReviewField
                label={t('adminBookings.createStepper.review.persons', { defaultValue: 'Personas' })}
                value={formatHeadcountLabel(formData.adults, formData.children, t)}
              />
            </ReviewSection>

            <ReviewSection
              title={t('adminBookings.createStepper.review.lesson', { defaultValue: 'Clase' })}
              onEdit={onEditStep ? edit(REVIEW_EDIT_STEP.dates) : undefined}
              editLabel={editLabel}
              testId="review-lesson-card"
            >
              <ReviewField
                label={t('adminBookings.createStepper.review.resort', { defaultValue: 'Resort' })}
                value={formatAdminBookingResortLabel(formData.resort, t)}
              />
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, mb: 0.75 }}>
                  {t('adminBookings.createStepper.review.dates', { defaultValue: 'Fechas' })}
                </Typography>
                {dateRows.length === 0 ? (
                  <Typography variant="body2">—</Typography>
                ) : (
                  <Stack spacing={1}>
                    {dateRows.map((row) => (
                      <Stack
                        key={`${row.date}-${row.time}`}
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        spacing={0.5}
                        sx={{
                          py: 0.75,
                          px: 1,
                          borderRadius: 1,
                          bgcolor: 'background.neutral',
                        }}
                      >
                        <Typography variant="body2">
                          {row.dateLabel}
                          {' · '}
                          {translateOrFallback(
                            t,
                            `adminBookings.editModal.lessonTimeOptions.${row.time}`,
                            row.time
                          )}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {fCurrency(Number(row.price || 0), row.currency)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Box>
            </ReviewSection>

            <ReviewSection
              title={t('adminBookings.createStepper.review.payment', { defaultValue: 'Pago' })}
              onEdit={onEditStep ? edit(REVIEW_EDIT_STEP.payment) : undefined}
              editLabel={editLabel}
              testId="review-payment-card"
            >
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <ReviewField
                    label={t('adminBookings.createStepper.review.paymentStatus', {
                      defaultValue: 'Estado',
                    })}
                    value={paymentStatus}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <ReviewField
                    label={t('adminBookings.createStepper.review.paymentMethod', {
                      defaultValue: 'Método',
                    })}
                    value={paymentMethod}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <ReviewField
                    label={t('adminBookings.createStepper.review.type', { defaultValue: 'Tipo' })}
                    value={bookingType}
                  />
                </Grid>
                {agencyName ? (
                  <Grid item xs={12} sm={6}>
                    <ReviewField
                      label={t('adminBookings.createStepper.review.agency', { defaultValue: 'Agencia' })}
                      value={agencyName}
                    />
                  </Grid>
                ) : null}
                {groupProductLabel ? (
                  <Grid item xs={12}>
                    <ReviewField
                      label={t('adminBookings.createStepper.review.groupProduct', {
                        defaultValue: 'Producto grupal',
                      })}
                      value={groupProductLabel}
                    />
                  </Grid>
                ) : null}
                {hasSuggestedPayout(formData) ? (
                  <Grid item xs={12}>
                    <ReviewField
                      label={t('adminBookings.editModal.suggestedTeacherPayoutAmount')}
                      value={fCurrency(
                        Number(formData.suggestedTeacherPayoutAmount),
                        formData.suggestedTeacherPayoutCurrency || formData.currency
                      )}
                    />
                  </Grid>
                ) : null}
              </Grid>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, mb: 0.75 }}>
                  {t('adminBookings.createStepper.review.extras', { defaultValue: 'Extras' })}
                </Typography>
                {extras.length === 0 ? (
                  <Typography variant="body2">
                    {t('adminBookings.createStepper.review.noExtras', { defaultValue: 'Sin extras' })}
                  </Typography>
                ) : (
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {extras.map((extra) => (
                      <Chip
                        key={extra}
                        size="small"
                        label={t(EXTRA_LABEL_KEYS[extra], { defaultValue: extra })}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
            </ReviewSection>

            <ReviewSection
              title={t('adminBookings.createStepper.review.teacher', { defaultValue: 'Instructor' })}
              onEdit={onEditStep ? edit(REVIEW_EDIT_STEP.teacher) : undefined}
              editLabel={editLabel}
              testId="review-teacher-card"
            >
              <ReviewField
                label={t('adminBookings.createStepper.review.teacher', { defaultValue: 'Instructor' })}
                value={instructorValue}
              />
            </ReviewSection>

            {rental ? (
              <ReviewSection
                title={t('adminBookings.rental.createSectionTitle', { defaultValue: 'Datos del alquiler' })}
                onEdit={onEditStep ? edit(REVIEW_EDIT_STEP.payment) : undefined}
                editLabel={editLabel}
                testId="review-rental-card"
              >
                <ReviewField
                  label={t('adminBookings.rental.tableItem', { defaultValue: 'Ítem' })}
                  value={rental.itemName || rental.itemId || '—'}
                />
                {rental.variantName ? (
                  <ReviewField
                    label={t('adminBookings.rental.variant', { defaultValue: 'Variante / talle' })}
                    value={rental.variantName}
                  />
                ) : null}
                <ReviewField
                  label={t('adminBookings.createStepper.review.dates', { defaultValue: 'Fechas' })}
                  value={
                    rental.startDate && rental.endDate
                      ? `${formatReviewDate(rental.startDate, language)} – ${formatReviewDate(
                          rental.endDate,
                          language
                        )}`
                      : '—'
                  }
                />
                <ReviewField
                  label={t('adminBookings.rental.units', { defaultValue: 'Unidades' })}
                  value={rental.unitsReserved}
                />
                <ReviewField
                  label={t('adminBookings.rental.renterSection', { defaultValue: 'Datos del esquiador' })}
                  value={rental.renterName || '—'}
                />
                <ReviewField
                  label={t('adminBookings.rental.tableHeight', { defaultValue: 'Altura cm' })}
                  value={rental.renterHeightCm}
                />
                <ReviewField
                  label={t('adminBookings.rental.tableWeight', { defaultValue: 'Peso kg' })}
                  value={rental.renterWeightKg}
                />
                <ReviewField
                  label={t('adminBookings.rental.tableFoot', { defaultValue: 'Pie cm' })}
                  value={rental.renterFootLengthCm}
                />
                {rental.renterSkiLevel ? (
                  <ReviewField
                    label={t('adminBookings.rental.tableLevel', { defaultValue: 'Nivel' })}
                    value={translateOrFallback(
                      t,
                      `adminBookings.rental.skiLevel.${rental.renterSkiLevel}`,
                      rental.renterSkiLevel
                    )}
                  />
                ) : null}
                <ReviewField
                  label={stripLabelColon(t('adminBookings.rental.delivery', { defaultValue: 'Entrega' }))}
                  value={
                    rental.rentalFulfillment === 'SHIP_TO_HOTEL_OR_HOME'
                      ? t('adminBookings.rental.deliveryShipToHotel', {
                          defaultValue: 'Envío a hotel o domicilio',
                        })
                      : t('adminBookings.rental.deliveryPickupInShop', {
                          defaultValue: 'Retiro en tienda',
                        })
                  }
                />
                {rental.rentalFulfillment === 'SHIP_TO_HOTEL_OR_HOME' ? (
                  <>
                    <ReviewField
                      label={stripLabelColon(
                        t('adminBookings.rental.destinationType', { defaultValue: 'Tipo de destino' })
                      )}
                      value={
                        rental.rentalDestinationType === 'HOME_ADDRESS'
                          ? t('adminBookings.rental.destinationHome', { defaultValue: 'Domicilio' })
                          : t('adminBookings.rental.destinationHotel', { defaultValue: 'Hotel / cabaña' })
                      }
                    />
                    <ReviewField
                      label={stripLabelColon(
                        t('adminBookings.rental.addressHotel', { defaultValue: 'Dirección / hotel' })
                      )}
                      value={rental.rentalDestinationDetail || '—'}
                    />
                  </>
                ) : null}
              </ReviewSection>
            ) : null}

            {formData.comment || formData.internalComment ? (
              <ReviewSection
                title={t('adminBookings.createStepper.review.notes', { defaultValue: 'Notas' })}
                onEdit={
                  onEditStep
                    ? edit(formData.comment ? REVIEW_EDIT_STEP.client : REVIEW_EDIT_STEP.payment)
                    : undefined
                }
                editLabel={editLabel}
                testId="review-notes-card"
              >
                <ReviewField
                  label={t('adminBookings.createStepper.review.comment', { defaultValue: 'Comentario' })}
                  value={formData.comment}
                  multiline
                />
                <ReviewField
                  label={t('adminBookings.createStepper.review.internalComment', {
                    defaultValue: 'Comentario interno',
                  })}
                  value={formData.internalComment}
                  multiline
                />
              </ReviewSection>
            ) : null}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4} sx={{ order: { xs: 1, md: 2 } }}>
          <Card
            data-testid="review-total-card"
            sx={{
              ...cardSx,
              position: { md: 'sticky' },
              top: { md: 96 },
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {t('adminBookings.createStepper.review.total', { defaultValue: 'Total' })}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5, mb: 1.5 }}>
              {fCurrency(Number(totalPrice || 0), formData.currency)}
            </Typography>
            <Stack spacing={1.25}>
              <ReviewField
                label={t('adminBookings.createStepper.review.days', { defaultValue: 'Días' })}
                value={t('adminBookings.createStepper.review.daysCount', {
                  count: lessonDays,
                  defaultValue: '{{count}} días',
                })}
              />
              <ReviewField
                label={t('adminBookings.createStepper.review.payment', { defaultValue: 'Pago' })}
                value={`${paymentStatus} · ${paymentMethod}`}
              />
              <Typography variant="body2" color="text.secondary">
                {outcomeMessage}
              </Typography>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
