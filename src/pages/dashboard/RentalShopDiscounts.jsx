import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  CircularProgress,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import RentalShopShell from '../../sections/@dashboard/rental-shop/RentalShopShell';
import useRentalShopApi from '../../hooks/useRentalShopApi';

export default function RentalShopDiscounts() {
  const api = useRentalShopApi();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    kind: 'PERCENT',
    value: 10,
    scope: 'ALL',
    code: '',
  });

  const load = () => {
    setLoading(true);
    api
      .get('/discounts')
      .then((res) => setRows(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const create = async () => {
    setSaving(true);
    try {
      await api.post('/discounts', { ...form, value: Number(form.value), active: true });
      setForm({ ...form, name: '', code: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <RentalShopShell title="Descuentos" heading="Descuentos">
      <Stack spacing={2}>
        <Card sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField select label="Tipo" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              <MenuItem value="PERCENT">Porcentaje</MenuItem>
              <MenuItem value="FIXED">Monto fijo</MenuItem>
            </TextField>
            <TextField
              label="Valor"
              type="number"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
            <TextField label="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <Button
              variant="contained"
              onClick={create}
              disabled={saving || !form.name}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              Crear
            </Button>
          </Stack>
        </Card>
        <Card>
          {loading ? (
            <Skeleton height={120} />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Valor</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.name}</TableCell>
                    <TableCell>{r.kind}</TableCell>
                    <TableCell>{r.value}</TableCell>
                    <TableCell>{r.code || '—'}</TableCell>
                    <TableCell>
                      <Button size="small" color="error" onClick={() => api.del(`/discounts/${r.id}`).then(load)}>
                        Borrar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </Stack>
    </RentalShopShell>
  );
}
