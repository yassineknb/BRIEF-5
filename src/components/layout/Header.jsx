import { useState } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated } = useSelector((state) => state.auth || {});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAdmin = !!(user?.isAdmin || user?.role === 'Admin');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const linkBase =
    'text-gray-700 hover:text-blue-hero font-medium transition-colors duration-200';

  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold">
              <span className="text-blue-hero">Morocco</span>
              <span className="text-gray-900">Hub</span>
            </span>
          </Link>

          {/* Navigation Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            <NavLink to="/" end className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>Accueil</NavLink>
            <NavLink to="/events" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>Événements</NavLink>
            <NavLink to="/startups" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>Startups</NavLink>
            <NavLink to="/forum" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>Discussions</NavLink>

            {isAdmin && (
              <NavLink to="/dashboard" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>
                Dashboard
              </NavLink>
            )}

            {isAuthenticated ? (
              <div className="flex items-center space-x-6">
                <NavLink to="/my-events" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>
                  Mes événements
                </NavLink>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-hero rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="text-gray-700 text-sm font-medium">{user?.name || 'Utilisateur'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <NavLink to="/login" className={({isActive}) => `${linkBase} ${isActive ? 'text-blue-600' : ''}`}>Connexion</NavLink>
                <Link
                  to="/register"
                  className="bg-blue-hero text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-600 transition-all duration-200 shadow-sm"
                >
                  S'inscrire
                </Link>
              </div>
            )}
          </div>

          {/* Menu mobile */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 hover:text-blue-hero p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={
                    isMobileMenuOpen
                      ? 'M6 18L18 6M6 6l12 12'
                      : 'M4 6h16M4 12h16M4 18h16'
                  }
                />
              </svg>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-2">
            <Link
              to="/"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Accueil
            </Link>
            <Link
              to="/events"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Événements
            </Link>
            <Link
              to="/startups"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Startups
            </Link>
            <Link
              to="/forum"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Discussions
            </Link>

            {isAdmin && (
              <Link
                to="/dashboard"
                className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link
                  to="/my-events"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Mes événements
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-hero rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="block mx-4 mb-2 px-4 py-2 bg-blue-hero text-white rounded-lg text-center font-medium hover:bg-blue-600 transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
