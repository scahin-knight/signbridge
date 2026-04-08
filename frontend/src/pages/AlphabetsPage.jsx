import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ChevronRight } from 'lucide-react';
import gestureData from '../utils/gestureData';
import { useApp } from '../context/AppContext';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AlphabetsPage() {
  const { completedAlphabets } = useApp();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.02 }
    }
  };

  const itemVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-grid relative">
      <div className="bg-glow animate-pulse-glow" style={{ top: '-100px', right: '-100px', background: '#6366f1' }} />

      <div className="max-w-6xl mx-auto px-4 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-8 pb-10"
        >
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-gray-300 no-underline text-gray-500">Home</Link>
            <ChevronRight size={14} />
            <span className="text-indigo-400">Alphabets</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            ISL <span className="gradient-text">Alphabets</span>
          </h1>
          <p className="text-gray-400 max-w-xl">
            Learn all 26 Indian Sign Language hand signs. 
            Tap any letter to see the guide and practice with your camera.
          </p>

          <div className="mt-4 flex items-center gap-4">
            <div className="progress-bar w-48">
              <div
                className="progress-fill"
                style={{ width: `${(completedAlphabets.length / 26) * 100}%` }}
              />
            </div>
            <span className="text-sm text-gray-400">
              {completedAlphabets.length}/26 completed
            </span>
          </div>
        </motion.div>

        {/* Letter Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 gap-3"
        >
          {alphabet.map((letter) => {
            const isCompleted = completedAlphabets.includes(letter);
            return (
              <motion.div
                key={letter}
                variants={itemVariants}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  onClick={() => navigate(`/practice/${letter}`)}
                  className={`letter-card w-full glass-card relative ${
                    isCompleted ? 'border-green-500/30' : ''
                  }`}
                  style={{ background: isCompleted ? 'rgba(34, 197, 94, 0.05)' : undefined }}
                >
                  {isCompleted && (
                    <div className="absolute top-2 right-2">
                      <Check size={14} className="text-green-500" />
                    </div>
                  )}
                  <span className={`text-2xl font-bold ${isCompleted ? 'text-green-400' : 'text-white'}`}>
                    {letter}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 truncate px-1">
                    {gestureData[letter]?.instruction?.split('.')[0]?.split(',')[0]?.substring(0, 20)}
                  </span>
                </button>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Quick Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-10 glass-card p-6 text-center"
        >
          <p className="text-gray-400 text-sm">
            💡 Tap a letter → see the ISL sign → practice with your camera → get instant feedback
          </p>
        </motion.div>
      </div>
    </div>
  );
}
