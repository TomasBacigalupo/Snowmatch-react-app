import { Navigate } from 'react-router-dom';
import LoadingScreen from '../components/LoadingScreen';
import useAuth from '../hooks/useAuth';
import { roleHomePath } from '../utils/roleAccess';

export default function RoleHomeRedirect() {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  return <Navigate to={roleHomePath(user)} replace />;
}
