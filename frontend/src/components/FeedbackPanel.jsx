import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle } from 'lucide-react';
import { getAccuracyMessage } from '../utils/handDetection';

function AccuracyRing({ accuracy }) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (accuracy / 100) * circumference;

  const getColor = () => {
    if (accuracy >= 80) return '#22c55e';
    if (accuracy >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="120" height="120" className="accuracy-ring">
        {/* Background ring */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="8"
        />
        {/* Progress ring */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: `drop-shadow(0 0 6px ${getColor()}40)` }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold" style={{ color: getColor() }}>
          {Math.round(accuracy)}%
        </div>
        <div className="text-[10px] text-gray-500 uppercase tracking-wider">accuracy</div>
      </div>
    </div>
  );
}

function FingerStatus({ name, isCorrect }) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
        isCorrect ? 'finger-correct' : 'finger-incorrect'
      }`}
    >
      {isCorrect ? (
        <Check size={14} className="text-green-500" />
      ) : (
        <X size={14} className="text-red-500" />
      )}
      <span className="capitalize">{name}</span>
    </motion.div>
  );
}

export default function FeedbackPanel({ matches, accuracy, feedback }) {
  if (!matches || Object.keys(matches).length === 0) {
    return (
      <div className="glass-card p-6 text-center">
        <div className="text-4xl mb-3">🤚</div>
        <p className="text-gray-400 text-sm">
          Show your hand to the camera to start practicing
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 space-y-5">
      {/* Accuracy */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold text-lg mb-1">
            {getAccuracyMessage(accuracy)}
          </h3>
          <p className="text-gray-400 text-sm">
            {accuracy === 100
              ? "You nailed it!"
              : `${feedback.length} finger${feedback.length !== 1 ? 's' : ''} to adjust`}
          </p>
        </div>
        <AccuracyRing accuracy={accuracy} />
      </div>

      {/* Finger statuses */}
      <div className="grid grid-cols-5 gap-2">
        {Object.entries(matches).map(([finger, isCorrect]) => (
          <FingerStatus key={finger} name={finger} isCorrect={isCorrect} />
        ))}
      </div>

      {/* Feedback messages */}
      <AnimatePresence mode="wait">
        {feedback.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-2"
          >
            {feedback.map((msg, i) => (
              <motion.div
                key={msg}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2 text-sm text-amber-300/80 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2"
              >
                <AlertCircle size={14} className="shrink-0" />
                {msg}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {accuracy === 100 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center py-3"
        >
          <div className="text-5xl">🎉</div>
        </motion.div>
      )}
    </div>
  );
}
