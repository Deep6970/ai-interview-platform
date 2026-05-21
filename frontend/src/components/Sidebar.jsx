import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, History, LogOut, Sparkles, X } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      name: 'New Interview',
      path: '/setup',
      icon: <PlusCircle className="w-5 h-5" />,
    },
    {
      name: 'History',
      path: '/history',
      icon: <History className="w-5 h-5" />,
    },
  ];

  const activeClassName = 'bg-indigo-600/30 text-indigo-400 border-l-4 border-indigo-500 font-semibold';
  const inactiveClassName = 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border-l-4 border-transparent';

  return (
    <>
      {/* Mobile Sidebar Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-45 w-64 bg-slate-900/90 border-r border-slate-800 backdrop-blur-md flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 px-6 border-b border-slate-800/80 flex items-center justify-between">
            <NavLink to="/dashboard" className="flex items-center gap-2" onClick={toggleSidebar}>
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <span className="text-xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-teal-400">
                PrepAI
              </span>
            </NavLink>

            {/* Mobile close button */}
            <button
              onClick={toggleSidebar}
              className="md:hidden text-slate-400 hover:text-slate-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Meta Card */}
          <div className="p-4 mx-4 mt-6 rounded-xl bg-slate-800/35 border border-slate-800/80">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Candidate</p>
            <p className="text-sm font-semibold text-slate-200 truncate mt-1">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>

          {/* Navigation Links */}
          <nav className="mt-8 space-y-1 px-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 768) {
                    toggleSidebar();
                  }
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200 ${
                    isActive ? activeClassName : inactiveClassName
                  }`
                }
              >
                {item.icon}
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Logout Button */}
        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm rounded-lg text-red-400 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
