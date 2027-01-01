"""check.py <slug>: transcribe every voice clip next to its script line, to catch dropped words."""
import glob, json, sys
from pathlib import Path
from faster_whisper import WhisperModel

d = Path('stories') / sys.argv[1] / 'voice'
model = WhisperModel('small', device='cpu', compute_type='int8')
text = {s['id']: s['text'] for s in json.loads((d / 'script.json').read_text())['scenes']}
for f in sorted(glob.glob(str(d / '[0-9]*.wav'))):
    sid = Path(f).stem.split('-', 1)[1]
    if sid not in text:
        continue
    segments, _ = model.transcribe(f, language='vi', vad_filter=False)
    heard = ' '.join(s.text.strip() for s in segments)
    short = len(heard.split()) < len(text[sid].split()) * 0.8
    print(f"{sid}{'  <-- WORDS MISSING?' if short else ''}\n  SCRIPT: {text[sid]}\n  HEARD : {heard}")
