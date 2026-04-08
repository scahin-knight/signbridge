// Hand detection utility using MediaPipe
// Analyzes 21 hand landmarks to determine finger states

import gestureData from './gestureData';

// Finger tip and PIP (proximal interphalangeal) landmark indices
const FINGER_TIPS = [4, 8, 12, 16, 20]; // thumb, index, middle, ring, pinky
const FINGER_PIPS = [3, 6, 10, 14, 18];
const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'];

/**
 * Determine if each finger is open or closed from landmarks
 * For fingers (not thumb): tip.y < pip.y means open (fingertip is above pip)
 * For thumb: tip.x vs pip.x (horizontal comparison since thumb moves sideways)
 */
export function getFingerStates(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const states = {};

  // Thumb — use x-axis comparison (special case)
  // If right hand: thumb tip.x < thumb pip.x means open
  // Simplification: we just check distance
  const thumbTip = landmarks[FINGER_TIPS[0]];
  const thumbPip = landmarks[FINGER_PIPS[0]];
  const wrist = landmarks[0];

  // Determine hand orientation (left vs right) based on thumb-wrist relative position
  const isRightHand = landmarks[17].x < landmarks[5].x;

  if (isRightHand) {
    states.thumb = thumbTip.x < thumbPip.x;
  } else {
    states.thumb = thumbTip.x > thumbPip.x;
  }

  // Other fingers — use y-axis comparison
  for (let i = 1; i < 5; i++) {
    const tip = landmarks[FINGER_TIPS[i]];
    const pip = landmarks[FINGER_PIPS[i]];
    states[FINGER_NAMES[i]] = tip.y < pip.y; // tip above pip = open
  }

  return states;
}

/**
 * Compare detected finger states with expected gesture
 * Returns per-finger match results and overall accuracy
 */
export function compareGesture(detectedStates, letter) {
  if (!detectedStates || !gestureData[letter]) {
    return { matches: {}, accuracy: 0, feedback: [] };
  }

  const expected = gestureData[letter];
  const matches = {};
  const feedback = [];
  let correctCount = 0;

  FINGER_NAMES.forEach(finger => {
    const isCorrect = detectedStates[finger] === expected[finger];
    matches[finger] = isCorrect;

    if (isCorrect) {
      correctCount++;
    } else {
      const shouldBe = expected[finger] ? 'open' : 'folded';
      const displayName = finger.charAt(0).toUpperCase() + finger.slice(1);
      feedback.push(`${shouldBe === 'open' ? 'Open' : 'Fold'} your ${displayName} finger`);
    }
  });

  const accuracy = (correctCount / 5) * 100;

  return { matches, accuracy, feedback };
}

/**
 * Compare detected gesture with any gesture definition object
 */
export function compareWithGesture(detectedStates, gestureDefinition) {
  if (!detectedStates || !gestureDefinition) {
    return { matches: {}, accuracy: 0, feedback: [] };
  }

  const matches = {};
  const feedback = [];
  let correctCount = 0;

  FINGER_NAMES.forEach(finger => {
    const isCorrect = detectedStates[finger] === gestureDefinition[finger];
    matches[finger] = isCorrect;

    if (isCorrect) {
      correctCount++;
    } else {
      const shouldBe = gestureDefinition[finger] ? 'open' : 'folded';
      const displayName = finger.charAt(0).toUpperCase() + finger.slice(1);
      feedback.push(`${shouldBe === 'open' ? 'Open' : 'Fold'} your ${displayName} finger`);
    }
  });

  const accuracy = (correctCount / 5) * 100;

  return { matches, accuracy, feedback };
}

/**
 * Get a friendly message based on accuracy
 */
export function getAccuracyMessage(accuracy) {
  if (accuracy === 100) return "Perfect! 🎉";
  if (accuracy >= 80) return "Almost there! 👍";
  if (accuracy >= 60) return "Getting closer! 💪";
  if (accuracy >= 40) return "Keep trying! 🙌";
  return "Watch the guide carefully 👀";
}

/**
 * Browser speech feedback
 */
export function speak(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    window.speechSynthesis.speak(utterance);
  }
}
