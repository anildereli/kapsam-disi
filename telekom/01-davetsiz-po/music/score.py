"""Sprint Portalı · Davetsiz PO (yeni kurallar) — original score, synthesized in numpy → music/score.wav (48k stereo, full film length) + music/stems/*.wav
Instruments adapted from the Sci-Fi Sitcom Toon demo (MIT): theremin, analogue bass, square arpeggio, retro drum machine, vibes, rhodes,
tremolo strings; the series theme, a record-scratch stop, a time-lapse arpeggio, a lonely night pad.
All cue times come from events.json (exported from story.js), so each cue's first beat lands on its cut.
Usage: $LIB/.venv/bin/python music/score.py"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
E = json.load(open(os.path.join(ROOT, 'events.json'))); DUR = E['dur']
CUE = {e['name']: e for e in E['ev'] if e['type'] == 'cue'}
SR = 48000; N = int(DUR * SR); BEAT = .5
rng = np.random.default_rng(11)

# ———————————————— basics ————————————————
def tt(d): return np.arange(int(round(d * SR))) / SR
def mf(m): return 440 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
def M(s):   # 'D5' → 74
    n, o = (s[:2], s[2:]) if len(s) > 2 and s[1] in '#b' else (s[:1], s[1:]); return 12 * (int(o) + 1) + NOTE[n]
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def adsr(n, a=.005, d=.1, s=.6, r=.1, hold=None):
    e = np.zeros(n); A, D, R = int(a * SR), int(d * SR), int(r * SR); H = n - R if hold is None else int(hold * SR)
    H = max(H, 1); i = np.arange(n)
    e = np.where(i < A, i / max(A, 1), np.where(i < A + D, 1 - (1 - s) * (i - A) / max(D, 1), s))
    rel = np.clip(1 - (i - H) / max(R, 1), 0, 1); e = np.where(i >= H, e[min(H, n - 1)] * rel, e)
    return e
def saw(ph): return 2 * (ph % 1) - 1
def sq(ph, w=.5): return np.where(ph % 1 < w, 1., -1.)
def tri(ph): return 2 * np.abs(2 * (ph % 1) - 1) - 1

class Bus:
    def __init__(s, name): s.name = name; s.b = np.zeros((N, 2))
    def add(s, x, at, g=1., pan=0.):
        st = int(round(at * SR))
        if x.ndim == 1: l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; x = np.stack([x * l, x * r], 1)
        if st < 0: x = x[-st:]; st = 0
        e = min(N, st + len(x));
        if e > st: s.b[st:e] += x[:e - st] * g
    def cut(s, t0, t1, fade=.008):   # silence a range (hard cut)
        a, b = int(t0 * SR), int(t1 * SR); f = int(fade * SR)
        s.b[a:b] = 0
        if a - f > 0: s.b[a - f:a] *= np.linspace(1, 0, f)[:, None]
BUS = {k: Bus(k) for k in ['drums', 'bass', 'lead', 'harm', 'fx']}

# ———————————————— instruments ————————————————
def theremin(notes, glide=.07, vib=.32, rate=5.7, bright=.14, v=1.):
    """notes: [(t, dur, midi)] played legato; returns (start, signal)"""
    t0 = notes[0][0]; t1 = max(t + d for t, d, _ in notes) + .25; n = int((t1 - t0) * SR)
    target = np.full(n, float(notes[0][2])); amp = np.zeros(n)
    for t, d, m in notes:
        a, b = int((t - t0) * SR), int((t + d - t0) * SR); target[a:] = m
        env = adsr(b - a + int(.12 * SR), .035, .08, .85, .12, hold=d); amp[a:a + len(env)] = np.maximum(amp[a:a + len(env)], env[:n - a])
    k = 1 - np.exp(-1 / (glide * SR))
    from scipy.signal import lfilter
    mid = lfilter([k], [1, -(1 - k)], target, zi=[target[0] * (1 - k)])[0]
    # vibrato fades in 150 ms after each note starts
    vib_env = np.zeros(n)
    for t, d, m in notes:
        a = int((t - t0) * SR); L = int((d + .12) * SR); w = np.clip((np.arange(L) / SR - .15) / .25, 0, 1); vib_env[a:a + L] = np.maximum(vib_env[a:a + L], w[:n - a])
    ph_v = np.arange(n) / SR * rate * 2 * np.pi
    f = mf(mid + vib * vib_env * np.sin(ph_v)); ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) + bright * np.sin(4 * np.pi * ph) + .05 * np.sin(6 * np.pi * ph)
    return t0, lp(x * amp, 5000) * v
def bass(t, d, m, v=1., cut=900):
    n = int((d + .06) * SR); ph = np.cumsum(np.full(n, mf(m))) / SR
    x = .7 * saw(ph) + .6 * np.sin(2 * np.pi * ph * .5 * 2) ; e = adsr(n, .004, .15, .55, .05, hold=d)
    fe = cut * (.35 + .65 * np.exp(-np.arange(n) / SR / .12))
    y = np.zeros(n); seg = 256
    for i in range(0, n, seg): y[i:i + seg] = lp(x[max(0, i - 2048):i + seg], fe[i])[-len(x[i:i + seg]):]
    return y * e * v
def pluck(t, d, m, v=1., w=.3, cut=3200):
    n = int((d + .15) * SR); ph = np.cumsum(np.full(n, mf(m))) / SR
    return lp(sq(ph, w) * adsr(n, .002, .09, .25, .1, hold=d), cut) * v
def pad(d, ms, v=1., cut=1600, att=.3):
    n = int((d + .6) * SR); x = np.zeros(n)
    for m in ms:
        for dt in (-.08, 0, .09):
            ph = np.cumsum(np.full(n, mf(m + dt))) / SR + rng.random(); x += saw(ph)
    return lp(x / len(ms) / 3, cut, 2) * adsr(n, att, .3, .8, .5, hold=d) * v
def rhodes(d, m, v=1.):
    n = int((d + .8) * SR); tn = np.arange(n) / SR; f = mf(m)
    x = np.sin(2 * np.pi * f * tn) * np.exp(-tn / 1.6) + .35 * np.sin(2 * np.pi * f * 2 * tn) * np.exp(-tn / .35) + .12 * np.sin(2 * np.pi * f * 7.1 * tn) * np.exp(-tn / .04)
    return x * (1 + .15 * np.sin(2 * np.pi * 4.5 * tn)) * adsr(n, .003, .2, 1, .3, hold=d) * v
def vibes(d, m, v=1.):
    n = int(1.6 * SR); tn = np.arange(n) / SR; f = mf(m)
    x = np.sin(2 * np.pi * f * tn) * np.exp(-tn / .9) + .3 * np.sin(2 * np.pi * f * 4 * tn) * np.exp(-tn / .2) + .1 * np.sin(2 * np.pi * f * 10 * tn) * np.exp(-tn / .05)
    return x * (1 + .35 * np.sin(2 * np.pi * 5.5 * tn)) * v
def xylo(m, v=1.):
    n = int(.5 * SR); tn = np.arange(n) / SR; f = mf(m)
    return (np.sin(2 * np.pi * f * tn) * np.exp(-tn / .18) + .4 * np.sin(2 * np.pi * f * 3.93 * tn) * np.exp(-tn / .05) + .2 * hp(rng.standard_normal(n), 3000) * np.exp(-tn / .004)) * v
def ks(m, d=1.2, v=1., bright=.5):   # Karplus-Strong nylon string
    n = int(d * SR); f = mf(m); L = int(SR / f); buf = lp(rng.standard_normal(L), 2000 + 4000 * bright); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = .5 * (buf[i % L] + buf[(i + 1) % L]) * .996
    return out * v
def tuba(t, d, m, v=1.):
    n = int((d + .08) * SR); tn = np.arange(n) / SR; f = mf(m) * (1 - .06 * np.exp(-tn / .03))
    ph = np.cumsum(f) / SR; x = saw(ph) + .5 * np.sin(2 * np.pi * ph)
    return lp(x, 700) * adsr(n, .02, .1, .7, .06, hold=d) * v
def wobble_lead(notes, v=1.):   # jelly wobble lead: wide, fast vibrato
    return theremin(notes, glide=.04, vib=.7, rate=7.5, bright=.35, v=v)
def brass(d, ms, v=1.):
    n = int((d + .2) * SR); x = np.zeros(n)
    for m in ms:
        for dt in (-.1, .1): ph = np.cumsum(np.full(n, mf(m + dt))) / SR + rng.random(); x += saw(ph)
    e = adsr(n, .01, .15, .5, .15, hold=d); fe = 400 + 3200 * np.exp(-np.arange(n) / SR / .15)
    y = np.zeros(n)
    for i in range(0, n, 256): y[i:i + 256] = lp(x[max(0, i - 2048):i + 256], fe[i])[-len(x[i:i + 256]):]
    return y * e * v / len(ms)
def strings_trem(d, ms, v=1., rise=0):
    n = int(d * SR); x = np.zeros(n); tn = np.arange(n) / SR
    for m in ms:
        for dt in (-.12, 0, .12): ph = np.cumsum(mf(m + dt + rise * tn / d)) / SR + rng.random(); x += saw(ph)
    return lp(x, 2600) * (.55 + .45 * np.sin(2 * np.pi * 13 * tn)) * adsr(n, .08, .1, 1, .02, hold=d - .02) * v / len(ms)
# Drums
def kick(v=1.):
    n = int(.4 * SR); tn = np.arange(n) / SR; f = 45 + 95 * np.exp(-tn / .04)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tn / .18) + .3 * hp(rng.standard_normal(n), 2000) * np.exp(-tn / .003)) * v
def snare(v=1.):
    n = int(.3 * SR); tn = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1200, 7000) * np.exp(-tn / .07) * .8 + np.sin(2 * np.pi * 190 * tn) * np.exp(-tn / .04) * .6) * v
def hat(v=1., open_=False):
    n = int((.25 if open_ else .06) * SR); tn = np.arange(n) / SR
    return lp(hp(rng.standard_normal(n), 6500), 12000) * np.exp(-tn / (.08 if open_ else .012)) * v
def clap(v=1.):
    n = int(.25 * SR); tn = np.arange(n) / SR; e = sum(np.exp(-np.maximum(tn - k * .011, 0) / .006) * (tn >= k * .011) for k in range(3)) + .5 * np.exp(-tn / .08)
    return bp(rng.standard_normal(n), 900, 5000) * e * v
def crash(v=1., d=2.2):
    n = int(d * SR); tn = np.arange(n) / SR
    x = lp(hp(rng.standard_normal(n), 3500), 11000) * np.exp(-tn / .7) + .25 * sum(np.sin(2 * np.pi * f * tn) for f in (2523, 3811, 5123, 6579)) / 4 * np.exp(-tn / .4)
    return hp(x, 2500) * v
def tom(m=45, v=1.):
    n = int(.5 * SR); tn = np.arange(n) / SR; f = mf(m) * (1 + .5 * np.exp(-tn / .05))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tn / .2) * v
def brush(v=1., d=.18):
    n = int(d * SR); tn = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2500, 9000) * np.sin(np.pi * tn / d) ** 1.5 * v
def ride(v=1.):
    n = int(.9 * SR); tn = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 3000, 9000) * np.exp(-tn / .3) * .8 + .12 * sum(np.sin(2 * np.pi * f * tn + 3 * np.sin(2 * np.pi * f * 1.41 * tn)) for f in (3150, 4870)) / 2 * np.exp(-tn / .25) + lp(hp(rng.standard_normal(n), 5000), 10000) * np.exp(-tn / .02) * .6
    return hp(x, 2500) * v
def rim(v=1.):
    n = int(.08 * SR); tn = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1700 * tn) * np.exp(-tn / .012) + bp(rng.standard_normal(n), 2000, 6000) * np.exp(-tn / .004)) * v
def shaker(v=1.):
    n = int(.09 * SR); tn = np.arange(n) / SR
    return lp(hp(rng.standard_normal(n), 4500), 10000) * np.sin(np.pi * tn / .09) ** 2 * v
def noise_riser(d, v=1.):
    n = int(d * SR); x = rng.standard_normal(n); y = np.zeros(n)
    for i in range(0, n, 512):
        f = 300 * (8000 / 300) ** (i / n); y[i:i + 512] = bp(x[max(0, i - 4096):i + 512], f * .7, min(f * 1.4, 20000))[-len(x[i:i + 512]):]
    return y * (np.arange(n) / n) ** 2 * v
def rev_swell(d, ms, v=1.):
    x = pad(d, ms, 1, 3000, .02)[:int(d * SR)]; e = (np.arange(len(x)) / len(x)) ** 3; return x * e * v

# Beat helpers
def at(cue, beat): return CUE[cue]['t0'] + beat * BEAT
def swing(b, amt=.16): return b + (amt if (b * 2) % 2 == 1 else 0)

D, L, H, F = BUS['drums'], BUS['lead'], BUS['harm'], BUS['fx']; B = BUS['bass']

def accordion(d, ms, v=1., trem=6.0):   # two slightly detuned reeds per note + bellows tremolo
    n = int((d + .05) * SR); tn = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for dt in (-.07, .07):
            ph = np.cumsum(np.full(n, mf(m + dt))) / SR + rng.random(); x += .6 * sq(ph, .38) + .4 * saw(ph)
    x = lp(x, 2600) * (1 + .18 * np.sin(2 * np.pi * trem * tn))
    return x * adsr(n, .025, .08, .8, .05, hold=d) * v / len(ms)
def pizz(m, v=1.):
    n = int(.35 * SR); tn = np.arange(n) / SR; f = mf(m)
    return lp(saw(np.cumsum(np.full(n, f)) / SR), 900) * np.exp(-tn / .09) * v
def at(cue, beat): return CUE[cue]['t0'] + beat * BEAT

# ———————————————— office theme: A minor, a bouncy stand-up march under the dialogue ————————————————
TH_CH = [([M('A2'), M('C3'), M('E3')], M('A1')), ([M('F2'), M('A2'), M('C3')], M('F1')),
         ([M('C3'), M('E3'), M('G3')], M('C2')), ([M('E2'), M('G#2'), M('B2'), M('D3')], M('E1'))]
def theme_band(cue, bars, gain=1., drums=True, arp=True):
    base = CUE[cue]['t0']
    for bi in range(bars):
        ch, root = TH_CH[bi % 4]; tb = base + bi * 4 * BEAT
        H.add(pad(4 * BEAT, [m + 12 for m in ch], .5, 1600, .05), tb, .45 * gain)
        for k in range(8):
            m = [root, root + 12, root + 7, root + 12, root, root + 12, root + 7, root + 10][k] + 12
            B.add(bass(0, .2, m, 1., 1000), tb + k * BEAT / 2, .5 * gain)
        if arp:
            for k in range(16):
                m = (ch + [ch[0] + 12])[k % 4] + 24
                H.add(pluck(0, .08, m, 1., .3, 2800), tb + k * BEAT / 4, .1 * gain, pan=.35 * (1 if k % 2 else -1))
        if drums:
            for k in range(4):
                if k in (0, 2): D.add(kick(1), tb + k * BEAT, .8 * gain)
                if k in (1, 3): D.add(snare(1), tb + k * BEAT, .38 * gain); D.add(clap(1), tb + k * BEAT, .2 * gain)
            for k in range(8): D.add(hat(1), tb + k * BEAT / 2, (.2 if k % 2 else .12) * gain, pan=.3)
THEME = [(0, 1, 'A4'), (1, .5, 'C5'), (1.5, .5, 'B4'), (2, 1, 'A4'), (3, 1, 'E5'), (4, .5, 'D5'), (4.5, .5, 'C5'), (5, 1, 'B4'), (6, 2, 'G#4'),
         (8, .5, 'A4'), (8.5, .5, 'E5'), (9, 1, 'A5'), (10, .5, 'G5'), (10.5, .5, 'F5'), (11, 1, 'E5'), (12, 1, 'D5'), (13, .5, 'C5'), (13.5, .5, 'B4'), (14, 1, 'C5'), (15, 1, 'A4'),
         (16, 1, 'A4'), (17, .5, 'C5'), (17.5, .5, 'B4'), (18, 1, 'A4'), (19, 1, 'E5'), (20, .5, 'D5'), (20.5, .5, 'C5'), (21, 1, 'B4'), (22, 1.5, 'E4')]
def theme_melody(cue, beats_max, gain=1., octave=0, rate=5.7):
    base = CUE[cue]['t0']; ns = [(base + b * BEAT, d * BEAT - .02, M(n) + octave) for b, d, n in THEME if b < beats_max]
    t0, x = theremin(ns, rate=rate); L.add(x, t0, .45 * gain, pan=-.1)

c = CUE['theme']
D.add(kick(1.2), c['t0'], .5)
nb = int((c['t1'] - c['t0']) / (4 * BEAT)) + 1
theme_band('theme', nb, .85)
theme_melody('theme', 24, .8)
for b in BUS.values(): b.cut(c['t1'], DUR, .01)   # the record scratch (foley) stops the band dead

# ———————————————— PO talks: low tremolo strings + a slow pizzicato walk, getting heavier ————————————————
c = CUE['tension']; base = c['t0']; d = c['t1'] - base
H.add(strings_trem(d, [M('D3'), M('A3'), M('C4'), M('F4')], 1, rise=1), base, .18)
walk = ['D2', 'F2', 'A2', 'C3', 'D3', 'C3', 'A2', 'F2']
k = 0; tt_ = base
while tt_ < c['t1'] - .3:
    B.add(pizz(M(walk[k % 8]) + 12, 1), tt_, .4); k += 1; tt_ += BEAT
for b in BUS.values(): b.cut(c['t1'], DUR, .01)

# ———————————————— the time-lapse: the theme's chords as a racing arpeggio, ticking faster, light fading ————————————————
c = CUE['lapse']; base = c['t0']; d = c['t1'] - base
tt_ = base; k = 0
while tt_ < c['t1'] - .05:
    ch, root = TH_CH[(k // 16) % 4]
    m = (ch + [ch[0] + 12])[k % 4] + 24
    br = 3200 - 2200 * (tt_ - base) / d   # the day dims: brightness falls
    H.add(pluck(0, .07, m, 1., .3, br), tt_, .16, pan=.35 * (1 if k % 2 else -1))
    if k % 4 == 0: B.add(bass(0, .15, root + 12, 1., 800), tt_, .4)
    if k % 2 == 0: D.add(hat(1), tt_, .1, pan=.3)
    k += 1; tt_ += .125
H.add(pad(d, [M('A3'), M('C4'), M('E4')], 1, 1200, 1.5), base, .2)
for b in BUS.values(): b.cut(c['t1'], DUR, .02)

# ———————————————— night: one lonely pad and a far-off vibes note ————————————————
c = CUE['night']; base = c['t0']; d = c['t1'] - base
H.add(pad(d, [M('F3'), M('A3'), M('C4'), M('E4')], 1, 900, .4), base, .28)
for i, m in enumerate([M('E5'), M('C5'), M('A4')]): H.add(vibes(1.4, m, 1), base + .6 + i * 1.0, .12, pan=-.2 + i * .2)
for b in BUS.values(): b.cut(c['t1'] + .9, DUR, .3)

# ———————————————— the lesson: warm rhodes + theremin, the theme slowed down ————————————————
c = CUE['reprise']; base = c['t0']
for bi in range(4):
    ch, root = TH_CH[bi % 4]; tb = base + bi * 2
    for i, m in enumerate(ch): H.add(rhodes(1.9, m + 24, 1), tb + i * .03, .16, pan=-.2 + i * .15)
    B.add(bass(0, 1.9, root + 12, .7, 500), tb, .3)
    D.add(brush(.8), tb + 1, .08); D.add(brush(.6), tb + 1.5, .06)
t0, x = theremin([(base + .5 + b * BEAT, d * BEAT - .02, M(n)) for b, d, n in THEME[:9]], vib=.3, rate=5.0, bright=.06)
L.add(x, t0, .22)
for b in BUS.values(): b.cut(c['t1'] - .01, DUR, .2)

# ———————————————— the series stamp: a short button ————————————————
c = CUE['finale']; base = c['t0']
D.add(crash(1.0, 2.0), base, .35); D.add(kick(1.2), base, .8); D.add(tom(45, 1), base, .4)
H.add(brass(.8, [M('A3'), M('C4'), M('E4'), M('A4')], 1), base, .35)
tb = base + .3
t0, bt = theremin([(tb, .14, M('A5')), (tb + .16, .14, M('E5')), (tb + .32, .4, M('A5'))], glide=.03, vib=.3); L.add(bt, t0, .32)
D.add(tom(50, 1), tb + .32, .22)

# ———————————————— reverb + bus ————————————————
def ir(d=2.0, decay=.45, lpf=5000, pre=.015):
    n = int(d * SR); tn = np.arange(n) / SR
    x = np.stack([lp(rng.standard_normal(n), lpf) * np.exp(-tn / decay), lp(rng.standard_normal(n), lpf) * np.exp(-tn / decay)], 1)
    x[:int(pre * SR)] = 0; return x / np.sqrt((x ** 2).sum(0))
def spring_ir(d=1.2):
    n = int(d * SR); tn = np.arange(n) / SR; ch = np.sin(2 * np.pi * (1800 * tn - 700 * tn ** 2)) * np.exp(-tn / .05) * .3
    x = np.stack([rng.standard_normal(n), rng.standard_normal(n)], 1) * np.exp(-tn / .35)[:, None]; x[:, 0] += ch; x[:, 1] += np.roll(ch, 300)
    x = np.stack([bp(x[:, 0], 300, 4500), bp(x[:, 1], 300, 4500)], 1); x[:int(.02 * SR)] = 0; return x / np.sqrt((x ** 2).sum(0))
def conv(x, h): return np.stack([fftconvolve(x[:, c], h[:, c])[:N] for c in range(2)], 1)
room, spr = ir(), spring_ir()
send = {'drums': .08, 'bass': .0, 'lead': .28, 'harm': .22, 'fx': .2}
out = sum(b.b for b in BUS.values()) + conv(sum(BUS[k].b * send[k] for k in ['drums', 'harm', 'fx']), room) * .9 + conv(BUS['lead'].b * send['lead'], spr) * 1.1
# hard cuts and dead air must be truly silent: cut the reverb tails too
for c0, c1 in [(CUE['theme']['t1'] + .02, CUE['tension']['t0'] - .01)]:
    a, b = int(c0 * SR), int(c1 * SR); out[a:b] = 0; f = int(.01 * SR); out[a - f:a] *= np.linspace(1, 0, f)[:, None]
CUE_GAIN = {'tension': 1.3, 'night': 1.4, 'reprise': 1.4}
gain = np.ones(N)
for k, gk in CUE_GAIN.items():
    a0, a1 = int(CUE[k]['t0'] * SR), min(N, int((CUE[k]['t1'] + .6) * SR)); gain[a0:a1] = gk
gain = np.convolve(gain, np.ones(480) / 480, mode='same'); out *= gain[:, None]
out = np.stack([hp(out[:, c], 30) for c in range(2)], 1)
pk = np.abs(out).max(); out = out / pk * .89
os.makedirs(os.path.join(HERE, 'stems'), exist_ok=True)
for k, b in BUS.items(): sf.write(os.path.join(HERE, 'stems', k + '.wav'), (b.b / pk * .89).astype(np.float32), SR)
sf.write(os.path.join(HERE, 'score.wav'), out.astype(np.float32), SR)
X = np.abs(np.fft.rfft(out.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR); tot = X.sum()
for a, b in [(20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000)]: print(f'{a:>5}-{b:<5} Hz  {10 * np.log10(X[(fr >= a) & (fr < b)].sum() / tot):6.1f} dB')
print('score.wav', DUR, 's  peak norm', round(pk, 3))
