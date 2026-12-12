import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { Box } from '@mui/material';
import Page from '../components/Page';
import useLocales from '../hooks/useLocales';
import {
  SchoolPlatformHero,
  SchoolPlatformStage,
  SchoolPlatformTeachersApp,
  SchoolPlatformPossibilities,
  SchoolPlatformClose,
} from '../sections/school-platform';

const VALID_LANGS = ['es', 'en', 'pt', 'fr'];

export default function AdminPlatformIndex() {
  const { lng } = useParams();
  const { translate, onChangeLang } = useLocales();

  useEffect(() => {
    if (lng && VALID_LANGS.includes(lng.toLowerCase())) {
      onChangeLang(lng.toLowerCase());
    }
  }, [lng, onChangeLang]);

  return (
    <Page title={translate('schoolPlatform.seo.title')}>
      <Helmet>
        <meta name="description" content={translate('schoolPlatform.seo.description')} />
        <meta name="robots" content="noindex, nofollow" />
        <link
          rel="canonical"
          href={`${typeof window !== 'undefined' ? window.location.origin : ''}/${lng || 'es'}`}
        />
      </Helmet>

      <Box component="main" sx={{ bgcolor: '#000' }}>
        <SchoolPlatformHero />
        <SchoolPlatformStage />
        <SchoolPlatformTeachersApp />
        <SchoolPlatformPossibilities />
        <SchoolPlatformClose />
      </Box>
    </Page>
  );
}
