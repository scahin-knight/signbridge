// Sentences dataset for ISL learning
// Each sentence breaks down into sequential word/gesture steps

const sentencesData = {
  HOW_ARE_YOU: {
    displayName: "How are you?",
    steps: [
      { word: "HOW", type: "spelling", letters: ["H", "O", "W"] },
      { word: "ARE", type: "spelling", letters: ["A", "R", "E"] },
      { word: "YOU", type: "spelling", letters: ["Y", "O", "U"] }
    ],
    category: "Greetings",
    difficulty: 2
  },
  I_AM_GOOD: {
    displayName: "I am good",
    steps: [
      { word: "I", type: "spelling", letters: ["I"] },
      { word: "AM", type: "spelling", letters: ["A", "M"] },
      { word: "GOOD", type: "spelling", letters: ["G", "O", "O", "D"] }
    ],
    category: "Responses",
    difficulty: 2
  },
  THANK_YOU_FRIEND: {
    displayName: "Thank you, friend",
    steps: [
      { word: "THANK", type: "spelling", letters: ["T", "H", "A", "N", "K"] },
      { word: "YOU", type: "spelling", letters: ["Y", "O", "U"] },
      { word: "FRIEND", type: "spelling", letters: ["F", "R", "I", "E", "N", "D"] }
    ],
    category: "Courtesy",
    difficulty: 3
  },
  PLEASE_HELP: {
    displayName: "Please help",
    steps: [
      { word: "PLEASE", type: "spelling", letters: ["P", "L", "E", "A", "S", "E"] },
      { word: "HELP", type: "spelling", letters: ["H", "E", "L", "P"] }
    ],
    category: "Emergency",
    difficulty: 2
  },
  GOOD_MORNING: {
    displayName: "Good morning",
    steps: [
      { word: "GOOD", type: "spelling", letters: ["G", "O", "O", "D"] },
      { word: "MORNING", type: "spelling", letters: ["M", "O", "R", "N", "I", "N", "G"] }
    ],
    category: "Greetings",
    difficulty: 3
  }
};

export default sentencesData;
