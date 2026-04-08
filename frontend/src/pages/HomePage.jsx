import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, Hand, MessageSquare, Trophy, Flame, 
  ChevronRight, Star, Zap, Shield, ArrowRight,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import AuthModal from '../components/AuthModal';

const features = [
  {
    icon: BookOpen,
    title: "A–Z Alphabets",
    description: "Learn all 26 ISL hand signs with step-by-step guidance",
    color: "#6366f1",
    link: "/alphabets",
    level: "alphabets"
  },
  {
    icon: Hand,
    title: "Words",
    description: "Master common words through direct gestures & spelling",
    color: "#a855f7",
    link: "/words",
    level: "words"
  },
  {
    icon: MessageSquare,
    title: "Sentences",
    description: "Build full sentences step by step with guided practice",
    color: "#ec4899",
    link: "/sentences",
    level: "sentences"
  }
];

const stats = [
  { icon: Zap, label: "Real-Time", value: "Hand Tracking" },
  { icon: Star, label: "3D", value: "Hand Instructor" },
  { icon: Shield, label: "100%", value: "Free & Local" },
];

export default function HomePage() {
  const { user, points, streak, completedAlphabets, unlockedLevels } = useApp();
  const [showAuth, setShowAuth] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-grid relative overflow-hidden">
      {/* Ambient glows */}
      <div className="bg-glow animate-pulse-glow" style={{ top: '-200px', left: '-100px', background: '#6366f1' }} />
      <div className="bg-glow animate-pulse-glow" style={{ top: '200px', right: '-200px', background: '#a855f7' }} />
      <div className="bg-glow animate-pulse-glow" style={{ bottom: '-200px', left: '30%', background: '#ec4899' }} />

      <div className="max-w-7xl mx-auto px-4 pb-20">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center pt-16 pb-20"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8"
          >
            <Zap size={14} />
            AI-Powered ISL Learning
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight">
            <span className="text-white">Learn </span>
            <span className="gradient-text">Sign Language</span>
            <br />
            <span className="text-white">The Smart Way</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Master Indian Sign Language with real-time hand tracking, 
            3D animated guides, and instant feedback — completely free.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/alphabets" className="btn-primary text-base px-8 py-3.5">
              Start Learning
              <ArrowRight size={18} />
            </Link>
            {!user && (
              <button
                onClick={() => setShowAuth(true)}
                className="btn-secondary text-base px-8 py-3.5"
              >
                Sign In to Track Progress
              </button>
            )}
          </div>
        </motion.section>

        {/* Quick stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16"
        >
          {stats.map(({ icon: Icon, label, value }) => (
            <motion.div
              key={label}
              variants={itemVariants}
              className="glass-card p-6 text-center"
            >
              <Icon size={24} className="text-indigo-400 mx-auto mb-3" />
              <div className="text-white font-bold text-lg">{value}</div>
              <div className="text-gray-500 text-sm">{label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Learning Levels */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              Learning Pathway
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto">
              Progress through three levels — alphabets, words, and sentences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, color, link, level }, index) => {
              const isUnlocked = unlockedLevels.includes(level);
              return (
                <motion.div key={title} variants={itemVariants}>
                  {isUnlocked ? (
                    <Link to={link} className="block no-underline">
                      <div className="glass-card p-8 h-full relative group">
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
                          style={{ background: `${color}20` }}
                        >
                          <Icon size={24} style={{ color }} />
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                            Level {index + 1}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                          {description}
                        </p>

                        <div className="flex items-center text-sm font-medium group-hover:gap-3 gap-2 transition-all" style={{ color }}>
                          Start Learning
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    </Link>
                  ) : (
                    <div className="glass-card p-8 h-full opacity-50 relative">
                      <div className="absolute top-4 right-4">
                        <Lock size={16} className="text-gray-500" />
                      </div>
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
                        style={{ background: `${color}10` }}
                      >
                        <Icon size={24} style={{ color: '#666' }} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600 block mb-2">
                        Level {index + 1} — Locked
                      </span>
                      <h3 className="text-xl font-bold text-gray-500 mb-2">{title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {level === 'words'
                          ? 'Complete 10 alphabets to unlock'
                          : 'Complete 5 words to unlock'}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* User Progress */}
        {user && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-8 mb-16"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">
                  Welcome back, {user.username}! 👋
                </h3>
                <p className="text-gray-400 text-sm">
                  You've completed {completedAlphabets.length}/26 alphabets
                </p>
                <div className="progress-bar mt-3 w-64">
                  <div
                    className="progress-fill"
                    style={{ width: `${(completedAlphabets.length / 26) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="flex items-center gap-1.5 text-amber-400 mb-1">
                    <Trophy size={20} />
                    <span className="text-2xl font-bold">{points}</span>
                  </div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Points</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-1.5 text-orange-400 mb-1">
                    <Flame size={20} />
                    <span className="text-2xl font-bold">{streak}</span>
                  </div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Streak</span>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* How it works */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-10">
            How It Works
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {[
              { emoji: "📖", title: "Learn", desc: "Study the ISL hand sign" },
              { emoji: "🤖", title: "Watch 3D", desc: "See animated 3D demo" },
              { emoji: "📷", title: "Practice", desc: "Use webcam to practice" },
              { emoji: "✅", title: "Master", desc: "Get real-time feedback" },
            ].map(({ emoji, title, desc }, i) => (
              <motion.div key={title} variants={itemVariants} className="glass-card p-6">
                <div className="text-4xl mb-4">{emoji}</div>
                <div className="text-white font-semibold mb-1">{title}</div>
                <div className="text-gray-400 text-sm">{desc}</div>
                {i < 3 && (
                  <ChevronRight size={16} className="text-gray-600 mx-auto mt-4 hidden sm:block" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
