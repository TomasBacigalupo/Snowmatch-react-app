import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import RentalShopShell from '../../sections/@dashboard/rental-shop/RentalShopShell';
import useRentalShopApi from '../../hooks/useRentalShopApi';
import {
  RENTAL_CATEGORIES,
  RENTAL_PAYMENT_METHODS,
  buildWalkInPayload,
  canConfirmWalkIn,
  formatMoney,
  quoteSummary,
  rentalDays,
} from '../../utils/rentalShop';

function todayYmd() {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function addDays(ymd, n) {
  const d = new Date(`${ymd}T12:00:00`);
  d.setDate(d.getDate() + n);
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function RentalShopCounter() {
  const api = useRentalShopApi();
  const [startDate, setStartDate] = useState(todayYmd());
  const [endDate, setEndDate] = useState(addDays(todayYmd(), 1));
  const [query, setQuery] = useState('');
  const [clients, setClients] = useState([]);
  const [client, setClient] = useState(null);
  const [newClient, setNewClient] = useState({ name: '', lastname: '', cellphone: '', documentNumber: '', email: '' });
  const [creating, setCreating] = useState(false);
  const [category, setCategory] = useState('SKI');
  const [stock, setStock] = useState([]);
  const [stockLoading, setStockLoading] = useState(true);
  const [lines, setLines] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [discountId, setDiscountId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [quote, setQuote] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;
    setStockLoading(true);
    Promise.all([
      api.get(`/availability?from=${startDate}&to=${endDate}&category=${category}`),
      api.get('/discounts'),
    ])
      .then(([avail, disc]) => {
        if (cancelled) return;
        setStock(Array.isArray(avail.data) ? avail.data : []);
        setDiscounts((Array.isArray(disc.data) ? disc.data : []).filter((d) => d.active !== false));
      })
      .catch((e) => {
        if (!cancelled) setError(typeof e === 'string' ? e : e?.message || 'No se pudo cargar el stock');
      })
      .finally(() => {
        if (!cancelled) setStockLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api, startDate, endDate, category]);

  useEffect(() => {
    if (!query.trim()) {
      setClients([]);
      return undefined;
    }
    const t = setTimeout(() => {
      api
        .get(`/clients?q=${encodeURIComponent(query.trim())}`)
        .then((res) => setClients(Array.isArray(res.data) ? res.data : []))
        .catch(() => setClients([]));
    }, 250);
    return () => clearTimeout(t);
  }, [api, query]);

  useEffect(() => {
    if (!lines.length || rentalDays(startDate, endDate) < 1) {
      setQuote(null);
      return undefined;
    }
    let cancelled = false;
    api
      .post('/quote', {
        startDate,
        endDate,
        discountId: discountId || null,
        lines: lines.map((l) => ({ itemId: l.itemId, variantId: l.variantId, units: 1 })),
      })
      .then((res) => {
        if (!cancelled) setQuote(res.data);
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      });
    return () => {
      cancelled = true;
    };
  }, [api, lines, startDate, endDate, discountId]);

  const summary = quoteSummary(quote);

  const addVariant = (item, variant) => {
    if ((variant.unitsAvailable ?? 0) < 1) return;
    setLines((prev) => [
      ...prev,
      {
        key: `${variant.id}-${prev.length}`,
        itemId: item.id,
        itemName: item.name,
        variantId: variant.id,
        size: variant.size,
        category: item.category,
      },
    ]);
  };

  const confirm = async () => {
    setError('');
    setSuccess('');
    const payload = buildWalkInPayload({
      startDate,
      endDate,
      clientId: creating ? null : client?.id,
      client: creating ? newClient : client,
      lines,
      paymentMethod,
      discountId: discountId || null,
    });
    if (!canConfirmWalkIn({ ...payload, clientId: payload.clientId, client: payload.client })) {
      setError('Completá cliente, fechas y equipos.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/walk-in', payload);
      setSuccess(`Alquiler #${res.data.bookingId} creado`);
      setLines([]);
      setClient(null);
      setCreating(false);
      setNewClient({ name: '', lastname: '', cellphone: '', documentNumber: '', email: '' });
    } catch (e) {
      setError(typeof e === 'string' ? e : e?.message || 'No se pudo crear el alquiler');
    } finally {
      setSaving(false);
    }
  };

  const categoryItems = useMemo(() => stock.filter((i) => i.category === category), [stock, category]);

  return (
    <RentalShopShell title="Mostrador" heading="Mostrador">
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Stack spacing={2}>
            <Card sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
                Cliente
              </Typography>
              {!creating ? (
                <Stack spacing={1.5}>
                  <Autocomplete
                    options={clients}
                    value={client}
                    onChange={(_, v) => setClient(v)}
                    getOptionLabel={(o) =>
                      [o.name, o.lastname].filter(Boolean).join(' ') +
                      (o.cellphone ? ` · ${o.cellphone}` : '') +
                      (o.documentNumber ? ` · ${o.documentNumber}` : '')
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Buscar por email, teléfono o documento"
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    )}
                  />
                  <Button onClick={() => setCreating(true)}>Crear cliente nuevo</Button>
                </Stack>
              ) : (
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      label="Nombre"
                      value={newClient.name}
                      onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                      fullWidth
                    />
                    <TextField
                      label="Apellido"
                      value={newClient.lastname}
                      onChange={(e) => setNewClient({ ...newClient, lastname: e.target.value })}
                      fullWidth
                    />
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      label="Teléfono"
                      value={newClient.cellphone}
                      onChange={(e) => setNewClient({ ...newClient, cellphone: e.target.value })}
                      fullWidth
                    />
                    <TextField
                      label="Documento"
                      value={newClient.documentNumber}
                      onChange={(e) => setNewClient({ ...newClient, documentNumber: e.target.value })}
                      fullWidth
                    />
                  </Stack>
                  <TextField
                    label="Email (opcional)"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  />
                  <Button onClick={() => setCreating(false)}>Buscar cliente existente</Button>
                </Stack>
              )}
            </Card>

            <Card sx={{ p: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
                <TextField
                  type="date"
                  label="Retiro"
                  InputLabelProps={{ shrink: true }}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <TextField
                  type="date"
                  label="Devolución"
                  InputLabelProps={{ shrink: true }}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                {RENTAL_CATEGORIES.map((c) => (
                  <Chip
                    key={c}
                    label={c}
                    color={category === c ? 'primary' : 'default'}
                    onClick={() => setCategory(c)}
                  />
                ))}
              </Stack>
              {stockLoading ? (
                <Stack spacing={1}>
                  <Skeleton height={48} />
                  <Skeleton height={48} />
                  <Skeleton height={48} />
                </Stack>
              ) : (
                <Stack spacing={1.5}>
                  {categoryItems.map((item) => (
                    <Box key={item.id}>
                      <Typography variant="subtitle2">{item.name}</Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                        {(item.variants || []).map((v) => (
                          <Chip
                            key={v.id}
                            label={`${v.size} · ${v.unitsAvailable ?? 0}`}
                            disabled={(v.unitsAvailable ?? 0) < 1}
                            onClick={() => addVariant(item, v)}
                          />
                        ))}
                      </Stack>
                    </Box>
                  ))}
                  {categoryItems.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No hay equipos en esta categoría.
                    </Typography>
                  ) : null}
                </Stack>
              )}
            </Card>
          </Stack>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
              Resumen
            </Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              {lines.map((line) => (
                <Stack key={line.key} direction="row" justifyContent="space-between">
                  <Typography variant="body2">
                    {line.itemName} · {line.size}
                  </Typography>
                  <Button size="small" onClick={() => setLines((prev) => prev.filter((l) => l.key !== line.key))}>
                    Quitar
                  </Button>
                </Stack>
              ))}
              {lines.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Agregá equipos por talle.
                </Typography>
              ) : null}
            </Stack>
            <TextField
              select
              fullWidth
              label="Descuento"
              value={discountId}
              onChange={(e) => setDiscountId(e.target.value)}
              sx={{ mb: 1.5 }}
            >
              <MenuItem value="">Sin descuento</MenuItem>
              {discounts.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Medio de pago"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              sx={{ mb: 1.5 }}
            >
              {RENTAL_PAYMENT_METHODS.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
            <Typography variant="body2">Días: {summary.days}</Typography>
            <Typography variant="body2">Subtotal: {formatMoney(summary.subtotal, summary.currency)}</Typography>
            <Typography variant="body2">Descuento: {formatMoney(summary.discountAmount, summary.currency)}</Typography>
            <Typography variant="h6" sx={{ mt: 1 }}>
              Total: {formatMoney(summary.total, summary.currency)}
            </Typography>
            {error ? (
              <Alert severity="error" sx={{ mt: 1.5 }}>
                {error}
              </Alert>
            ) : null}
            {success ? (
              <Alert severity="success" sx={{ mt: 1.5 }}>
                {success}
              </Alert>
            ) : null}
            <Button
              fullWidth
              variant="contained"
              sx={{ mt: 2 }}
              disabled={saving}
              onClick={confirm}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              Confirmar alquiler
            </Button>
          </Card>
        </Grid>
      </Grid>
    </RentalShopShell>
  );
}
