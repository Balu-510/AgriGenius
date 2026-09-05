import { createContext, useReducer, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

const initialState = {
  user: JSON.parse(localStorage.getItem('agriGeniusUser')) || null,
  loading: false,
  error: null,
};

// Reducer pattern keeps all state transitions explicit and predictable -
// a common interview talking point vs. scattering setState calls.
function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, user: action.payload, error: null };
    case 'AUTH_FAIL':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...state, user: null, error: null };
    default:
      return state;
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Keep localStorage in sync whenever the user object changes, so a
  // page refresh doesn't log the user out.
  useEffect(() => {
    if (state.user) {
      localStorage.setItem('agriGeniusUser', JSON.stringify(state.user));
    } else {
      localStorage.removeItem('agriGeniusUser');
    }
  }, [state.user]);

  const register = async (formData) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post('/auth/register', formData);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.data });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: message });
      return { success: false, message };
    }
  };

  const login = async (formData) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await api.post('/auth/login', formData);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.data });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: message });
      return { success: false, message };
    }
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
