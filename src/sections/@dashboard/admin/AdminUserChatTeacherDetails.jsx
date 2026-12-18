import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import useAuth from '../../../hooks/useAuth';
import Label from '../../../components/Label';
import TeacherCertificatesList from './list/TeacherCertificatesList';
import InstructorCertificateDetailsDrawer from './list/InstructorCertificateDetailsDrawer';
import {
  fetchAdminTeacherProfile,
  fetchTeacherCertificates,
  mergeTeacherDetails,
  teacherIdOf,
} from '../../../utils/adminTeacherCertificates';
import { participantAvatarSrc, participantDisplayName } from '../../../utils/adminUserChats';
import { formatAdminBookingResortLabel } from '../../../utils/adminBookingResortOptions';

AdminUserChatTeacherDetails.propTypes = {
  teacher: PropTypes.object,
  selected: PropTypes.bool,
  onOpenDetails: PropTypes.func,
};

export default function AdminUserChatTeacherDetails({ teacher, selected = false, onOpenDetails }) {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const teacherId = teacherIdOf(teacher);

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [certificatesError, setCertificatesError] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setProfile(null);
    setCertificates([]);
    setCertificatesError(false);
    setSelectedCertificate(null);

    if (!teacherId || !isAdmin) {
      setProfileLoading(false);
      setCertificatesLoading(false);
      return undefined;
    }

    setProfileLoading(true);
    setCertificatesLoading(true);

    fetchAdminTeacherProfile(teacherId)
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setProfile(null);
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });

    fetchTeacherCertificates(teacherId)
      .then((rows) => {
        if (!cancelled) setCertificates(rows);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) {
          setCertificates([]);
          setCertificatesError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setCertificatesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, teacherId]);

  if (!teacher) return null;

  const details = mergeTeacherDetails(teacher, profile);
  const resorts = details?.resortsEnum || details?.resorts || [];

  return (
    <>
      <Box
        sx={{
          p: 1.5,
          borderRadius: 1.5,
          border: (theme) =>
            `1px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
          bgcolor: selected ? 'action.selected' : 'background.paper',
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar
            alt={participantDisplayName(details)}
            src={details?.imageLink || participantAvatarSrc(teacher)}
            sx={{ width: 44, height: 44 }}
          />
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography variant="subtitle2" noWrap>
              {participantDisplayName(details)}
            </Typography>
            <Label color="info" sx={{ height: 18, fontSize: 10, mt: 0.25 }}>
              {t('adminUserChats.roles.instructor')}
            </Label>
          </Box>
        </Stack>

        {profileLoading ? (
          <Stack spacing={0.75} sx={{ mt: 1.5 }}>
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="rounded" height={24} />
          </Stack>
        ) : (
          <Stack spacing={0.75} sx={{ mt: 1.5 }}>
            {details?.email && (
              <Typography variant="body2" color="text.secondary" noWrap>
                {details.email}
              </Typography>
            )}
            {details?.cellphone && (
              <Typography variant="body2" color="text.secondary">
                {t('adminReview.drawer.phone', { phone: details.cellphone })}
              </Typography>
            )}
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {details?.level != null && details.level !== '' && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={t('adminReview.drawer.level', { level: details.level })}
                />
              )}
              {(details?.authorized || details?.isAuthorized) && (
                <Chip size="small" color="success" variant="outlined" label={t('adminReview.drawer.authorizedYes')} />
              )}
              {resorts.slice(0, 3).map((resort, index) => (
                <Chip
                  key={`resort-${index}`}
                  size="small"
                  label={formatAdminBookingResortLabel(resort?.value || resort?.name || resort, t)}
                />
              ))}
            </Stack>
          </Stack>
        )}

        {isAdmin && (
          <Box sx={{ mt: 1.75 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              {t('adminTeacherCertificates.title')}
            </Typography>
            <TeacherCertificatesList
              certificates={certificates}
              loading={certificatesLoading}
              error={certificatesError}
              compact
              onSelect={setSelectedCertificate}
            />
          </Box>
        )}

        {onOpenDetails && (
          <Button size="small" sx={{ mt: 1.5 }} onClick={onOpenDetails}>
            {t('adminUserChats.teacher.viewDetails')}
          </Button>
        )}
      </Box>

      <InstructorCertificateDetailsDrawer
        open={Boolean(selectedCertificate)}
        onClose={() => setSelectedCertificate(null)}
        submission={selectedCertificate}
        resortLabel={
          selectedCertificate
            ? formatAdminBookingResortLabel(selectedCertificate?.requirement?.resort, t)
            : undefined
        }
      />
    </>
  );
}
