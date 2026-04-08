import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight, ChevronLeft, ArrowRight, Volume2, VolumeX,
  RotateCcw, Play, Pause, Eye, Camera
} from 'lucide-react';
import gestureData from '../utils/gestureData';
import { compareGesture, speak } from '../utils/handDetection';
import HandTracker from '../components/HandTracker';
import Hand3D from '../components/Hand3D';
import FeedbackPanel from '../components/FeedbackPanel';
import { useApp } from '../context/AppContext';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function PracticePage() {
  const { letter: paramLetter } = useParams();
  const navigate = useNavigate();
  const letter = (paramLetter || 'A').toUpperCase();
  const gesture = gestureData[letter];

  const { addPoints, incrementStreak, resetStreak, completeAlphabet, completedAlphabets } = useApp();

  const [matches, setMatches] = useState({});
  const [accuracy, setAccuracy] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [showHand3D, setShowHand3D] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const completedRef = useRef(false);
  const accuracyTimerRef = useRef(null);
  const highAccuracyStartRef = useRef(null);

  // Reset state when letter changes
  useEffect(() => {
    setMatches({});
    setAccuracy(0);
    setFeedback([]);
    setHasCompleted(false);
    completedRef.current = false;
    setCurrentStep(0);
    highAccuracyStartRef.current = null;
  }, [letter]);

  const handleGestureDetected = useCallback((fingerStates) => {
    const result = compareGesture(fingerStates, letter);
    setMatches(result.matches);
    setAccuracy(result.accuracy);
    setFeedback(result.feedback);

    // Track sustained accuracy for completion
    if (result.accuracy >= 80) {
      if (!highAccuracyStartRef.current) {
        highAccuracyStartRef.current = Date.now();
      } else if (Date.now() - highAccuracyStartRef.current >= 1500 && !completedRef.current) {
        // Sustained 80%+ accuracy for 1.5 seconds = completed
        completedRef.current = true;
        setHasCompleted(true);
        addPoints(10);
        incrementStreak();
        completeAlphabet(letter);

        if (voiceEnabled) {
          speak(result.accuracy === 100 ? "Perfect! Great job!" : "Good enough! Moving on!");
        }
      }
    } else {
      highAccuracyStartRef.current = null;
    }
  }, [letter, addPoints, incrementStreak, completeAlphabet, voiceEnabled]);

  const letterIndex = alphabet.indexOf(letter);
  const prevLetter = letterIndex > 0 ? alphabet[letterIndex - 1] : null;
  const nextLetter = letterIndex < 25 ? alphabet[letterIndex + 1] : null;

  if (!gesture) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Letter not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grid">
      <div className="max-w-7xl mx-auto px-4 pb-20">
        {/* Breadcrumb & Nav */}
        <div className="flex items-center justify-between pt-6 pb-6">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-gray-300 no-underline text-gray-500">Home</Link>
            <ChevronRight size={14} />
            <Link to="/alphabets" className="hover:text-gray-300 no-underline text-gray-500">Alphabets</Link>
            <ChevronRight size={14} />
            <span className="text-indigo-400 font-medium">Letter {letter}</span>
          </div>

          <div className="flex items-center gap-2">
            {prevLetter && (
              <button
                onClick={() => navigate(`/practice/${prevLetter}`)}
                className="btn-secondary py-2 px-3 text-sm"
              >
                <ChevronLeft size={14} />
                {prevLetter}
              </button>
            )}
            {nextLetter && (
              <button
                onClick={() => navigate(`/practice/${nextLetter}`)}
                className="btn-secondary py-2 px-3 text-sm"
              >
                {nextLetter}
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT — Learning Panel */}
          <div className="space-y-6">
            {/* Letter Header */}
            <motion.div
              key={letter}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-8"
            >
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-2xl gradient-bg flex items-center justify-center shrink-0">
                  <span className="text-white text-5xl font-black">{letter}</span>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-2">Letter {letter}</h2>
                  <p className="text-gray-400 text-sm leading-relaxed">{gesture.instruction}</p>

                  {hasCompleted && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-3 inline-flex items-center gap-2 text-green-400 text-sm font-medium bg-green-500/10 px-3 py-1 rounded-lg"
                    >
                      ✅ Completed! +10 points
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* 3D Hand / Instructions Toggle */}
            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setShowHand3D(true)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border-none cursor-pointer ${
                  showHand3D
                    ? 'gradient-bg text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Eye size={14} className="inline mr-1.5" />
                3D Hand Guide
              </button>
              <button
                onClick={() => setShowHand3D(false)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border-none cursor-pointer ${
                  !showHand3D
                    ? 'gradient-bg text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                Step-by-Step Guide
              </button>
            </div>

            <AnimatePresence mode="wait">
              {showHand3D ? (
                <motion.div
                  key="3d"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-card overflow-hidden"
                >
                  <Hand3D gesture={gesture} />
                  <div className="p-4 text-center text-gray-500 text-xs">
                    Drag to rotate • Shows target hand position
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="steps"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-card p-6"
                >
                  <h3 className="text-white font-semibold mb-4">Step-by-Step Instructions</h3>
                  <div className="space-y-3">
                    {gesture.steps.map((step, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          i === currentStep
                            ? 'bg-indigo-500/10 border border-indigo-500/30'
                            : 'bg-white/[0.02]'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          i === currentStep
                            ? 'gradient-bg text-white'
                            : 'bg-white/5 text-gray-500'
                        }`}>
                          {i + 1}
                        </div>
                        <span className={`text-sm ${
                          i === currentStep ? 'text-white' : 'text-gray-400'
                        }`}>
                          {step}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Finger State Summary */}
                  <div className="mt-6 grid grid-cols-5 gap-2">
                    {['thumb', 'index', 'middle', 'ring', 'pinky'].map(finger => (
                      <div
                        key={finger}
                        className={`text-center p-2 rounded-lg text-xs font-medium ${
                          gesture[finger]
                            ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        <div className="capitalize mb-0.5">{finger}</div>
                        <div>{gesture[finger] ? 'Open' : 'Fold'}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT — Practice Panel */}
          <div className="space-y-6">
            {/* Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCameraOn(!cameraOn)}
                className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border-none cursor-pointer flex items-center justify-center gap-2 ${
                  cameraOn
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'gradient-bg text-white'
                }`}
              >
                <Camera size={16} />
                {cameraOn ? 'Stop Camera' : 'Start Practicing'}
              </button>

              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className="btn-secondary py-3 px-4"
                title={voiceEnabled ? 'Mute voice' : 'Enable voice'}
              >
                {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>

            {/* Webcam */}
            {cameraOn ? (
              <HandTracker onGestureDetected={handleGestureDetected} active={cameraOn} />
            ) : (
              <div className="webcam-container flex items-center justify-center bg-gray-900/30 aspect-[4/3]">
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">📷</div>
                  <p className="text-gray-400 font-medium mb-2">Camera is off</p>
                  <p className="text-gray-600 text-sm">
                    Click "Start Practicing" to begin
                  </p>
                </div>
              </div>
            )}

            {/* Feedback Panel */}
            <FeedbackPanel
              matches={matches}
              accuracy={accuracy}
              feedback={feedback}
            />

            {/* Completion Actions */}
            <AnimatePresence>
              {hasCompleted && nextLetter && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <button
                    onClick={() => navigate(`/practice/${nextLetter}`)}
                    className="btn-primary text-base px-8 py-3"
                  >
                    Next Letter: {nextLetter}
                    <ArrowRight size={18} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
