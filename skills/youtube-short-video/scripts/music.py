import numpy as np, soundfile as sf, json, sys
slug = sys.argv[1]
sr = 48000
v = json.load(open(f'src/videos/{slug}/voice.json'))
n = int(v['totalSec'] * sr)
out = np.zeros(n, np.float32)
def add(t, f, dur, amp, attack):
    i = int(t * sr); m = min(int(dur * sr), n - i)
    if m <= 0: return
    x = np.arange(m) / sr
    env = np.minimum(1, x / attack) * np.minimum(1, (dur - x) / (dur * 0.4))
    out[i:i+m] += amp * env * (np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x) * np.exp(-2*x))
start = {s['id']: s['startFrame'] / v['fps'] for s in v['scenes']}
major = [[220, 261.63, 329.63], [174.61, 220, 261.63], [130.81, 196, 329.63], [196, 246.94, 293.66]]
dark = [[146.83, 174.61, 220], [138.59, 164.81, 207.65]]
t = 0; k = 0
while t < v['totalSec']:
    sad = False
    chord = dark[k % 2] if sad else major[k % 4]
    for f in chord: add(t, f, 4.4, 0.035, 0.9)
    if not sad:
        for j, f in enumerate(chord + [chord[1]]): add(t + j * 0.9, f * 2, 1.2, 0.03, 0.01)
    t += 3.6; k += 1
out *= np.minimum(1, (n - np.arange(n)) / (sr * 1.5))
sf.write(f'public/{slug}-music.wav', out, sr)
