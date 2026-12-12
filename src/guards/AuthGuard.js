import PropTypes from 'prop-types';
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
// hooks
import useAuth from '../hooks/useAuth';
// pages
import Login from '../pages/auth/Login';
// components
import LoadingScreen from '../components/LoadingScreen';
import  PageVerify  from 'src/pages/PageVerify';
import PageVerifyEmail from 'src/pages/PageVerifyWhatsApp';
import PageVerifyWhatsApp from 'src/pages/PageVerifyWhatsApp';
import { PATH_DASHBOARD, PATH_AUTH } from 'src/routes/paths';
import { useSelector } from 'react-redux';
import { useDispatch } from 'src/redux/store';
import { setRequestedRoute } from 'src/redux/slices/config';
import Register from 'src/pages/auth/Register';
import RegisterStudent from 'src/pages/auth/RegisterStudent';
import { isValidToken } from '../utils/jwt';

// ----------------------------------------------------------------------

// Opt-in gate. Default false so unverified users can reach /dashboard.
// See IDENTITY_VERIFICATION_README.md — re-enable when email/WhatsApp delivery is solid.
const REQUIRE_IDENTITY_VERIFICATION =
  process.env.REACT_APP_REQUIRE_IDENTITY_VERIFICATION === 'true';

AuthGuard.propTypes = {
  children: PropTypes.node,
};

export default function AuthGuard({ children }) {
  const { isAuthenticated, isInitialized, emailVerified, phoneVerified, user } = useAuth();
  const {requestedRoute}  = useSelector(state => state.config)
  const { pathname } = useLocation();
  const [requestedLocation, setRequestedLocation] = useState(null);
  const dispatch = useDispatch()

  if (!isInitialized) {
    const accessToken = window.localStorage.getItem('accessToken');
    const isDashboardRoute = pathname.startsWith('/dashboard');

    if (accessToken && isValidToken(accessToken) && isDashboardRoute) {
      return (
        <>
          {children}
          <LoadingScreen isDashboard />
        </>
      );
    }

    return <LoadingScreen />;
  }

  // If user is not authenticated, redirect to login (except for registration page)
  if (!isAuthenticated) {
    // Allow access to registration page even if not authenticated
    if (pathname === PATH_AUTH.register) {
      return <>{children}</>;
    }
    
    dispatch(setRequestedRoute(requestedLocation))
    if (pathname !== requestedLocation) {
      setRequestedLocation(pathname);
    }
    if(pathname?.includes('match')){
      return <RegisterStudent />;
    }
    return <Login />;
  }

  // Optional identity gate — off by default while verification delivery is improved.
  if (
    REQUIRE_IDENTITY_VERIFICATION &&
    isAuthenticated &&
    !emailVerified &&
    !phoneVerified
  ) {
    console.log('AuthGuard: User authenticated but not verified', { pathname, emailVerified, phoneVerified });

    if (pathname !== requestedLocation) {
      setRequestedLocation(pathname);
    }
    console.log('AuthGuard: Redirecting to verification page');
    return <PageVerifyWhatsApp />;
  }


  // If user is authenticated and verified, or on registration page, allow access
  if (requestedLocation && pathname !== requestedLocation ) {
    setRequestedLocation(null);
    return <Navigate to={requestedLocation} />;
  }

  return <>{children}</>;
}
