import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
} from '@mui/material';
import RentalShopShell from '../../sections/@dashboard/rental-shop/RentalShopShell';
import useRentalShopApi from '../../hooks/useRentalShopApi';
import { RENTAL_PAYMENT_METHODS } from '../../utils/rentalShop';

export default function RentalShopSettings() {
  const api = useRentalShopApi();
  const [shop, setShop] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('').then((res) => setShop(res.data));
  }, [api]);

  const toggleMethod = (method) => {
    const current = new Set(shop.paymentMethods || []);
    if (current.has(method)) current.delete(method);
    else current.add(method);
    setShop({ ...shop, paymentMethods: [...current] });
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put('', shop);
      setShop(res.data);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RentalShopShell title="Ajustes" heading="Ajustes">
      {!shop ? (
        <Skeleton height={220} />
      ) : (
        <Card sx={{ p: 2 }}>
          <Stack spacing={1.5} sx={{ maxWidth: 480 }}>
            <TextField label="Nombre" value={shop.name || ''} onChange={(e) => setShop({ ...shop, name: e.target.value })} />
            <TextField
              label="Retiro en tienda"
              value={shop.storePickupLocation || ''}
              onChange={(e) => setShop({ ...shop, storePickupLocation: e.target.value })}
            />
            <TextField label="Teléfono" value={shop.phone || ''} onChange={(e) => setShop({ ...shop, phone: e.target.value })} />
            <TextField
              select
              label="Moneda"
              value={shop.currency || 'ARS'}
              onChange={(e) => setShop({ ...shop, currency: e.target.value })}
            >
              <MenuItem value="ARS">ARS</MenuItem>
              <MenuItem value="CLP">CLP</MenuItem>
            </TextField>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(shop.rentalDeliveryEnabled)}
                  onChange={(e) => setShop({ ...shop, rentalDeliveryEnabled: e.target.checked })}
                />
              }
              label="Entrega a domicilio / hotel"
            />
            {RENTAL_PAYMENT_METHODS.map((m) => (
              <FormControlLabel
                key={m}
                control={
                  <Checkbox
                    checked={(shop.paymentMethods || []).includes(m)}
                    onChange={() => toggleMethod(m)}
                  />
                }
                label={m}
              />
            ))}
            <Button
              variant="contained"
              onClick={save}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              Guardar
            </Button>
          </Stack>
        </Card>
      )}
    </RentalShopShell>
  );
}
