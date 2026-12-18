import { Outlet } from 'react-router-dom';

// Parent route for /admin/bookings, /admin/bookings/equipos, and /admin/bookings/reviews
export default function AdminBookingsLayout() {
  return <Outlet />;
}
