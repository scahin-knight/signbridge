import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, BookOpen, Hand, MessageSquare, BarChart3, 
  Menu, X, Trophy, Flame, LogOut, User
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/alphabets', label: 'Alphabets', icon: BookOpen },
  { path: '/words', label: 'Words', icon: Hand },
  { path: '/sentences', label: 'Sentences', icon: MessageSquare },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
];

export default function Navbar() {
  const location = useLocation();
  const { points, streak, user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="glass flex items-center justify-between px-6 py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 no-underline">
              <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-white font-bold text-xl tracking-tight hidden sm:block">
                Sign<span className="text-purple-400">Bridge</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ path, label, icon: Icon }) => {
                const isActive = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all no-underline ${
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                );
              })}
            </div>

            {/* Stats & User */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-amber-400 text-sm font-semibold">
                  <Trophy size={15} />
                  <span>{points}</span>
                </div>
                <div className="flex items-center gap-1.5 text-orange-400 text-sm font-semibold">
                  <Flame size={15} />
                  <span>{streak}</span>
                </div>
              </div>

              {user && (
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 transition-colors bg-transparent border-none cursor-pointer text-sm"
                >
                  <LogOut size={15} />
                </button>
              )}

              {/* Mobile toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden text-gray-300 bg-transparent border-none cursor-pointer"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-20 left-4 right-4 z-50 glass p-4 md:hidden"
          >
            {navItems.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all no-underline ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              );
            })}

            <div className="flex items-center gap-4 px-4 pt-3 mt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-amber-400 text-sm font-semibold">
                <Trophy size={15} />
                <span>{points} pts</span>
              </div>
              <div className="flex items-center gap-1.5 text-orange-400 text-sm font-semibold">
                <Flame size={15} />
                <span>{streak} streak</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for fixed navbar */}
      <div className="h-20" />
    </>
  );
}
