# SignBridge — Real-Time Sign Language Learning Companion (Website)

Flask + Vanilla JS website for practicing Indian Sign Language (ISL) with **browser-based MediaPipe Hands** tracking and gamified feedback.

## Requirements
- Python 3.10+ recommended
- A webcam (for practice page)

## Setup (Windows PowerShell)
From the `signbridge` folder:

```bash
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open:
- `http://127.0.0.1:5000`

## Notes
- SQLite database file is created automatically at `signbridge/database.db` on first run.\n- MediaPipe scripts are loaded from a public CDN on the Practice page.

