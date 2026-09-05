import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Advisor from './pages/Advisor';
import CropRecommendation from './pages/CropRecommendation';
import Marketplace from './pages/Marketplace';
import AddProduct from './pages/AddProduct';
import Community from './pages/Community';
import Profile from './pages/Profile';

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/community" element={<Community />} />

          {/* Protected routes - require a logged-in user */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/advisor"
            element={
              <PrivateRoute>
                <Advisor />
              </PrivateRoute>
            }
          />
          <Route
            path="/crop-recommendation"
            element={
              <PrivateRoute>
                <CropRecommendation />
              </PrivateRoute>
            }
          />
          <Route
            path="/marketplace/new"
            element={
              <PrivateRoute>
                <AddProduct />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
