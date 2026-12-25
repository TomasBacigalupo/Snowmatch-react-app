import { useEffect, useState } from 'react';
import {
  Button,
  Card,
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
import { formatMoney } from '../../utils/rentalShop';

const NEXT = {
  RESERVED: [
    { status: 'PICKED_UP', label: 'Entregar' },
    { status: 'CANCELLED', label: 'Cancelar' },
  ],
  PICKED_UP: [
    { status: 'RETURNED', label: 'Devolver' },
    { status: 'CANCELLED', label: 'Cancelar' },
  ],
};

export default function RentalShopRentals() {
  const api = useRentalShopApi();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const today = new Date().toISOString().slice(0, 10);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    api
      .get(`/rentals?${params.toString()}`)
      .then((res) => setRows(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, status]);

  const setLineStatus = async (id, next) => {
    await api.put(`/rentals/${id}/status`, { status: next });
    load();
  };

  const todayRows = rows.filter((r) => r.startDate === today || r.endDate === today);

  return (
    <RentalShopShell title="Alquileres" heading="Alquileres">
      <Stack spacing={2}>
        <Card sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>
            Hoy: retiros y devoluciones
          </Typography>
          {loading ? (
            <Skeleton height={72} />
          ) : todayRows.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No hay movimientos para hoy.
            </Typography>
          ) : (
            todayRows.map((r) => (
              <Typography key={`today-${r.id}`} variant="body2">
                {r.clientName || 'Cliente'} · {r.itemName} · {r.startDate === today ? 'Retiro' : 'Devolución'}
              </Typography>
            ))
          )}
        </Card>
        <Card sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
            <TextField
              select
              label="Estado"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="RESERVED">Reservado</MenuItem>
              <MenuItem value="PICKED_UP">Entregado</MenuItem>
              <MenuItem value="RETURNED">Devuelto</MenuItem>
              <MenuItem value="CANCELLED">Cancelado</MenuItem>
            </TextField>
            <TextField label="Cliente" value={q} onChange={(e) => setQ(e.target.value)} />
            <Button variant="outlined" onClick={load}>
              Buscar
            </Button>
          </Stack>
          {loading ? (
            <Stack spacing={1}>
              <Skeleton height={40} />
              <Skeleton height={40} />
              <Skeleton height={40} />
            </Stack>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Equipo</TableCell>
                  <TableCell>Retiro</TableCell>
                  <TableCell>Devolución</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.clientName || '—'}</TableCell>
                    <TableCell>
                      {r.itemName} {r.size ? `· ${r.size}` : ''}
                    </TableCell>
                    <TableCell>{r.startDate}</TableCell>
                    <TableCell>{r.endDate}</TableCell>
                    <TableCell>{r.status}</TableCell>
                    <TableCell>{r.lineTotal != null ? formatMoney(r.lineTotal) : '—'}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        {(NEXT[r.status] || []).map((a) => (
                          <Button key={a.status} size="small" onClick={() => setLineStatus(r.id, a.status)}>
                            {a.label}
                          </Button>
                        ))}
                      </Stack>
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
