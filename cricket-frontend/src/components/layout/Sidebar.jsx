import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiHome,
  FiCalendar,
  FiUsers,
  FiUser,
  FiTrophy,
  FiTv,
  FiMenu,
  FiX,
  FiActivity,
} from "react-icons/fi";

const menuItems = [
  { path: "/", label: "Dashboard", icon: FiHome },
  { path: "/matches", label: "Matches", icon: FiCalendar },
  { path: "/teams", label: "Teams", icon: FiUsers },
  { path: "/players", label: "Players", icon: FiUser },
  { path: "/tournaments", label: "Tournaments", icon: FiTrophy },
  { path: "/control-panel", label: "Live Control", icon: FiActivity },
  { path: "/overlays", label: "Overlays", icon: FiTv },
];

export const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 80 : 280 }}
      className='fixed left-0 top-0 h-screen bg-sport-darker border-r border-sport-border z-30 overflow-hidden'
    >
      <div className='flex flex-col h-full'>
        <div className='p-4 border-b border-sport-border flex justify-between items-center'>
          {!isCollapsed && (
            <h1 className='text-xl font-bold bg-gradient-to-r from-sport-accent to-sport-accent2 bg-clip-text text-transparent'>
              CRICKET SCORE
            </h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className='p-2 rounded-lg hover:bg-sport-card transition'
          >
            {isCollapsed ? <FiMenu size={20} /> : <FiX size={20} />}
          </button>
        </div>

        <nav className='flex-1 py-6'>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 mx-2 rounded-xl transition-all ${
                  isActive
                    ? "bg-sport-accent/20 text-sport-accent border-l-2 border-sport-accent"
                    : "text-slate-400 hover:bg-sport-card hover:text-white"
                }`
              }
            >
              <item.icon size={20} />
              {!isCollapsed && (
                <span className='text-sm font-medium'>{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </motion.aside>
  );
};
