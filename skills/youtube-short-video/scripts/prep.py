"""prep.py <slug>: guide.json + lexicon.json -> voice/script.json and a provisional voice.json for previews."""
import json, sys, subprocess, glob, os
from pathlib import Path
K = Path.cwd(); slug = sys.argv[1]; d = K/'stories'/slug
voice_py = sorted(glob.glob(os.path.expanduser('~/.claude/plugins/cache/techcoop-claude-plugins/feature-guide/*/shared/scripts/voice.py')))[-1]
subprocess.run(['python3', voice_py, 'draft', str(d), '--force'], check=True, stdout=subprocess.DEVNULL)
sp = d/'voice/script.json'; s = json.loads(sp.read_text())
if (d/'lexicon.json').exists(): s['lexicon'] = json.loads((d/'lexicon.json').read_text())
sp.write_text(json.dumps(s, ensure_ascii=False, indent=2))
t, scenes = 0, []
for c in s['scenes']:
    n = max(70, len(c['text'].split())*7); scenes.append({'id': c['id'], 'startFrame': t, 'frames': n}); t += n
v = K/'src/videos'/slug; v.mkdir(parents=True, exist_ok=True)
(v/'voice.json').write_text(json.dumps({'fps': 30, 'totalFrames': t, 'scenes': scenes}))
(v/'script.json').write_text(json.dumps(s, ensure_ascii=False))
print(len(scenes), 'scenes, est', round(t/30), 's')
