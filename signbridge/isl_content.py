from __future__ import annotations

from typing import Dict, List


def get_categories() -> List[Dict[str, str]]:
    # id must be URL-safe
    return [
        {"id": "alphabets", "name": "Alphabets (A–Z)", "icon": "🔤", "color": "purple"},
        {"id": "numbers", "name": "Numbers (0–10)", "icon": "🔢", "color": "green"},
        {"id": "common_words", "name": "Common Words", "icon": "💬", "color": "blue"},
        {"id": "people_relationships", "name": "People & Relationships", "icon": "👥", "color": "pink"},
        {"id": "food_daily_needs", "name": "Food & Daily Needs", "icon": "🍚", "color": "orange"},
        {"id": "education_school", "name": "Education & School", "icon": "📚", "color": "teal"},
        {"id": "action_words", "name": "Action Words", "icon": "🏃", "color": "yellow"},
        {"id": "emotions", "name": "Emotions", "icon": "😊", "color": "red"},
        {"id": "question_words", "name": "Question Words", "icon": "❓", "color": "indigo"},
        {"id": "sentence_formation", "name": "Sentence Formation", "icon": "🧩", "color": "slate"},
    ]


def get_gestures_by_category() -> Dict[str, List[str]]:
    # Keep it simple: string list used by UI + practice selection.
    return {
        "alphabets": list("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
        "numbers": [str(n) for n in range(0, 11)],
        "common_words": ["Hello", "Thank You", "Sorry", "Please", "Yes", "No"],
        "people_relationships": ["Mother", "Father", "Teacher", "Friend", "Sister", "Brother"],
        "food_daily_needs": ["Eat", "Drink", "Water", "Rice", "Milk", "Hungry"],
        "education_school": ["Book", "Write", "Read", "Learn", "Exam"],
        "action_words": ["Run", "Walk", "Sit", "Play", "Study", "Sleep"],
        "emotions": ["Happy", "Sad", "Angry", "Love", "Tired"],
        "question_words": ["What", "Where", "When", "Why", "Who", "How"],
        "sentence_formation": ["Subject", "Object", "Action"],
    }


def _slugify_gesture(name: str) -> str:
    """
    Maps gesture names to a stable filename.
    Examples:
      'Thank You' -> 'thank_you'
      '1' -> '1'
      'A' -> 'A'
    """
    s = (name or "").strip()
    if not s:
        return "unknown"
    if s.isdigit():
        return s
    return (
        s.lower()
        .replace("&", "and")
        .replace("’", "")
        .replace("'", "")
        .replace("-", "_")
        .replace(" ", "_")
    )


def get_gesture_items_by_category() -> Dict[str, List[Dict[str, str]]]:
    """
    Returns:
      { category: [ {name: str, image: str}, ... ] }
    image is a relative path under static/isl_images/
    """
    gestures = get_gestures_by_category()
    out: Dict[str, List[Dict[str, str]]] = {}
    for cat, names in gestures.items():
        items = []
        for name in names:
            filename = _slugify_gesture(name)
            # Use .jpg as default dataset format (user can place png/webp too; runtime will fall back).
            items.append({"name": name, "image": f"{cat}/{filename}.jpg"})
        out[cat] = items
    return out


def get_clues_by_category() -> Dict[str, Dict[str, Dict[str, object]]]:
    """
    Returns clue data as:
    { category: { gesture: { goal: str, steps: [str, ...] } } }

    For large sets (A–Z), we include detailed clues for common demo letters (A/B/C)
    and a generic clue for the rest to keep the UI readable.
    """
    # Provide a per-letter clue (at least goal + steps) so every lesson has guidance.
    alph = {
        k: {
            "goal": f"Letter {k} handshape",
            "steps": [
                "Keep your full hand visible and well-lit.",
                "Form the handshape for the letter and hold steady for 1–2 seconds.",
                "Rotate slightly so the camera can see the finger positions.",
            ],
        }
        for k in list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    }
    alph.update(
        {
            "A": {
                "goal": "Closed fist",
                "steps": ["Curl all four fingers into the palm.", "Keep thumb along the side/front of the fist.", "Show knuckles to the camera."],
            },
            "B": {
                "goal": "Flat hand",
                "steps": ["Extend all four fingers straight and together.", "Fold thumb across the palm (or keep it tucked).", "Show the palm to the camera."],
            },
            "C": {
                "goal": "Curved “C” shape",
                "steps": ["Curve fingers and thumb to form a 'C'.", "Keep a visible opening (not a closed fist).", "Don’t flatten the hand fully."],
            },
        }
    )

    return {
        "alphabets": alph,
        "numbers": {
            "0": {"goal": "Zero", "steps": ["Make a round 'O' with fingers and thumb.", "Keep the circle visible to the camera."]},
            "1": {"goal": "One", "steps": ["Raise the index finger.", "Keep other fingers curled."]},
            "2": {"goal": "Two", "steps": ["Raise index and middle fingers.", "Keep other fingers curled."]},
            "3": {"goal": "Three", "steps": ["Raise three fingers clearly.", "Keep thumb tucked if needed."]},
            "4": {"goal": "Four", "steps": ["Extend four fingers.", "Keep them separated slightly so they’re visible."]},
            "5": {"goal": "Five", "steps": ["Open palm with five fingers extended.", "Show palm to the camera."]},
            "6": {"goal": "Six", "steps": ["Touch thumb to pinky tip.", "Keep other fingers extended."]},
            "7": {"goal": "Seven", "steps": ["Touch thumb to ring finger tip.", "Keep other fingers extended."]},
            "8": {"goal": "Eight", "steps": ["Touch thumb to middle finger tip.", "Keep other fingers extended."]},
            "9": {"goal": "Nine", "steps": ["Touch thumb to index finger tip.", "Keep other fingers extended."]},
            "10": {"goal": "Ten", "steps": ["Make a fist.", "Rotate wrist slightly (small shake) if desired."]},
        },
        "common_words": {
            "Hello": {"goal": "Greeting", "steps": ["Raise your hand near forehead.", "Move outward like a wave.", "Smile/neutral expression (optional)."]},
            "Thank You": {"goal": "Gratitude", "steps": ["Touch fingertips to chin.", "Move hand forward and slightly down."]},
            "Sorry": {"goal": "Apology", "steps": ["Make a fist.", "Rub in a small circle on your chest."]},
            "Please": {"goal": "Polite request", "steps": ["Open hand on chest.", "Move in a small circle."]},
            "Yes": {"goal": "Affirmation", "steps": ["Make a fist.", "Nod the fist up/down once or twice."]},
            "No": {"goal": "Negation", "steps": ["Extend index and middle fingers together.", "Tap them to thumb (like a closing motion)."]},
        },
        "people_relationships": {
            "Mother": {"goal": "Mother", "steps": ["Open hand with thumb extended.", "Touch thumb to chin."]},
            "Father": {"goal": "Father", "steps": ["Open hand with thumb extended.", "Touch thumb to forehead."]},
            "Teacher": {"goal": "Teacher", "steps": ["Open both hands.", "Tap fingertips together in front (teaching motion)."]},
            "Friend": {"goal": "Friend", "steps": ["Hook index fingers together.", "Repeat once."]},
            "Sister": {"goal": "Sister", "steps": ["Make an 'L' hand (thumb+index).", "Start at chin and move outward, then add a small 'girl' cue if desired."]},
            "Brother": {"goal": "Brother", "steps": ["Make an 'L' hand (thumb+index).", "Start at forehead and move outward, then add a small 'boy' cue if desired."]},
        },
        "food_daily_needs": {
            "Eat": {"goal": "Eat", "steps": ["Bring fingertips to mouth.", "Tap once or twice."]},
            "Drink": {"goal": "Drink", "steps": ["Make a 'C' hand like holding a cup.", "Tilt toward mouth."]},
            "Water": {"goal": "Water", "steps": ["Make 'W' with three middle fingers.", "Tap near chin."]},
            "Rice": {"goal": "Rice", "steps": ["Pinch fingers together.", "Bring toward mouth (small motion)."]},
            "Milk": {"goal": "Milk", "steps": ["Open/close fist like squeezing.", "Repeat twice."]},
            "Hungry": {"goal": "Hungry", "steps": ["Open hand near stomach.", "Move upward along the stomach area."]},
        },
        "education_school": {
            "Book": {"goal": "Book", "steps": ["Place palms together.", "Open like a book."]},
            "Write": {"goal": "Write", "steps": ["Pretend holding a pen.", "Write on your other palm."]},
            "Read": {"goal": "Read", "steps": ["Open palm like a page.", "Move fingers/eyes along it."]},
            "Learn": {"goal": "Learn", "steps": ["Touch palm with other hand.", "Bring hand to forehead (knowledge)."]},
            "Exam": {"goal": "Exam", "steps": ["Gesture writing.", "Then gesture checking/confirming."]},
        },
        "action_words": {
            "Run": {"goal": "Run", "steps": ["Make two 'walking/running' fingers.", "Move forward quickly."]},
            "Walk": {"goal": "Walk", "steps": ["Make two fingers walk.", "Move forward slowly."]},
            "Sit": {"goal": "Sit", "steps": ["Two fingers bend onto the other hand (like a chair)."]},
            "Play": {"goal": "Play", "steps": ["Make 'Y' hands.", "Shake near shoulders."]},
            "Study": {"goal": "Study", "steps": ["Open palm like a page.", "Move fingertips across as if reading."]},
            "Sleep": {"goal": "Sleep", "steps": ["Open hand over face.", "Close gently while lowering (rest)."]},
        },
        "emotions": {
            "Happy": {"goal": "Happy", "steps": ["Brush upward on chest with open hands.", "Smile (optional)."]},
            "Sad": {"goal": "Sad", "steps": ["Open hands near face.", "Move downward with a sad expression (optional)."]},
            "Angry": {"goal": "Angry", "steps": ["Claw hands in front.", "Pull down slightly with tension."]},
            "Love": {"goal": "Love", "steps": ["Cross arms over chest (hug)."]},
            "Tired": {"goal": "Tired", "steps": ["Hands droop from shoulders.", "Slow downward motion."]},
        },
        "question_words": {
            "What": {"goal": "What", "steps": ["Open palms up.", "Shake slightly."]},
            "Where": {"goal": "Where", "steps": ["Raise index finger.", "Move side to side."]},
            "When": {"goal": "When", "steps": ["Index finger circles near the side of face.", "Then point forward."]},
            "Why": {"goal": "Why", "steps": ["Thumb to forehead, fingers wiggle (like 'Y')."]},
            "Who": {"goal": "Who", "steps": ["Index finger circles near mouth/chin.", "Then point outward."]},
            "How": {"goal": "How", "steps": ["Two fists interlock.", "Twist slightly."]},
        },
        "sentence_formation": {
            "Subject": {"goal": "Who?", "steps": ["Choose the person (Me/You/Mother/etc.).", "Place it first in ISL order."]},
            "Object": {"goal": "What?", "steps": ["Choose the thing (Water/Book/etc.).", "Place it second in ISL order."]},
            "Action": {"goal": "Verb", "steps": ["Choose the action (Eat/Drink/Read/etc.).", "Place it last in ISL order."]},
        },
    }


UNLOCK_ORDER = [
    "alphabets",
    "numbers",
    "common_words",
    "people_relationships",
    "food_daily_needs",
    "education_school",
    "action_words",
    "emotions",
    "question_words",
    "sentence_formation",
]

