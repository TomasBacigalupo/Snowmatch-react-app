import { useEffect, useMemo, useState } from 'react';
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
  Typography,
} from '@mui/material';
import RentalShopShell from '../../sections/@dashboard/rental-shop/RentalShopShell';
import useRentalShopApi from '../../hooks/useRentalShopApi';

const DAY_COLS = [1, 2, 3, 4, 5, 6, 7];

export default function RentalShopPrices() {
  const api = useRentalShopApi();
  const [seasons, setSeasons] = useState([]);
  const [items, setItems] = useState([]);
  const [seasonId, setSeasonId] = useState('');
  const [matrix, setMatrix] = useState({});
  const [extra, setExtra] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seasonForm, setSeasonForm] = useState({ name: '', startDate: '', endDate: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [s, i] = await Promise.all([api.get('/seasons'), api.get('/items')]);
      const seasonRows = Array.isArray(s.data) ? s.data : [];
      setSeasons(seasonRows);
      setItems(Array.isArray(i.data) ? i.data : []);
      const current = seasonId || seasonRows[0]?.id || '';
      setSeasonId(current);
      if (current) {
        const prices = await api.get(`/seasons/${current}/prices`);
        const next = {};
        (prices.data.prices || []).forEach((p) => {
          next[`${p.itemId}:${p.days}`] = p.totalPrice;
        });
        const extraNext = {};
        (prices.data.extraDayPrices || []).forEach((p) => {
          extraNext[p.itemId] = p.extraDayPrice;
        });
        setMatrix(next);
        setExtra(extraNext);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, seasonId]);

  const saveSeason = async () => {
    await api.post('/seasons', seasonForm);
    setSeasonForm({ name: '', startDate: '', endDate: '' });
    load();
  };

  const savePrices = async () => {
    setSaving(true);
    try {
      const prices = [];
      items.forEach((item) => {
        DAY_COLS.forEach((days) => {
          const value = matrix[`${item.id}:${days}`];
          if (value !== undefined && value !== '') {
            prices.push({ itemId: item.id, days, totalPrice: Number(value) });
          }
        });
      });
      const extraDayPrices = items
        .filter((item) => extra[item.id] !== undefined && extra[item.id] !== '')
        .map((item) => ({ itemId: item.id, extraDayPrice: Number(extra[item.id]) }));
      await api.put(`/seasons/${seasonId}/prices`, { prices, extraDayPrices });
    } finally {
      setSaving(false);
    }
  };

  const seasonOptions = useMemo(() => seasons, [seasons]);

  return (
    <RentalShopShell title="Temporadas y precios" heading="Temporadas y precios">
      <Stack spacing={2}>
        <Card sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
            Nueva temporada
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField
              label="Nombre"
              value={seasonForm.name}
              onChange={(e) => setSeasonForm({ ...seasonForm, name: e.target.value })}
            />
            <TextField
              type="date"
              label="Desde"
              InputLabelProps={{ shrink: true }}
              value={seasonForm.startDate}
              onChange={(e) => setSeasonForm({ ...seasonForm, startDate: e.target.value })}
            />
            <TextField
              type="date"
              label="Hasta"
              InputLabelProps={{ shrink: true }}
              value={seasonForm.endDate}
              onChange={(e) => setSeasonForm({ ...seasonForm, endDate: e.target.value })}
            />
            <Button variant="contained" onClick={saveSeason}>
              Crear
            </Button>
          </Stack>
        </Card>
        <Card sx={{ p: 2 }}>
          {loading ? (
            <Skeleton height={180} />
          ) : (
            <>
              <TextField
                select
                label="Temporada"
                value={seasonId}
                onChange={(e) => setSeasonId(e.target.value)}
                sx={{ mb: 2, minWidth: 240 }}
              >
                {seasonOptions.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </TextField>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Equipo</TableCell>
                    {DAY_COLS.map((d) => (
                      <TableCell key={d}>{d}d</TableCell>
                    ))}
                    <TableCell>Día extra</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      {DAY_COLS.map((d) => (
                        <TableCell key={d}>
                          <TextField
                            size="small"
                            type="number"
                            value={matrix[`${item.id}:${d}`] ?? ''}
                            onChange={(e) => setMatrix({ ...matrix, [`${item.id}:${d}`]: e.target.value })}
                            sx={{ width: 88 }}
                          />
                        </TableCell>
                      ))}
                      <TableCell>
                        <TextField
                          size="small"
                          type="number"
                          value={extra[item.id] ?? ''}
                          onChange={(e) => setExtra({ ...extra, [item.id]: e.target.value })}
                          sx={{ width: 88 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={savePrices}
                disabled={!seasonId || saving}
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
              >
                Guardar precios
              </Button>
            </>
          )}
        </Card>
      </Stack>
    </RentalShopShell>
  );
}
