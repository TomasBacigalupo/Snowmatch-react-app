import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  CircularProgress,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import RentalShopShell from '../../sections/@dashboard/rental-shop/RentalShopShell';
import useRentalShopApi from '../../hooks/useRentalShopApi';
import { RENTAL_CATEGORIES } from '../../utils/rentalShop';

export default function RentalShopStock() {
  const api = useRentalShopApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'SKI',
    pricePerDay: 0,
    size: '',
    unitsTotal: 1,
  });

  const load = () => {
    setLoading(true);
    api
      .get('/items')
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const createItem = async () => {
    setSaving(true);
    try {
      const created = await api.post('/items', {
        name: form.name,
        category: form.category,
        pricePerDay: Number(form.pricePerDay) || 0,
        description: form.name,
        imageUrl: '',
      });
      if (form.size) {
        await api.post(`/items/${created.data.id}/variants`, {
          size: form.size,
          unitsTotal: Number(form.unitsTotal) || 0,
          skillLevel: 'INTERMEDIATE',
          gender: 'UNISEX',
        });
      }
      setForm({ ...form, name: '', size: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  const saveUnits = async (variantId, unitsTotal) => {
    await api.put(`/variants/${variantId}`, { unitsTotal: Number(unitsTotal) });
    load();
  };

  return (
    <RentalShopShell title="Stock" heading="Stock">
      <Stack spacing={2}>
        <Card sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
            Nuevo equipo
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField
              select
              label="Categoría"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {RENTAL_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Precio por día"
              type="number"
              value={form.pricePerDay}
              onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
            />
            <TextField label="Talle" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
            <TextField
              label="Unidades"
              type="number"
              value={form.unitsTotal}
              onChange={(e) => setForm({ ...form, unitsTotal: e.target.value })}
            />
            <Button
              variant="contained"
              onClick={createItem}
              disabled={saving || !form.name}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              Guardar
            </Button>
          </Stack>
        </Card>
        {loading
          ? [1, 2, 3].map((k) => <Skeleton key={k} height={88} />)
          : items.map((item) => (
              <Card key={item.id} sx={{ p: 2 }}>
                <Typography variant="subtitle1">
                  {item.name} · {item.category}
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {(item.variants || []).map((v) => (
                    <Stack key={v.id} direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" sx={{ minWidth: 80 }}>
                        {v.size}
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        defaultValue={v.unitsTotal}
                        onBlur={(e) => saveUnits(v.id, e.target.value)}
                        sx={{ width: 100 }}
                      />
                    </Stack>
                  ))}
                </Stack>
              </Card>
            ))}
      </Stack>
    </RentalShopShell>
  );
}
