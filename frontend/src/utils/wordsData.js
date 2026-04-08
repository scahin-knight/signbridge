// Words dataset for ISL learning
// Each word has its letters for spelling mode and direct gesture info

const wordsData = {
  HELLO: {
    type: "spelling",
    letters: ["H", "E", "L", "L", "O"],
    meaning: "A greeting",
    category: "Greetings",
    difficulty: 1
  },
  THANK_YOU: {
    type: "direct",
    displayName: "Thank You",
    gesture: {
      thumb: true,
      index: true,
      middle: true,
      ring: true,
      pinky: true,
      instruction: "Touch fingertips to chin and move hand forward — flat open palm."
    },
    meaning: "Expressing gratitude",
    category: "Courtesy",
    difficulty: 1
  },
  SORRY: {
    type: "spelling",
    letters: ["S", "O", "R", "R", "Y"],
    meaning: "Expressing apology",
    category: "Courtesy",
    difficulty: 2
  },
  YES: {
    type: "direct",
    displayName: "Yes",
    gesture: {
      thumb: false,
      index: false,
      middle: false,
      ring: false,
      pinky: false,
      instruction: "Make a fist and nod it forward like nodding yes."
    },
    meaning: "Affirmation",
    category: "Basic",
    difficulty: 1
  },
  NO: {
    type: "direct",
    displayName: "No",
    gesture: {
      thumb: true,
      index: true,
      middle: true,
      ring: false,
      pinky: false,
      instruction: "Snap index and middle finger against thumb."
    },
    meaning: "Negation",
    category: "Basic",
    difficulty: 1
  },
  PLEASE: {
    type: "spelling",
    letters: ["P", "L", "E", "A", "S", "E"],
    meaning: "Making a polite request",
    category: "Courtesy",
    difficulty: 2
  },
  HELP: {
    type: "spelling",
    letters: ["H", "E", "L", "P"],
    meaning: "Requesting assistance",
    category: "Emergency",
    difficulty: 2
  },
  GOOD: {
    type: "spelling",
    letters: ["G", "O", "O", "D"],
    meaning: "Positive affirmation",
    category: "Basic",
    difficulty: 1
  },
  BAD: {
    type: "spelling",
    letters: ["B", "A", "D"],
    meaning: "Negative expression",
    category: "Basic",
    difficulty: 1
  },
  FRIEND: {
    type: "spelling",
    letters: ["F", "R", "I", "E", "N", "D"],
    meaning: "A close companion",
    category: "Relationships",
    difficulty: 3
  }
};

export default wordsData;
