import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Camera, Volume2, VolumeX, Check, ArrowRight } from 'lucide-react';
import sentencesData from '../utils/sentencesData';
import gestureData from '../utils/gestureData';
import { compareGesture, speak } from '../utils/handDetection';
import HandTracker from '../components/HandTracker';
import Hand3D from '../components/Hand3D';
import FeedbackPanel from '../components/FeedbackPanel';
import { useApp } from '../context/AppContext';

export default function SentencesPage() {
  const { completedSentences, completeSentence, addPoints, incrementStreak, unlockedLevels } = useApp();
  const [selectedSentence, setSelectedSentence] = useState(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [cameraOn, setCameraOn] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [matches, setMatches] = useState({});
  const [accuracy, setAccuracy] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [sentenceCompleted, setSentenceCompleted] = useState(false);
  const highAccuracyStartRef = React.useRef(null);
  const letterDoneRef = React.useRef(false);

  const isUnlocked = unlockedLevels.includes('sentences');
  const sentenceKeys = Object.keys(sentencesData);

  const currentSentenceData = selectedSentence ? sentencesData[selectedSentence] : null;
  const currentStep = currentSentenceData?.steps[currentWordIndex];
  const currentLetter = currentStep?.letters[currentLetterIndex];
  const currentGesture = currentLetter ? gestureData[currentLetter] : null;

  useEffect(() => {
    setCurrentWordIndex(0);
    setCurrentLetterIndex(0);
    setMatches({});
    setAccuracy(0);
    setFeedback([]);
    setSentenceCompleted(false);
    highAccuracyStartRef.current = null;
    letterDoneRef.current = false;
  }, [selectedSentence]);

  useEffect(() => {
    setMatches({});
    setAccuracy(0);
    setFeedback([]);
    highAccuracyStartRef.current = null;
    letterDoneRef.current = false;
  }, [currentWordIndex, currentLetterIndex]);

  const handleGestureDetected = useCallback((fingerStates) => {
    if (!currentLetter || sentenceCompleted || letterDoneRef.current) return;

    const result = compareGesture(fingerStates, currentLetter);
    setMatches(result.matches);
    setAccuracy(result.accuracy);
    setFeedback(result.feedback);

    if (result.accuracy >= 80) {
      if (!highAccuracyStartRef.current) {
        highAccuracyStartRef.current = Date.now();
      } else if (Date.now() - highAccuracyStartRef.current >= 1200) {
        letterDoneRef.current = true;

        const isLastLetter = currentLetterIndex >= currentStep.letters.length - 1;
        const isLastWord = currentWordIndex >= currentSentenceData.steps.length - 1;

        if (!isLastLetter) {
          setTimeout(() => {
            setCurrentLetterIndex(prev => prev + 1);
            letterDoneRef.current = false;
          }, 600);
        } else if (!isLastWord) {
          setTimeout(() => {
            setCurrentWordIndex(prev => prev + 1);
            setCurrentLetterIndex(0);
            letterDoneRef.current = false;
          }, 800);
        } else {
          setSentenceCompleted(true);
          completeSentence(selectedSentence);
          addPoints(20);
          incrementStreak();
          if (voiceEnabled) speak("Excellent! Sentence completed!");
        }
      }
    } else {
      highAccuracyStartRef.current = null;
    }
  }, [currentLetter, currentLetterIndex, currentStep, currentWordIndex, currentSentenceData,
      sentenceCompleted, selectedSentence, completeSentence, addPoints, incrementStreak, voiceEnabled]);

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-grid flex items-center justify-center">
        <div className="glass-card p-12 text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-3">Sentences Locked</h2>
          <p className="text-gray-400 mb-6">Complete at least 5 words to unlock sentence lessons.</p>
          <Link to="/words" className="btn-primary">
            Go to Words <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grid relative">
      <div className="bg-glow animate-pulse-glow" style={{ top: '-100px', right: '-100px', background: '#ec4899' }} />

      <div className="max-w-7xl mx-auto px-4 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-8 pb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-gray-300 no-underline text-gray-500">Home</Link>
            <ChevronRight size={14} />
            <span className="text-pink-400">Sentences</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            ISL <span className="gradient-text">Sentences</span>
          </h1>
          <p className="text-gray-400">Build complete sentences using sign language — word by word, letter by letter.</p>
        </motion.div>

        {!selectedSentence ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sentenceKeys.map((key) => {
              const sentence = sentencesData[key];
              const done = completedSentences.includes(key);
              return (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedSentence(key)}
                  className="glass-card p-6 text-left border-none cursor-pointer w-full"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded">
                      {sentence.category}
                    </span>
                    {done && <Check size={16} className="text-green-500" />}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">"{sentence.displayName}"</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    {sentence.steps.map((step, i) => (
                      <React.Fragment key={i}>
                        <span className="text-sm text-gray-400 bg-white/5 px-2 py-0.5 rounded">{step.word}</span>
                        {i < sentence.steps.length - 1 && <ChevronRight size={12} className="text-gray-600" />}
                      </React.Fragment>
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          <div>
            <button onClick={() => { setSelectedSentence(null); setCameraOn(false); }} className="btn-secondary mb-6 text-sm">
              <ChevronRight size={14} className="rotate-180" /> Back to Sentences
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left */}
              <div className="space-y-6">
                <div className="glass-card p-8">
                  <h2 className="text-2xl font-bold text-white mb-4">
                    "{currentSentenceData.displayName}"
                  </h2>

                  {/* Word progress */}
                  <div className="space-y-2 mb-4">
                    {currentSentenceData.steps.map((step, wi) => (
                      <div key={wi} className={`flex items-center gap-3 p-3 rounded-xl ${
                        wi === currentWordIndex ? 'bg-pink-500/10 border border-pink-500/20' :
                        wi < currentWordIndex ? 'bg-green-500/5' : 'bg-white/[0.02]'
                      }`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          wi < currentWordIndex ? 'bg-green-500/20 text-green-400' :
                          wi === currentWordIndex ? 'gradient-bg text-white' : 'bg-white/5 text-gray-600'
                        }`}>
                          {wi < currentWordIndex ? <Check size={12} /> : wi + 1}
                        </div>
                        <span className={`font-semibold ${
                          wi === currentWordIndex ? 'text-white' : wi < currentWordIndex ? 'text-green-400' : 'text-gray-500'
                        }`}>{step.word}</span>

                        {wi === currentWordIndex && (
                          <div className="flex gap-1 ml-auto">
                            {step.letters.map((l, li) => (
                              <span key={li} className={`w-6 h-6 rounded text-xs flex items-center justify-center font-bold ${
                                li < currentLetterIndex ? 'bg-green-500/20 text-green-400' :
                                li === currentLetterIndex ? 'gradient-bg text-white' : 'bg-white/5 text-gray-600'
                              }`}>{l}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {sentenceCompleted && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="text-green-400 text-sm font-medium bg-green-500/10 px-3 py-2 rounded-lg inline-block">
                      ✅ Sentence completed! +20 points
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
                        Sign "{currentStep.word}" → Letter "{currentLetter}": {currentGesture.instruction}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Right */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <button onClick={() => setCameraOn(!cameraOn)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border-none cursor-pointer flex items-center justify-center gap-2 ${
                      cameraOn ? 'bg-red-500/20 text-red-400' : 'gradient-bg text-white'
                    }`}>
                    <Camera size={16} />{cameraOn ? 'Stop Camera' : 'Start Practicing'}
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
