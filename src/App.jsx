import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Home from './pages/Home';
import Events from './pages/Events';
import Dashboard from './pages/Dashboard';
import Forum from './pages/Forum';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import MyEvents from './pages/MyEvents';
import Startups from './pages/Startups';
import Users from './pages/Users';
import Categories from './pages/Categories';

// Route protégée (admin si admin=true)
function ProtectedRoute({ children, admin = false }) {
  const { user } = useSelector((state) => state.auth || {});
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (admin && !user.isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="App">
      {/* Notifications globales */}
      <ToastContainer position="top-right" autoClose={2500} theme="colored" />

      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protégées (auth requise) */}
        <Route
          path="/startups"
          element={
            <ProtectedRoute>
              <Startups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-events"
          element={
            <ProtectedRoute>
              <MyEvents />
            </ProtectedRoute>
          }
        />

        {/* Admin protégée */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute admin>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute admin>
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute admin>
              <Categories />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="flex items-center justify-center min-h-screen text-2xl">
              404: Page Not Found
            </div>
          }
        />
      </Routes>
    </div>
  );
}
