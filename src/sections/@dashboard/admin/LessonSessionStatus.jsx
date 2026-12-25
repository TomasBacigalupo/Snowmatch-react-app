import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Label from '../../../components/Label';
import {
  getForgotMarkers,
  getSessionDetail,
  getSessionStatus,
  getSessionTimeline,
} from '../../../utils/lessonSessions';

LessonSessionStatus.propTypes = {
  event: PropTypes.object,
  /** Drawer view: actual times and when each one was submitted. */
  detailed: PropTypes.bool,
  sx: PropTypes.object,
};

/** Live check-in status of one lesson event. Renders nothing without session data. */
export default function LessonSessionStatus({ event, detailed = false, sx }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const status = getSessionStatus(event);
  if (!status) return null;

  const ended = event.sessionStatus === 'ended';
  const captions = detailed
    ? [!ended && getSessionDetail(event, t), ...getSessionTimeline(event, t)]
    : [getSessionDetail(event, t), ...getForgotMarkers(event, t)];

  return (
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={sx}>
      <Label variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'} color={status.color}>
        {t(status.labelKey)}
      </Label>
      {captions.filter(Boolean).map((caption) => (
        <Typography key={caption} variant="caption" color="text.secondary">
          {caption}
        </Typography>
      ))}
    </Stack>
  );
}
