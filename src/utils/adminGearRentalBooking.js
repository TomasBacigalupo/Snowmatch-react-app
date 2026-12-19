/** True when this booking is an equipment rental the admin gear page can open. */
export function isGearRentalBooking(booking) {
  if (!booking?.id) return false;
  return booking.type === 'GEAR_ONLY' || Boolean(booking.includesEquipments);
}
