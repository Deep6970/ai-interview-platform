import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, Sparkles, LogOut, ArrowRight, User } from 'lucide-react';

const Navbar = ({ toggleSidebar, isDashboard = false }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left Side: Brand Logo or Menu Toggle */}
        <div className="flex items-center gap-4">
          {isDashboard && (
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800/40"
              aria-label="Toggle menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          )}
          
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-teal-400">
              PrepAI
            </span>
          </Link>
        </div>

        {/* Right Side: Conditional User Profile / Guest CTA */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Dashboard redirection shortcut */}
              {!isDashboard && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="hidden sm:flex items-center gap-1 text-sm bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-3.5 py-1.5 rounded-lg hover:bg-indigo-600 hover:text-white transition-all font-medium"
                >
                  Dashboard
                </button>
              )}
              
              {/* Profile Meta Display */}
              <div className="flex items-center gap-2 bg-slate-800/40 border border-slate-800 px-3 py-1.5 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-300">
                  {user?.name.split(' ')[0]}
                </span>
              </div>
              
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-300 hover:text-slate-100 px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="flex items-center gap-1.5 text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 active:scale-95"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
