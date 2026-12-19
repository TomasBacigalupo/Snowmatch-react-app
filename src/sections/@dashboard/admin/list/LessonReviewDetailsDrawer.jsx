import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Rating,
  Stack,
  Typography,
} from '@mui/material';
import Iconify from 'src/components/Iconify';
import { fDateTime } from 'src/utils/formatTime';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import {
  formatReviewBookingId,
  reviewPersonEmail,
  reviewPersonName,
  reviewRatingValue,
} from 'src/utils/adminReviews';

function DetailField({ label, children }) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
          {children === '' || children == null ? '—' : children}
        </Typography>
      ) : (
        children
      )}
    </Box>
  );
}

DetailField.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
};

LessonReviewDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  review: PropTypes.object,
};

export default function LessonReviewDetailsDrawer({ open, onClose, review }) {
  const { t } = useTranslation();
  const stars = reviewRatingValue(review?.stars);
  const fun = reviewRatingValue(review?.fun);
  const safety = reviewRatingValue(review?.safety);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor="right"
      PaperProps={{
        sx: {
          width: {
            xs: '100%',
            sm: 520,
            md: 600,
          },
        },
      }}
      BackdropProps={{
        onClick: onClose,
        sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      }}
    >
      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h5">{t('adminReviews.drawer.title')}</Typography>
          <IconButton onClick={onClose}>
            <Iconify icon="eva:close-fill" />
          </IconButton>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {!review ? (
          <Typography color="text.secondary">{t('adminReviews.drawer.empty')}</Typography>
        ) : (
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            <Stack spacing={2.5}>
              <DetailField label={t('adminReviews.table.date')}>
                {review.rateDate ? fDateTime(review.rateDate) : '—'}
              </DetailField>

              <DetailField label={t('adminReviews.table.stars')}>
                {stars ? <Rating value={stars} readOnly /> : <Typography variant="body1">—</Typography>}
              </DetailField>

              {fun != null ? (
                <DetailField label={t('adminReviews.drawer.fun')}>
                  <Rating value={fun} readOnly />
                </DetailField>
              ) : null}

              {safety != null ? (
                <DetailField label={t('adminReviews.drawer.safety')}>
                  <Rating value={safety} readOnly />
                </DetailField>
              ) : null}

              <DetailField label={t('adminReviews.table.comment')}>
                {review.comment || '—'}
              </DetailField>

              <DetailField label={t('adminReviews.table.student')}>
                {reviewPersonName(review.rater)}
              </DetailField>

              <DetailField label={t('adminReviews.drawer.studentEmail')}>
                {reviewPersonEmail(review.rater)}
              </DetailField>

              <DetailField label={t('adminReviews.table.instructor')}>
                {reviewPersonName(review.instructor)}
              </DetailField>

              <DetailField label={t('adminReviews.drawer.instructorEmail')}>
                {reviewPersonEmail(review.instructor)}
              </DetailField>

              <DetailField label={t('adminReviews.table.booking')}>
                {formatReviewBookingId(review.bookingId)}
              </DetailField>

              <DetailField label={t('adminReviews.table.resort')}>
                {formatAdminBookingResortLabel(review.resort, t)}
              </DetailField>
            </Stack>
          </Box>
        )}
      </Box>
    </Drawer>
  );
}
