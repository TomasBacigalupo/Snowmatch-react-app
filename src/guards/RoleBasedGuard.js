import PropTypes from 'prop-types';
import useAuth from 'src/hooks/useAuth';
import { useDispatch, useSelector } from 'src/redux/store';
import { setRequestedRoute } from 'src/redux/slices/config';
import { Navigate, useLocation } from 'react-router';
import LoadingScreen from 'src/components/LoadingScreen';
import { PATH_AUTH } from 'src/routes/paths';
import { canAccessDashboardPath, roleHomePath } from 'src/utils/roleAccess';

// ----------------------------------------------------------------------

RoleBasedGuard.propTypes = {
  accessibleRoles: PropTypes.array, // Example ['admin', 'leader']
  children: PropTypes.node
};

const useCurrentRole = () => {
  const { user } = useAuth()
  const role = user?.role ? user.role : 'GUEST';
  return role;
};

export default function RoleBasedGuard({ accessibleRoles, children }) {
  const { isAuthenticated, isStudent, isTeacher, user, isInitialized } = useAuth()
  const currentRole = useCurrentRole();
  const dispatch = useDispatch()
  const { requestedRoute } = useSelector (state => state.config)
  const { pathname } = useLocation()

  if (!isInitialized) {
    return <LoadingScreen isDashboard={pathname.startsWith('/dashboard')} />;
  }

  if (isAuthenticated && requestedRoute !== null) {
    const to = requestedRoute
    dispatch(setRequestedRoute(null))
    return <Navigate to={to} />
  }
  

  if (!accessibleRoles.includes(currentRole)) { 
    if (isStudent) {
      return <Navigate to={'/'} />
    }

    if (isTeacher) {
      // Check if teacher has empty resorts and redirect to teacher details stepper
      if (user && !user.resorts && (!user.resorts || user.resorts.length === 0)) {
        return <Navigate to={PATH_AUTH.teacherDetails} />
      }
    }
    return <Navigate to={roleHomePath(user)} replace />
  }

  if (pathname.startsWith('/dashboard') && !canAccessDashboardPath(user, pathname)) {
    return <Navigate to={roleHomePath(user)} replace />
  }

  if (isTeacher) {
    // Check if teacher has all required information fields
    const hasRequiredInfo = user && 
      user.information && 
      user.description && 
      user.sports && user.sports.length > 0 &&
      user.languages && user.languages.length > 0 &&
      user.resorts && user.resorts.length > 0;
    
    if (!hasRequiredInfo) {
      return <Navigate to={PATH_AUTH.teacherDetails} />
    }
  }

  if (isStudent) {
    // Check if student has all required information fields
    const hasRequiredInfo = user && 
      user.studentLevel && 
      user.studentGoal && 
      user.sports && user.sports.length > 0 &&
      user.resortsEnum && user.resortsEnum.length > 0 &&
      user.howToLearn;
    
    if (!hasRequiredInfo) {
      return <Navigate to={PATH_AUTH.guestDetails} />
    }
  }

  return <>{children}</>;
}
