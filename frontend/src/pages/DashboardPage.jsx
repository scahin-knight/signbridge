import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, Flame, BookOpen, Hand, MessageSquare,
  TrendingUp, Star, RotateCcw, ChevronRight, Award
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardPage() {
  const {
    user, points, streak, completedAlphabets, completedWords,
    completedSentences, unlockedLevels, resetProgress
  } = useApp();

  const totalProgress = (
    (completedAlphabets.length / 26) * 40 +
    (completedWords.length / 10) * 30 +
    (completedSentences.length / 5) * 30
  );

  const getLevel = () => {
    if (points >= 500) return { name: 'Master', color: '#f59e0b', icon: '👑' };
    if (points >= 200) return { name: 'Advanced', color: '#a855f7', icon: '🏆' };
    if (points >= 50) return { name: 'Intermediate', color: '#6366f1', icon: '⭐' };
    return { name: 'Beginner', color: '#22c55e', icon: '🌱' };
  };

  const level = getLevel();

  const statsCards = [
    {
      icon: Trophy,
      label: 'Total Points',
      value: points,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.1)'
    },
    {
      icon: Flame,
      label: 'Current Streak',
      value: streak,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.1)'
    },
    {
      icon: BookOpen,
      label: 'Alphabets',
      value: `${completedAlphabets.length}/26`,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)'
    },
    {
      icon: Hand,
      label: 'Words',
      value: `${completedWords.length}/10`,
      color: '#a855f7',
      bg: 'rgba(168, 85, 247, 0.1)'
    },
    {
      icon: MessageSquare,
      label: 'Sentences',
      value: `${completedSentences.length}/5`,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)'
    },
    {
      icon: TrendingUp,
      label: 'Overall Progress',
      value: `${Math.round(totalProgress)}%`,
      color: '#22c55e',
      bg: 'rgba(34, 197, 94, 0.1)'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-grid relative">
      <div className="bg-glow animate-pulse-glow" style={{ top: '-100px', left: '30%', background: '#6366f1' }} />

      <div className="max-w-6xl mx-auto px-4 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-8 pb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-gray-300 no-underline text-gray-500">Home</Link>
            <ChevronRight size={14} />
            <span className="text-indigo-400">Dashboard</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Your <span className="gradient-text">Dashboard</span>
          </h1>
        </motion.div>

        {/* User & Level */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8"
        >
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center text-4xl">
              {level.icon}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-white">{user?.username || 'Learner'}</h2>
              <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
                <Award size={16} style={{ color: level.color }} />
                <span className="text-sm font-medium" style={{ color: level.color }}>{level.name} Level</span>
              </div>

              {/* Overall progress bar */}
              <div className="mt-4 max-w-md">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Overall Progress</span>
                  <span>{Math.round(totalProgress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${totalProgress}%` }} />
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Reset all progress? This cannot be undone.')) {
                  resetProgress();
                }
              }}
              className="btn-secondary text-xs py-2 px-3 text-red-400 border-red-500/20 hover:bg-red-500/10"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8"
        >
          {statsCards.map(({ icon: Icon, label, value, color, bg }) => (
            <motion.div key={label} variants={itemVariants} className="glass-card p-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-gray-500 text-sm">{label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Completed Alphabets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-8 mb-8"
        >
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <BookOpen size={18} className="text-indigo-400" />
            Alphabet Progress
          </h3>
          <div className="flex flex-wrap gap-2">
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
              <div
                key={l}
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                  completedAlphabets.includes(l)
                    ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                    : 'bg-white/[0.03] text-gray-600 border border-white/5'
                }`}
              >
                {l}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Unlocked Levels */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-8"
        >
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Star size={18} className="text-yellow-400" />
            Unlocked Levels
          </h3>
          <div className="space-y-3">
            {[
              { key: 'alphabets', label: 'Alphabets', icon: BookOpen, link: '/alphabets', color: '#6366f1' },
              { key: 'words', label: 'Words', icon: Hand, link: '/words', color: '#a855f7' },
              { key: 'sentences', label: 'Sentences', icon: MessageSquare, link: '/sentences', color: '#ec4899' },
            ].map(({ key, label, icon: Icon, link, color }) => {
              const unlocked = unlockedLevels.includes(key);
              return (
                <div key={key} className={`flex items-center justify-between p-4 rounded-xl ${
                  unlocked ? 'bg-white/[0.03]' : 'bg-white/[0.01] opacity-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                      <Icon size={16} style={{ color }} />
                    </div>
                    <span className={`font-medium ${unlocked ? 'text-white' : 'text-gray-500'}`}>{label}</span>
                  </div>
                  {unlocked ? (
                    <Link to={link} className="text-xs font-medium no-underline" style={{ color }}>
                      Continue →
                    </Link>
                  ) : (
                    <span className="text-xs text-gray-600">🔒 Locked</span>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
