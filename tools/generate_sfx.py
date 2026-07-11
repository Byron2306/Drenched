"""Generate simple standalone WAV SFX and short music loops.
Run: python tools/generate_sfx.py
This writes WAV files into the repo's `assets/sfx/` folder.
"""
import os
import wave
import math
import struct

out_dir = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sfx')
os.makedirs(out_dir, exist_ok=True)

SAMPLE_RATE = 44100

def write_wav(filename, samples, nch=1):
    path = os.path.join(out_dir, filename)
    with wave.open(path, 'w') as wf:
        wf.setnchannels(nch)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        # convert float samples (-1..1) to 16-bit
        data = b''.join(struct.pack('<h', max(-32767, min(32767, int(s*32767)))) for s in samples)
        wf.writeframes(data)
    print('Wrote', path)

# simple noise-based splash
def make_shot():
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = 1.0 - (t / dur)
        # bandpassed-ish by mixing two noise portions
        v = (random_noise()*0.6 + math.sin(2*math.pi*1500*t)*0.3) * env
        samples.append(v)
    write_wav('shot.wav', samples)

# steamy reload - filtered noise rising
def make_reload():
    dur = 0.9
    n = int(SAMPLE_RATE * dur)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = (1 - math.exp(-6*t)) * (1 - (t/dur)*0.6)
        # noise with rising pitch tone
        tone = math.sin(2*math.pi*(300 + 2000*(t/dur))*t)
        v = (random_noise()*0.6 + tone*0.4) * env * 0.6
        samples.append(v)
    write_wav('reload.wav', samples)

# small grunt
def make_grunt():
    dur = 0.32
    n = int(SAMPLE_RATE * dur)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = 1 - (t/dur)
        tone = math.sin(2*math.pi*120*t) * 0.9
        v = (tone + 0.25*random_noise()) * env * 0.8
        samples.append(v)
    write_wav('grunt.wav', samples)

# hurt shout
def make_hurt():
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = 1 - (t/dur)
        freq = 600 + 30 * math.sin(2*math.pi*6*t)
        tone = math.sin(2*math.pi*freq*t)
        v = (tone*0.9 + 0.2*random_noise()) * env * 0.9
        samples.append(v)
    write_wav('hurt.wav', samples)

# short menu music loop (whimsical doom-ish)
def make_menu_music():
    dur = 8.0
    n = int(SAMPLE_RATE * dur)
    notes = [55, 110, 165, 220]
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = 0.8 if (t%2.0)<1.8 else 0.2
        s = 0.0
        for idx,note in enumerate(notes):
            s += 0.08 * math.sin(2*math.pi*note*(t+idx*0.03))
        # arpeggio
        arp = math.sin(2*math.pi*(220 + 40*math.sin(t*0.5))*t)*0.3
        s = (s + arp) * env
        samples.append(s)
    write_wav('menu_loop.wav', samples)

# short level loop
def make_level_music():
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        bass = math.sin(2*math.pi*55*t)*0.1
        lead = math.sin(2*math.pi*(220 + 60*math.sin(0.2*t))*t)*0.06
        pad = math.sin(2*math.pi*110*t)*0.04
        samples.append((bass+lead+pad)*0.9)
    write_wav('level_loop.wav', samples)

import random

def random_noise():
    return (random.random()*2 -1)

if __name__=='__main__':
    make_shot()
    make_reload()
    make_grunt()
    make_hurt()
    make_menu_music()
    make_level_music()
    print('All SFX generated in', out_dir)
