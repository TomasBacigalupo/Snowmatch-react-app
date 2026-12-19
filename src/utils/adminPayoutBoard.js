export function formatTeacherName(teacher) {
  const name = `${teacher?.name || ''} ${teacher?.lastname || ''}`.trim();
  if (name) return name;
  if (teacher?.email) return teacher.email;
  if (teacher?.id != null || teacher?.teacherId != null) {
    return `#${teacher.id ?? teacher.teacherId}`;
  }
  return '—';
}

export function teacherPayoutFullScreenPath(teacherId, { from, to, resort } = {}) {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (resort) params.set('resort', resort);
  const query = params.toString();
  return `/dashboard/admin/payouts/${teacherId}${query ? `?${query}` : ''}`;
}

export function inferredHourPrices(detail) {
  const assigned = Number(detail?.hourPrices?.assigned);
  const referred = Number(detail?.hourPrices?.referred);
  if (Number.isFinite(assigned) && assigned > 0 && Number.isFinite(referred) && referred > 0) {
    return { assigned: String(assigned), referred: String(referred) };
  }
  const bookings = detail?.bookings || [];
  const assignedBooking = bookings.find(
    (booking) => booking?.type !== 'REFERRED' && Number(booking?.hourRate) > 0
  );
  const referredBooking = bookings.find(
    (booking) => booking?.type === 'REFERRED' && Number(booking?.hourRate) > 0
  );
  return {
    assigned:
      Number.isFinite(assigned) && assigned > 0
        ? String(assigned)
        : assignedBooking
          ? String(assignedBooking.hourRate)
          : '',
    referred:
      Number.isFinite(referred) && referred > 0
        ? String(referred)
        : referredBooking
          ? String(referredBooking.hourRate)
          : '',
  };
}

export function bookingPayoutAmount(booking, hourPrices) {
  if (!booking || booking.payoutDone) return 0;
  const hours = Number(booking.hours) || 0;
  const isReferred = booking.type === 'REFERRED';
  const rate = parseFloat(isReferred ? hourPrices?.referred : hourPrices?.assigned);
  if (Number.isFinite(rate) && rate > 0 && hours > 0) {
    return Math.round(hours * rate * 100) / 100;
  }
  const owed = Number(booking.owedAmount);
  if (Number.isFinite(owed) && owed > 0) return owed;
  const hourRate = Number(booking.hourRate);
  if (Number.isFinite(hourRate) && hourRate > 0 && hours > 0) {
    return Math.round(hours * hourRate * 100) / 100;
  }
  return 0;
}

export function buildTeacherPayoutItems(bookings, selectedIds, hourPrices) {
  const selected = new Set(selectedIds || []);
  return (bookings || [])
    .filter((booking) => booking?.id != null && selected.has(booking.id) && !booking.payoutDone)
    .map((booking) => {
      const amount = bookingPayoutAmount(booking, hourPrices);
      if (!(amount > 0)) return null;
      return {
        bookingId: booking.id,
        amount,
        currency: booking.suggestedTeacherPayoutCurrency || booking.currency || 'ARS',
      };
    })
    .filter(Boolean);
}
