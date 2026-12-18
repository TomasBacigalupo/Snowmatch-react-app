import { useState } from 'react';
import { useLocation, Link as RouterLink } from 'react-router-dom';
// @mui
import { styled, useTheme, alpha } from '@mui/material/styles';
import { Box, Button, AppBar, Toolbar, Container, Menu, MenuItem, Stack } from '@mui/material';
// hooks
import useOffSetTop from '../../hooks/useOffSetTop';
import useResponsive from '../../hooks/useResponsive';
// utils
import cssStyles from '../../utils/cssStyles';
// config
import { HEADER } from '../../config';
// components
import Logo from '../../components/Logo';
//
import MenuMobile from './MenuMobile';
import navConfig from './MenuConfig';
import AccountPopover from '../dashboard/header/AccountPopover';
import LanguagePopover from '../dashboard/header/LanguagePopover';
import ThemeModeToggle from '../../components/ThemeModeToggle';
import useLocales from 'src/hooks/useLocales';
import HoverButton from 'src/components/HoverButton';
import Iconify from 'src/components/Iconify';
import { snowmatchBookingWhatsAppUrl } from 'src/utils/snowmatchWhatsApp';
import { PATH_AUTH } from '../../routes/paths';
import { isSchoolPlatformLandingPath, STAGE_BEATS, SCHOOL_PLATFORM_COLORS as C } from '../../sections/school-platform/constants';

const LANG_PREFIX_PATH = /^\/(es|en|pt|fr)(\/|$)/i;

// ----------------------------------------------------------------------

const ToolbarStyle = styled(Toolbar)(({ theme }) => ({
  height: HEADER.MOBILE_HEIGHT,
  transition: theme.transitions.create(['height', 'background-color'], {
    easing: theme.transitions.easing.easeInOut,
    duration: theme.transitions.duration.shorter,
  }),
  [theme.breakpoints.up('md')]: {
    height: HEADER.MAIN_DESKTOP_HEIGHT,
  },
}));

const ToolbarShadowStyle = styled('div')(({ theme }) => ({
  left: 0,
  right: 0,
  bottom: 0,
  height: 24,
  zIndex: -1,
  margin: 'auto',
  borderRadius: '50%',
  position: 'absolute',
  width: `calc(100% - 48px)`,
  boxShadow: theme.customShadows.z8,
}));

// ----------------------------------------------------------------------

export default function MainHeader() {
  const isOffset = useOffSetTop(HEADER.MAIN_DESKTOP_HEIGHT);

  const theme = useTheme();

  const { pathname } = useLocation();

  const { translate } = useLocales();

  const isDesktop = useResponsive('up', 'md');

  const isHome = pathname === '/';
  const isSchoolLanding = isSchoolPlatformLandingPath(pathname);

  const [tarifasAnchor, setTarifasAnchor] = useState(null);
  const [escuelaAnchor, setEscuelaAnchor] = useState(null);
  const langSegMatch = pathname.match(LANG_PREFIX_PATH);
  const langPrefix = langSegMatch ? `/${langSegMatch[1].toLowerCase()}` : null;
  const aboutTeamPath = langPrefix ? `${langPrefix}/about-us` : '/about-us';
  const bookWhatsAppHref = snowmatchBookingWhatsAppUrl(translate('languageHome.whatsapp.bookMessage'));

  const schoolNavColor = isOffset ? C.text : C.background;

  if (isSchoolLanding) {
    return (
      <AppBar sx={{ boxShadow: 0, bgcolor: 'transparent', paddingTop: 'env(safe-area-inset-top)' }}>
        <ToolbarStyle
          disableGutters
          sx={{
            color: schoolNavColor,
            ...(isOffset && {
              ...cssStyles(theme).bgBlur({ color: C.background, opacity: 0.92 }),
              height: { md: HEADER.MAIN_DESKTOP_HEIGHT - 16 },
              color: C.text,
            }),
          }}
        >
          <Container
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Logo sx={isOffset ? undefined : { filter: 'brightness(0) invert(1)' }} />

            <Box sx={{ flexGrow: 1 }} />

            {isDesktop && (
              <Stack direction="row" spacing={0.5} sx={{ mr: 2 }}>
                {STAGE_BEATS.map((id) => (
                  <Button
                    key={id}
                    color="inherit"
                    onClick={() => {
                      const el = document.getElementById(id);
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    sx={{
                      fontWeight: 600,
                      color: 'inherit',
                      opacity: 0.85,
                      '&:hover': { opacity: 1, bgcolor: alpha(schoolNavColor, 0.08) },
                    }}
                  >
                    {translate(`schoolPlatform.nav.${id}`)}
                  </Button>
                ))}
              </Stack>
            )}

            <Button
              component={RouterLink}
              to={PATH_AUTH.login}
              variant="contained"
              sx={{
                mr: 1,
                px: 2,
                fontWeight: 700,
                boxShadow: 'none',
                bgcolor: isOffset ? C.black : C.background,
                color: isOffset ? C.background : C.black,
                '&:hover': {
                  boxShadow: 'none',
                  bgcolor: isOffset ? alpha(C.black, 0.85) : alpha(C.background, 0.9),
                },
              }}
            >
              {translate('schoolPlatform.nav.signIn')}
            </Button>

            <ThemeModeToggle sx={{ color: 'inherit' }} />
            <LanguagePopover sx={{ color: 'inherit' }} />
            <AccountPopover sx={{ color: 'inherit' }} />
          </Container>
        </ToolbarStyle>
        {isOffset && <ToolbarShadowStyle />}
      </AppBar>
    );
  }

  return (
    <AppBar sx={{ boxShadow: 0, bgcolor: 'transparent', paddingTop: 'env(safe-area-inset-top)' }}>
      <ToolbarStyle
        disableGutters
        sx={{
          ...(isOffset && {
            ...cssStyles(theme).bgBlur(),
            height: { md: HEADER.MAIN_DESKTOP_HEIGHT - 16 },
          }),
        }}
      >
        <Container
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Logo />

          <Box sx={{ flexGrow: 1 }} />

          {langPrefix && (
            <>
              <Button
                color="inherit"
                onClick={(e) => setTarifasAnchor(e.currentTarget)}
                endIcon={<Iconify icon="eva:arrow-ios-downward-fill" width={18} />}
                sx={{
                  mr: { xs: 0.5, sm: 1 },
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {translate('languageHome.tarifas.menuLabel')}
              </Button>
              <Menu
                anchorEl={tarifasAnchor}
                open={Boolean(tarifasAnchor)}
                onClose={() => setTarifasAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              >
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#tarifas-adultos`}
                  onClick={() => setTarifasAnchor(null)}
                >
                  {translate('languageHome.tarifas.adultos')}
                </MenuItem>
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#tarifas-ninos`}
                  onClick={() => setTarifasAnchor(null)}
                >
                  {translate('languageHome.tarifas.ninos')}
                </MenuItem>
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#tarifas-equipos`}
                  onClick={() => setTarifasAnchor(null)}
                >
                  {translate('languageHome.tarifas.equipos')}
                </MenuItem>
                <MenuItem
                  component="a"
                  href={bookWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setTarifasAnchor(null)}
                >
                  {translate('languageHome.tarifas.reservar')}
                </MenuItem>
              </Menu>

              <Button
                color="inherit"
                onClick={(e) => setEscuelaAnchor(e.currentTarget)}
                endIcon={<Iconify icon="eva:arrow-ios-downward-fill" width={18} />}
                sx={{
                  mr: { xs: 0.5, sm: 1 },
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {translate('languageHome.escuela.menuLabel')}
              </Button>
              <Menu
                anchorEl={escuelaAnchor}
                open={Boolean(escuelaAnchor)}
                onClose={() => setEscuelaAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              >
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#escuela-clases`}
                  onClick={() => setEscuelaAnchor(null)}
                >
                  {translate('languageHome.escuela.clases')}
                </MenuItem>
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#escuela-rental`}
                  onClick={() => setEscuelaAnchor(null)}
                >
                  {translate('languageHome.escuela.rental')}
                </MenuItem>
                <MenuItem
                  component={RouterLink}
                  to={`${langPrefix}#escuela-ninos`}
                  onClick={() => setEscuelaAnchor(null)}
                >
                  {translate('languageHome.escuela.ninos')}
                </MenuItem>
                <MenuItem
                  component="a"
                  href={bookWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setEscuelaAnchor(null)}
                >
                  {translate('languageHome.escuela.reservar')}
                </MenuItem>
              </Menu>
            </>
          )}

          <Button
            component={RouterLink}
            to={aboutTeamPath}
            color="inherit"
            sx={{
              mr: { xs: 0.5, sm: 1 },
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {translate('mainHeader.nuestroEquipo')}
          </Button>

          {pathname === '/' && !isDesktop && (
            <MenuMobile isOffset={isOffset} isHome={isHome} navConfig={navConfig} />
          )}

          {pathname === '/' && isDesktop && (
            <HoverButton
              component={RouterLink}
              to="/match/independent"
              variant="contained"
              sx={{
                marginRight: '15px',
                marginLeft: '15px',
              }}
            >
              {translate('landingPRO.independent')}
            </HoverButton>
          )}

          {pathname === '/' && isDesktop && (
            <HoverButton
              component={RouterLink}
              to="/match"
              variant="contained"
              sx={{
                marginRight: '15px',
                marginLeft: '15px',
              }}
            >
              {translate('landingPRO.school')}
            </HoverButton>
          )}

          <ThemeModeToggle />
          <LanguagePopover />
          <AccountPopover />
        </Container>
      </ToolbarStyle>
      {isOffset && <ToolbarShadowStyle />}
    </AppBar>
  );
}
