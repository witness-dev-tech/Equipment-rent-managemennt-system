import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Users, 
  Wrench, 
  FileText, 
  LogOut, 
  LogIn, 
  Layers 
} from 'lucide-react';
import API from '../api/axiosConfig'; // Adjust this path to match your Axios setup file

const Navbar = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  
  // Quick checks (Switch this to context or global state tracking if you expand auth hooks)
  const loggedIn = localStorage.getItem('loggedIn');

  const handleLogout = async () => {
    try {
      // 1. Destroys the active session safely inside MySQL database
      await API.post('/users/logout');
    } catch (err) {
      console.error('Logout request failed:', err.message);
    } finally {
      // 2. Clear state and clear view regardless of backend response
      localStorage.removeItem('loggedIn');
      localStorage.removeItem('username');
      setIsOpen(false);
      navigate('/login');
    }
  };

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="bg-blue-600 text-white shadow-lg relative z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Brand Logo */}
        <Link to="/" className="text-xl font-bold flex items-center space-x-2">
          <Layers className="w-6 h-6" />
          <span>ERMS</span>
        </Link>

        {/* Desktop View Menu Items */}
        <div className="hidden md:flex space-x-6 items-center">
          {loggedIn ? (
            <>
              <Link to="/clients" className="hover:text-blue-200 transition-colors flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>Clients</span>
              </Link>
              <Link to="/equipment" className="hover:text-blue-200 transition-colors flex items-center space-x-1">
                <Wrench className="w-4 h-4" />
                <span>Equipment</span>
              </Link>
              <Link to="/rentals" className="hover:text-blue-200 transition-colors flex items-center space-x-1">
                <Layers className="w-4 h-4" />
                <span>Rentals</span>
              </Link>
              <Link to="/reports" className="hover:text-blue-200 transition-colors flex items-center space-x-1">
                <FileText className="w-4 h-4" />
                <span>Reports</span>
              </Link>
              <button 
                onClick={handleLogout} 
                className="bg-red-500 hover:bg-red-600 transition-colors px-3 py-1.5 rounded flex items-center space-x-1 text-sm font-medium shadow-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="hover:text-blue-200 transition-colors flex items-center space-x-1">
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* Hamburger Icon button for Mobile view layouts */}
        <div className="md:hidden flex items-center">
          <button 
            onClick={toggleMenu} 
            className="p-1 focus:outline-none hover:bg-blue-700 rounded transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu Overlays */}
      {isOpen && (
        <div className="md:hidden bg-blue-700 border-t border-blue-500 px-4 pt-2 pb-4 space-y-3 absolute top-full left-0 w-full shadow-inner animate-fade-in">
          {loggedIn ? (
            <>
              <Link 
                to="/clients" 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-blue-800 p-2 rounded flex items-center space-x-3 transition-colors"
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Clients</span>
              </Link>
              <Link 
                to="/equipment" 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-blue-800 p-2 rounded flex items-center space-x-3 transition-colors"
              >
                <Wrench className="w-5 h-5" />
                <span className="font-medium">Equipment</span>
              </Link>
              <Link 
                to="/rentals" 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-blue-800 p-2 rounded flex items-center space-x-3 transition-colors"
              >
                <Layers className="w-5 h-5" />
                <span className="font-medium">Rentals</span>
              </Link>
              <Link 
                to="/reports" 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-blue-800 p-2 rounded flex items-center space-x-3 transition-colors"
              >
                <FileText className="w-5 h-5" />
                <span className="font-medium">Reports</span>
              </Link>
              <div className="pt-2 border-t border-blue-600">
                <button 
                  onClick={handleLogout} 
                  className="w-full bg-red-500 hover:bg-red-600 p-2.5 rounded flex items-center justify-center space-x-2 transition-colors font-medium text-sm shadow-sm"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <Link 
              to="/login" 
              onClick={() => setIsOpen(false)} 
              className="hover:bg-blue-800 p-2 rounded flex items-center space-x-3 transition-colors"
            >
              <LogIn className="w-5 h-5" />
              <span className="font-medium">Login</span>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;