from __future__ import annotations

from dataclasses import dataclass
from math import sqrt
from typing import Dict, List, Tuple


@dataclass(frozen=True)
class Prediction:
    predicted: str
    confidence: float
    suggestion: str


def _dist(a: Dict[str, float], b: Dict[str, float]) -> float:
    return sqrt((a["x"] - b["x"]) ** 2 + (a["y"] - b["y"]) ** 2 + (a.get("z", 0.0) - b.get("z", 0.0)) ** 2)


def _avg(values: List[float]) -> float:
    return sum(values) / max(1, len(values))


def _finger_extended(lm: List[Dict[str, float]], tip: int, pip: int, mcp: int) -> float:
    """
    Returns an extension score in [0..1] using y-ordering in image coords (smaller y = higher on screen).
    It's a heuristic meant for a hackathon demo.
    """
    tip_y = lm[tip]["y"]
    pip_y = lm[pip]["y"]
    mcp_y = lm[mcp]["y"]
    raw = (mcp_y - tip_y) / max(1e-6, (mcp_y - pip_y + 1e-6))
    return max(0.0, min(1.0, raw))


def predict_abc(landmarks: List[Dict[str, float]]) -> Tuple[Prediction, Dict[str, float]]:
    """
    Very simple placeholder classifier for A/B/C.
    Expects MediaPipe Hands landmarks (21 points, normalized).
    Returns (best_prediction, per_class_scores).
    """
    if not landmarks or len(landmarks) != 21:
        pred = Prediction(predicted="?", confidence=0.0, suggestion="No hand detected. Keep your hand inside the frame.")
        return pred, {"A": 0.0, "B": 0.0, "C": 0.0}

    lm = landmarks

    # Extension scores for index/middle/ring/pinky.
    ext_index = _finger_extended(lm, tip=8, pip=6, mcp=5)
    ext_middle = _finger_extended(lm, tip=12, pip=10, mcp=9)
    ext_ring = _finger_extended(lm, tip=16, pip=14, mcp=13)
    ext_pinky = _finger_extended(lm, tip=20, pip=18, mcp=17)
    ext_avg = _avg([ext_index, ext_middle, ext_ring, ext_pinky])

    # Thumb: use distance from thumb tip to index MCP as a weak proxy for "folded vs open".
    thumb_open = _dist(lm[4], lm[5])

    # Palm width as normalization.
    palm_w = _dist(lm[5], lm[17]) + 1e-6
    thumb_open_n = max(0.0, min(1.0, thumb_open / palm_w))

    # "C-curve": compare tip-to-tip distance (index tip to pinky tip) relative to palm.
    span = _dist(lm[8], lm[20]) / palm_w
    span_n = max(0.0, min(1.0, span))

    # Scoring heuristics.
    # A: fingers mostly curled (low ext), thumb somewhat across (moderate thumb distance).
    score_a = (1.0 - ext_avg) * 0.75 + (1.0 - abs(thumb_open_n - 0.45)) * 0.25
    # B: fingers extended (high ext), thumb folded (lower thumb distance).
    score_b = ext_avg * 0.8 + (1.0 - thumb_open_n) * 0.2
    # C: moderate extension + curved span (not fully wide, not fully closed)
    score_c = (1.0 - abs(ext_avg - 0.55)) * 0.55 + (1.0 - abs(span_n - 0.55)) * 0.45

    scores = {"A": max(0.0, score_a), "B": max(0.0, score_b), "C": max(0.0, score_c)}
    best = max(scores.items(), key=lambda kv: kv[1])[0]

    # Confidence: best-vs-second margin, clamped.
    ordered = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
    best_score = ordered[0][1]
    second = ordered[1][1]
    confidence = max(0.05, min(0.99, (best_score - second) + 0.55 * best_score))

    suggestion = "Hold steady and keep your hand centered."
    if best == "A" and ext_avg > 0.35:
        suggestion = "Try curling your fingers more (make a tighter fist)."
    elif best == "B" and ext_avg < 0.6:
        suggestion = "Try extending all four fingers straight and together."
    elif best == "C" and not (0.35 <= span_n <= 0.75):
        suggestion = "Try forming a curved 'C' shape with your fingers."

    return Prediction(predicted=best, confidence=confidence, suggestion=suggestion), scores

