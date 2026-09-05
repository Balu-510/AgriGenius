import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// Guards a route: renders children if a user is logged in,
// otherwise redirects to /login. Wrap protected pages with this
// in App.jsx: <PrivateRoute><Dashboard /></PrivateRoute>
export default function PrivateRoute({ children }) {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" replace />;
}
