import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiGrid,
  FiRadio,
  FiUsers,
  FiUser,
  FiAward,
  FiMonitor,
  FiMenu,
  FiX,
  FiBell,
  FiPauseCircle,
} from "react-icons/fi";

const navItems = [
  { path: "/", label: "Dashboard", icon: FiGrid },
  { path: "/matches", label: "Matches", icon: FiRadio },
  { path: "/teams", label: "Teams", icon: FiUsers },
  { path: "/players", label: "Players", icon: FiUser },
  { path: "/tournaments", label: "Tournaments", icon: FiAward },
  { path: "/overlays", label: "OBS Overlays", icon: FiMonitor },
];

export default function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  return (
    <div className='min-h-screen bg-gray-950'>
      {/* Sidebar */}
      <motion.aside
        initial={{ width: sidebarOpen ? 280 : 80 }}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className='fixed left-0 top-0 h-full bg-gray-900/95 backdrop-blur-md border-r border-gray-800 z-50'
      >
        <div className='flex flex-col h-full'>
          {/* Logo */}
          <div className='flex items-center justify-between p-5 border-b border-gray-800'>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className='flex items-center space-x-2'
              >
                <div className='w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg'></div>
                <span className='font-display text-xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text'>
                  Cricket Live
                </span>
              </motion.div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className='p-2 rounded-lg hover:bg-gray-800 transition-colors'
            >
              {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className='flex-1 py-6'>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    className={`flex items-center space-x-3 px-5 py-3 mx-3 rounded-xl transition-all ${
                      isActive
                        ? "bg-blue-600/20 text-blue-500 border-l-4 border-blue-500"
                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                    }`}
                  >
                    <Icon size={20} />
                    {sidebarOpen && (
                      <span className='font-medium'>{item.label}</span>
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className='p-5 border-t border-gray-800'>
            {sidebarOpen ? (
              <div className='flex items-center space-x-3'>
                <FiPauseCircle size={32} className='text-gray-400' />
                <div>
                  <p className='text-sm font-medium'>Admin User</p>
                  <p className='text-xs text-gray-500'>Broadcast Operator</p>
                </div>
              </div>
            ) : (
              <FiUserCircle size={32} className='text-gray-400 mx-auto' />
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main
        className='transition-all duration-300'
        style={{ marginLeft: sidebarOpen ? 280 : 80 }}
      >
        {/* Header */}
        <header className='sticky top-0 z-40 bg-gray-950/80 backdrop-blur-md border-b border-gray-800 px-6 py-4'>
          <div className='flex justify-between items-center'>
            <div>
              <h1 className='text-2xl font-display font-bold text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text'>
                {navItems.find((item) => item.path === location.pathname)
                  ?.label || "Dashboard"}
              </h1>
              <p className='text-sm text-gray-400 mt-1'>
                Professional Cricket Broadcast Control System
              </p>
            </div>
            <div className='flex items-center space-x-4'>
              <button className='p-2 rounded-lg hover:bg-gray-800 transition-colors relative'>
                <FiBell size={20} />
                <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full'></span>
              </button>
              <div className='flex items-center space-x-2 px-3 py-1.5 bg-gray-800 rounded-full'>
                <div className='w-2 h-2 bg-green-500 rounded-full animate-pulse'></div>
                <span className='text-xs'>Live Sync Active</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className='p-6'>{children}</div>
      </main>
    </div>
  );
}
