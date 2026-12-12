import { m } from 'framer-motion';
import { Box, Container, Grid, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { MotionViewport, varFade } from '../../components/animate';
import useLocales from '../../hooks/useLocales';
import { POSSIBILITY_KEYS, SCHOOL_PLATFORM_COLORS as C } from './constants';

const ICONS = {
  clients: PeopleAltOutlinedIcon,
  members: BadgeOutlinedIcon,
  chat: ChatBubbleOutlineIcon,
  broadcast: CampaignOutlinedIcon,
  discounts: LocalOfferOutlinedIcon,
  clinics: GroupsOutlinedIcon,
  rental: Inventory2OutlinedIcon,
};

export default function SchoolPlatformPossibilities() {
  const { translate } = useLocales();

  return (
    <Box
      id="posibilidades"
      component="section"
      sx={{
        bgcolor: C.background,
        color: C.text,
        py: { xs: 8, md: 12 },
        borderTop: `1px solid ${C.border}`,
        borderBottom: `1px solid ${C.border}`,
      }}
    >
      <Container maxWidth="lg">
        <MotionViewport>
          <Box component={m.div} variants={varFade().inUp} sx={{ mb: 5, maxWidth: 560 }}>
            <Typography
              variant="overline"
              sx={{ color: C.muted, letterSpacing: 1.4, fontWeight: 700 }}
            >
              {translate('schoolPlatform.possibilities.eyebrow')}
            </Typography>
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, letterSpacing: -0.8, mt: 1, lineHeight: 1.15, color: C.text }}
            >
              {translate('schoolPlatform.possibilities.title')}
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: C.text, mt: 1.5, lineHeight: 1.65, fontSize: { xs: 16, md: 17 } }}
            >
              {translate('schoolPlatform.possibilities.subtitle')}
            </Typography>
          </Box>
        </MotionViewport>

        <MotionViewport>
          <Grid container spacing={2.5}>
            {POSSIBILITY_KEYS.map((key) => {
              const Icon = ICONS[key];
              return (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <Box
                    component={m.div}
                    variants={varFade().inUp}
                    sx={{
                      height: '100%',
                      p: 3,
                      borderRadius: 2,
                      bgcolor: C.background,
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 1.5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha(C.black, 0.06),
                          color: C.black,
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 800, letterSpacing: -0.3, color: C.text }}
                      >
                        {translate(`schoolPlatform.possibilities.items.${key}.title`)}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          color: C.text,
                          lineHeight: 1.65,
                          fontSize: 15,
                          opacity: 0.85,
                        }}
                      >
                        {translate(`schoolPlatform.possibilities.items.${key}.body`)}
                      </Typography>
                    </Stack>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </MotionViewport>
      </Container>
    </Box>
  );
}
