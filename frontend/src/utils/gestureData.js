// ISL Gesture Dataset — A to Z
// Each gesture defines which fingers should be open (true) or closed (false)
// thumb, index, middle, ring, pinky
// instruction: textual guide for the learner

const gestureData = {
  A: {
    thumb: true,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Make a fist with thumb pointing up. Keep all fingers folded, thumb straight up.",
    steps: ["Close your index finger", "Close your middle finger", "Close your ring finger", "Close your pinky", "Keep thumb pointing up"]
  },
  B: {
    thumb: false,
    index: true,
    middle: true,
    ring: true,
    pinky: true,
    instruction: "Open all four fingers, fold thumb across palm.",
    steps: ["Open all four fingers straight up", "Fold thumb across your palm", "Keep fingers together"]
  },
  C: {
    thumb: true,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Make a C-shape with thumb and index finger. Curl other fingers.",
    steps: ["Curve your thumb", "Curve your index finger to form C shape", "Fold middle, ring, and pinky"]
  },
  D: {
    thumb: false,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Point index finger up, fold all others including thumb.",
    steps: ["Raise your index finger straight", "Fold thumb against middle finger", "Fold middle, ring, and pinky"]
  },
  E: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Make a fist with all fingers curled and thumb folded over.",
    steps: ["Curl all fingers into palm", "Fold thumb over fingers", "Make a tight fist"]
  },
  F: {
    thumb: true,
    index: false,
    middle: true,
    ring: true,
    pinky: true,
    instruction: "Touch index to thumb forming a circle, extend other 3 fingers.",
    steps: ["Touch index fingertip to thumb tip", "Extend middle finger", "Extend ring and pinky fingers"]
  },
  G: {
    thumb: true,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Point index finger and thumb horizontally. Fold other fingers.",
    steps: ["Point index finger forward", "Point thumb up", "Fold middle, ring, and pinky"]
  },
  H: {
    thumb: false,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Extend index and middle fingers together horizontally.",
    steps: ["Extend index and middle fingers", "Keep them together pointing forward", "Fold ring, pinky, and thumb"]
  },
  I: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: true,
    instruction: "Raise only pinky finger. Close all other fingers.",
    steps: ["Make a fist", "Extend only your pinky finger", "Keep thumb folded"]
  },
  J: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: true,
    instruction: "Like 'I' but trace a J motion with pinky.",
    steps: ["Extend only pinky finger", "Trace a J-shape arc with your pinky", "Keep all others closed"]
  },
  K: {
    thumb: true,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Index and middle up in V, thumb between them. Ring and pinky closed.",
    steps: ["Raise index and middle fingers in V shape", "Place thumb between index and middle", "Fold ring and pinky"]
  },
  L: {
    thumb: true,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Make L-shape: thumb out, index up, others folded.",
    steps: ["Extend thumb outward", "Point index finger up", "Fold middle, ring, and pinky"]
  },
  M: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Place three fingers (index, middle, ring) over thumb in fist.",
    steps: ["Fold thumb under index, middle, and ring", "Tuck pinky against ring", "Show three fingers over thumb"]
  },
  N: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Place two fingers (index, middle) over thumb in fist.",
    steps: ["Fold thumb under index and middle", "Fold ring and pinky into fist", "Show two fingers over thumb"]
  },
  O: {
    thumb: true,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Touch all fingertips to thumb forming O shape.",
    steps: ["Curve all fingers", "Touch fingertips to thumb", "Form a round O shape"]
  },
  P: {
    thumb: true,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Like K but pointing downward.",
    steps: ["Make K handshape", "Point hand downward", "Thumb between index and middle"]
  },
  Q: {
    thumb: true,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Like G but pointing downward.",
    steps: ["Extend thumb and index finger", "Point hand downward", "Fold other fingers"]
  },
  R: {
    thumb: false,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Cross index over middle finger. Fold others.",
    steps: ["Extend index and middle fingers", "Cross index over middle", "Fold thumb, ring, and pinky"]
  },
  S: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Make a fist with thumb over curled fingers.",
    steps: ["Curl all fingers into fist", "Place thumb over front of fingers", "Keep fist tight"]
  },
  T: {
    thumb: false,
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Place thumb between index and middle in fist.",
    steps: ["Make a fist", "Tuck thumb between index and middle fingers", "Keep fist closed"]
  },
  U: {
    thumb: false,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Extend index and middle together pointing up.",
    steps: ["Raise index and middle fingers", "Keep them together and parallel", "Fold thumb, ring, and pinky"]
  },
  V: {
    thumb: false,
    index: true,
    middle: true,
    ring: false,
    pinky: false,
    instruction: "Peace sign — spread index and middle apart.",
    steps: ["Raise index and middle fingers", "Spread them apart in V shape", "Fold thumb, ring, and pinky"]
  },
  W: {
    thumb: false,
    index: true,
    middle: true,
    ring: true,
    pinky: false,
    instruction: "Extend index, middle, and ring fingers spread apart.",
    steps: ["Raise index, middle, and ring fingers", "Spread them apart", "Fold thumb and pinky"]
  },
  X: {
    thumb: false,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Hook index finger (bent at knuckle). Others closed.",
    steps: ["Extend index finger", "Bend it into a hook at the knuckle", "Close all other fingers"]
  },
  Y: {
    thumb: true,
    index: false,
    middle: false,
    ring: false,
    pinky: true,
    instruction: "Extend thumb and pinky. Fold index, middle, ring.",
    steps: ["Extend thumb outward", "Extend pinky outward", "Fold index, middle, and ring"]
  },
  Z: {
    thumb: false,
    index: true,
    middle: false,
    ring: false,
    pinky: false,
    instruction: "Point index finger and trace Z in the air.",
    steps: ["Extend only index finger", "Trace the letter Z in the air", "Keep other fingers closed"]
  }
};

export default gestureData;
