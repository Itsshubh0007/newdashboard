import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Heart, Menu, X, LogOut, User, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const Layout: React.FC = () => {
  const { user, userProfile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Close mobile menu when user changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [user]);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      setMobileMenuOpen(false);
      
      // Show loading toast
      const loadingToast = toast.loading('Signing out...');
      
      await signOut();
      
      // Dismiss loading toast and show success
      toast.dismiss(loadingToast);
      toast.success('Signed out successfully');
      
      // Navigate to home page
      navigate('/');
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Error signing out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  const getDashboardPath = () => {
    if (!userProfile) return '/dashboard';
    
    switch (userProfile.role) {
      case 'donor':
        return '/donor-dashboard';
      case 'patient':
        return '/patient-dashboard';
      case 'doctor':
        return '/doctor-dashboard';
      case 'admin':
        return '/admin-dashboard';
      case 'hospital':
        return '/hospital-dashboard';
      default:
        return '/dashboard';
    }
  };

  const publicNavItems = [
    { name: 'Awareness Hub', path: '/awareness' },
    { name: 'Hospital Map', path: '/hospitals' },
    { name: 'Blood Shortage', path: '/blood-shortage' },
    { name: 'Quiz Game', path: '/quiz' },
    { name: 'Impact Stories', path: '/stories' },
    { name: 'Help Wall', path: '/help' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-sm shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-red-500" />
              <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
                MediConnect
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {publicNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="text-gray-700 hover:text-red-500 transition-colors duration-200 font-medium"
                >
                  {item.name}
                </Link>
              ))}
            </div>
                    <span className="hidden sm:block">{userProfile?.full_name || 'User'}</span>
            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-500"></div>
                  <span className="text-sm text-gray-600">Loading...</span>
                </div>
              ) : user ? (
                <>
                  <Link
                    to={getDashboardPath()}
                    className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200 font-medium"
                  >
                    Dashboard
                  </Link>
                  <div className="relative group">
                    <button className="flex items-center space-x-2 text-gray-700 hover:text-red-500 transition-colors">
                      <User className="h-5 w-5" />
                      <span className="hidden sm:block">{userProfile?.full_name || user.email?.split('@')[0] || 'User'}</span>
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Profile Settings
                      </Link>
                      <button
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <LogOut className="h-4 w-4 inline mr-2" />
                        {signingOut ? 'Signing Out...' : 'Sign Out'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/signin"
                    className="text-gray-700 hover:text-red-500 transition-colors font-medium"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200 font-medium"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-gray-700 hover:text-red-500 transition-colors"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              {publicNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block py-2 text-gray-700 hover:text-red-500 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              
              {user && (
                <div className="border-t border-gray-200 mt-4 pt-4">
                  <Link
                    to={getDashboardPath()}
                    className="block py-2 text-gray-700 hover:text-red-500 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="block w-full text-left py-2 text-gray-700 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    {signingOut ? 'Signing Out...' : 'Sign Out'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-6 w-6 text-red-500" />
                <span className="text-xl font-bold">MediConnect</span>
              </div>
              <p className="text-gray-400">
                Connecting hearts, saving lives through technology and compassion.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Donors</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/donor-dashboard" className="hover:text-white transition-colors">Donation History</Link></li>
                <li><Link to="/awareness" className="hover:text-white transition-colors">Learn More</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Patients</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/patient-dashboard" className="hover:text-white transition-colors">Health Journal</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">Get Help</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Emergency</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/blood-shortage" className="hover:text-white transition-colors">Blood Shortage</Link></li>
                <li><Link to="/hospitals" className="hover:text-white transition-colors">Nearby Hospitals</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 MediConnect. All rights reserved. Made with ❤️ for humanity.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;