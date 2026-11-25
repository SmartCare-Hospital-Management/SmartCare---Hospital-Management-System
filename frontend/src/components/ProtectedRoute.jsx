// Only logged-in users (with the right role) may open the page
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';

export default function ProtectedRoute({ module, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (module && !can(user, module, 'view')) {
    return (
      <div className="page">
        <div className="card access-denied">
          <h2>Access denied</h2>
          <p className="muted">Your role does not have permission to open this page.</p>
        </div>
      </div>
    );
  }
  return children;
}
