import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { Alert, Container, FormControl, InputLabel, MenuItem, Select, Skeleton, Stack } from '@mui/material';
import Page from '../../../components/Page';
import HeaderBreadcrumbs from '../../../components/HeaderBreadcrumbs';
import useSettings from '../../../hooks/useSettings';
import useAuth from '../../../hooks/useAuth';
import axios from '../../../utils/axios';
import { PATH_DASHBOARD } from '../../../routes/paths';
import { readStoredProviderId, writeStoredProviderId } from '../../../hooks/useRentalShopApi';

RentalShopShell.propTypes = {
  title: PropTypes.string,
  heading: PropTypes.string,
  children: PropTypes.node,
};

export default function RentalShopShell({ title, heading, children }) {
  const { themeStretch } = useSettings();
  const { isAdmin } = useAuth();
  const [providers, setProviders] = useState([]);
  const [providerId, setProviderId] = useState(readStoredProviderId());
  const [loading, setLoading] = useState(Boolean(isAdmin));

  useEffect(() => {
    if (!isAdmin) return undefined;
    let cancelled = false;
    setLoading(true);
    axios
      .get('/api/rental/admin/providers')
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res.data) ? res.data : [];
        setProviders(rows);
        if (!providerId && rows[0]?.id) {
          writeStoredProviderId(rows[0].id);
          setProviderId(rows[0].id);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, providerId]);

  return (
    <Page title={title}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs
          heading={heading}
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: heading }]}
        />
        {isAdmin ? (
          <Stack sx={{ mb: 2 }}>
            {loading ? (
              <Skeleton variant="rounded" height={56} />
            ) : (
              <FormControl sx={{ maxWidth: 360 }}>
                <InputLabel>Local</InputLabel>
                <Select
                  label="Local"
                  value={providerId}
                  onChange={(e) => {
                    writeStoredProviderId(e.target.value);
                    setProviderId(e.target.value);
                    window.location.reload();
                  }}
                >
                  {providers.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Stack>
        ) : null}
        {isAdmin && !providerId && !loading ? (
          <Alert severity="info">Elegí un local de rental para operar.</Alert>
        ) : (
          children
        )}
      </Container>
    </Page>
  );
}
