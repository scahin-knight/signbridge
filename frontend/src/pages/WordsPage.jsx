import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Camera, Volume2, VolumeX, Check, ArrowRight } from 'lucide-react';
import wordsData from '../utils/wordsData';
import gestureData from '../utils/gestureData';
import { compareGesture, compareWithGesture, speak } from '../utils/handDetection';
import HandTracker from '../components/HandTracker';
import Hand3D from '../components/Hand3D';
import FeedbackPanel from '../components/FeedbackPanel';
import { useApp } from '../context/AppContext';

export default function WordsPage() {
  const { completedWords, completeWord, addPoints, incrementStreak, unlockedLevels } = useApp();
  const [selectedWord, setSelectedWord] = useState(null);
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [cameraOn, setCameraOn] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [matches, setMatches] = useState({});
  const [accuracy, setAccuracy] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [wordCompleted, setWordCompleted] = useState(false);
  const [letterCompleted, setLetterCompleted] = useState(false);
  const highAccuracyStartRef = React.useRef(null);

  const isUnlocked = unlockedLevels.includes('words');

  const wordKeys = Object.keys(wordsData);
  const currentWordData = selectedWord ? wordsData[selectedWord] : null;

  // For spelling mode, get current letter
  const currentLetter = currentWordData?.type === 'spelling'
    ? currentWordData.letters[currentLetterIndex]
    : null;

  const currentGesture = currentLetter
    ? gestureData[currentLetter]
    : currentWordData?.gesture || null;

  // Reset when word changes
  useEffect(() => {
    setCurrentLetterIndex(0);
    setMatches({});
    setAccuracy(0);
    setFeedback([]);
    setWordCompleted(false);
    setLetterCompleted(false);
    highAccuracyStartRef.current = null;
  }, [selectedWord]);

  useEffect(() => {
    setMatches({});
    setAccuracy(0);
    setFeedback([]);
    setLetterCompleted(false);
    highAccuracyStartRef.current = null;
  }, [currentLetterIndex]);

  const handleGestureDetected = useCallback((fingerStates) => {
    if (!currentGesture || wordCompleted) return;

    let result;
    if (currentLetter) {
      result = compareGesture(fingerStates, currentLetter);
    } else {
      result = compareWithGesture(fingerStates, currentWordData.gesture);
    }

    setMatches(result.matches);
    setAccuracy(result.accuracy);
    setFeedback(result.feedback);

    if (result.accuracy >= 80) {
      if (!highAccuracyStartRef.current) {
        highAccuracyStartRef.current = Date.now();
      } else if (Date.now() - highAccuracyStartRef.current >= 1200 && !letterCompleted) {
        setLetterCompleted(true);

        if (currentWordData.type === 'spelling') {
          if (currentLetterIndex < currentWordData.letters.length - 1) {
            // Move to next letter after brief pause
            setTimeout(() => {
              setCurrentLetterIndex(prev => prev + 1);
              setLetterCompleted(false);
              highAccuracyStartRef.current = null;
            }, 800);
          } else {
            // Word complete
            setWordCompleted(true);
            completeWord(selectedWord);
            addPoints(10);
            incrementStreak();
            if (voiceEnabled) speak("Great job! Word completed!");
          }
        } else {
          // Direct gesture word completed
          setWordCompleted(true);
          completeWord(selectedWord);
          addPoints(10);
          incrementStreak();
          if (voiceEnabled) speak("Correct!");
        }
      }
    } else {
      highAccuracyStartRef.current = null;
    }
  }, [currentGesture, currentLetter, currentLetterIndex, currentWordData, letterCompleted, wordCompleted,
      selectedWord, completeWord, addPoints, incrementStreak, voiceEnabled]);

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-grid flex items-center justify-center">
        <div className="glass-card p-12 text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-3">Words Locked</h2>
          <p className="text-gray-400 mb-6">Complete at least 10 alphabets to unlock word lessons.</p>
          <Link to="/alphabets" className="btn-primary">
            Go to Alphabets <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grid relative">
      <div className="bg-glow animate-pulse-glow" style={{ top: '-100px', left: '-100px', background: '#a855f7' }} />

      <div className="max-w-7xl mx-auto px-4 pb-20">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-8 pb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-gray-300 no-underline text-gray-500">Home</Link>
            <ChevronRight size={14} />
            <span className="text-purple-400">Words</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            ISL <span className="gradient-text">Words</span>
          </h1>
          <p className="text-gray-400">Learn common words using sign language — through direct gestures or finger-spelling.</p>
        </motion.div>

        {!selectedWord ? (
          /* Word Selection Grid */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {wordKeys.map((key) => {
              const word = wordsData[key];
              const done = completedWords.includes(key);
              return (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedWord(key)}
                  className="glass-card p-6 text-left border-none cursor-pointer w-full"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                      {word.type === 'spelling' ? 'Spelling' : 'Gesture'}
                    </span>
                    {done && <Check size={16} className="text-green-500" />}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">
                    {word.displayName || key.replace(/_/g, ' ')}
                  </h3>
                  <p className="text-gray-500 text-sm">{word.meaning}</p>
                  <div className="mt-3 text-xs text-gray-600">
                    {word.type === 'spelling'
                      ? `Spell: ${word.letters.join(' → ')}`
                      : 'Direct gesture'}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          /* Word Practice */
          <div>
            <button
              onClick={() => { setSelectedWord(null); setCameraOn(false); }}
              className="btn-secondary mb-6 text-sm"
            >
              <ChevronRight size={14} className="rotate-180" />
              Back to Words
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left - Guide */}
              <div className="space-y-6">
                <div className="glass-card p-8">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {currentWordData.displayName || selectedWord.replace(/_/g, ' ')}
                  </h2>
                  <p className="text-gray-400 text-sm mb-4">{currentWordData.meaning}</p>

                  {currentWordData.type === 'spelling' && (
                    <div className="flex items-center gap-2 flex-wrap mb-4">
                      {currentWordData.letters.map((l, i) => (
                        <div
                          key={i}
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold transition-all ${
                            i < currentLetterIndex
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : i === currentLetterIndex
                              ? 'gradient-bg text-white'
                              : 'bg-white/5 text-gray-500 border border-white/10'
                          }`}
                        >
                          {l}
                        </div>
                      ))}
                    </div>
                  )}

                  {wordCompleted && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="text-green-400 text-sm font-medium bg-green-500/10 px-3 py-2 rounded-lg inline-block">
                      ✅ Word completed! +10 points
                    </motion.div>
                  )}
                </div>

                {currentGesture && (
                  <>
                    <div className="glass-card overflow-hidden">
                      <Hand3D gesture={currentGesture} />
                    </div>
                    <div className="glass-card p-5">
                      <p className="text-gray-300 text-sm">
                        {currentLetter ? `Letter "${currentLetter}": ` : ''}{currentGesture.instruction}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Right - Camera */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCameraOn(!cameraOn)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border-none cursor-pointer flex items-center justify-center gap-2 ${
                      cameraOn ? 'bg-red-500/20 text-red-400' : 'gradient-bg text-white'
                    }`}
                  >
                    <Camera size={16} />
                    {cameraOn ? 'Stop Camera' : 'Start Practicing'}
                  </button>
                  <button onClick={() => setVoiceEnabled(!voiceEnabled)} className="btn-secondary py-3 px-4">
                    {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  </button>
                </div>

                {cameraOn ? (
                  <HandTracker onGestureDetected={handleGestureDetected} active={cameraOn} />
                ) : (
                  <div className="webcam-container flex items-center justify-center bg-gray-900/30 aspect-[4/3]">
                    <div className="text-center p-8">
                      <div className="text-6xl mb-4">📷</div>
                      <p className="text-gray-400 font-medium">Camera is off</p>
                    </div>
                  </div>
                )}

                <FeedbackPanel matches={matches} accuracy={accuracy} feedback={feedback} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
