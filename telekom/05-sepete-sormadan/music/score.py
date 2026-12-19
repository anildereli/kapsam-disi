"""Kapsam Dışı · 05 Sepete Sormadan Koyma — original score, synthesized in numpy → music/score.wav (48k stereo, full film length) + music/stems/*.wav
Instruments adapted from the Sci-Fi Sitcom Toon demo (MIT): theremin, analogue bass, square arpeggio, retro drum machine, vibes, rhodes,
tremolo strings; plus festive ones for this episode: tuba + accordion polka, xylophone, glockenspiel, sleigh bells,
a tiptoe bassoon walk, woodblock and a ba-dum-tss.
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

# ———————————————— festive instruments ————————————————
def sleigh(v=1.):   # one shake of jingle bells: a few tiny inharmonic bells, smeared over ~30 ms
    n = int(.22 * SR); tn = np.arange(n) / SR; x = np.zeros(n)
    for k in range(6):
        o = int(rng.uniform(0, .03) * SR); f = rng.uniform(2300, 3300); tk = tn[:n - o]
        x[o:] += sum(np.sin(2 * np.pi * f * r * tk + rng.random() * 6) * a for r, a in ((1, 1), (1.58, .6), (2.31, .35))) * np.exp(-tk / .05)
    return hp(x + .3 * hp(rng.standard_normal(n), 6000) * np.exp(-tn / .02), 1800) * v / 6
def glock(m, v=1.):
    n = int(1.2 * SR); tn = np.arange(n) / SR; f = mf(m)
    return (np.sin(2 * np.pi * f * tn) * np.exp(-tn / .7) + .25 * np.sin(2 * np.pi * f * 2.76 * tn) * np.exp(-tn / .15) + .1 * np.sin(2 * np.pi * f * 5.4 * tn) * np.exp(-tn / .05)) * v
def wood(v=1., f=900):
    n = int(.06 * SR); tn = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tn) * np.exp(-tn / .012) + .3 * bp(rng.standard_normal(n), f, f * 3) * np.exp(-tn / .003)) * v
def bassoon(t, d, m, v=1.):   # reedy staccato double-reed: tuba body, brighter, a little nasal
    n = int((d + .05) * SR); tn = np.arange(n) / SR; ph = np.cumsum(np.full(n, mf(m)) * (1 + .004 * np.sin(2 * np.pi * 5 * tn))) / SR
    x = sq(ph, .32) + .6 * saw(ph)
    return bp(x, 180, 1800) * adsr(n, .012, .05, .6, .04, hold=d) * v

C_, F_, G_ = ([M('C4'), M('E4'), M('G4')], M('C2'), M('G2')), ([M('C4'), M('F4'), M('A4')], M('F1'), M('C2')), ([M('B3'), M('D4'), M('F4'), M('G4')], M('G1'), M('D2'))
PROG = [C_, F_, G_, C_]        # one chord per half bar (2 beats)
def polka(t0, t1, gain=1., bells=1., drums=1., stab=1., tuba_g=1.):
    """oom-pah: tuba on the beat, accordion stab on the off-beat, sleigh bells on the eighths"""
    k = 0; tb = t0
    while tb < t1 - .05:
        ch, r1, r2 = PROG[(k // 2) % 4]
        B.add(tuba(0, .2, r1 if k % 2 == 0 else r2, 1), tb, .55 * gain * tuba_g)
        H.add(accordion(.12, [m + 12 for m in ch], 1, 7.0), tb + BEAT / 2, .3 * gain * stab, pan=.15)
        if bells: H.add(sleigh(1), tb, .22 * gain * bells, pan=-.35); H.add(sleigh(.8), tb + BEAT / 2, .3 * gain * bells, pan=-.35)
        if drums:
            if k % 2 == 0: D.add(kick(1), tb, .5 * gain * drums)
            D.add(snare(1), tb + BEAT / 2, .12 * gain * drums); D.add(hat(1), tb + BEAT / 2, .12 * gain * drums, pan=.3)
        k += 1; tb += BEAT
MEL = [(0, .5, 'E5'), (.5, .5, 'G5'), (1, 1, 'C6'), (2, .5, 'B5'), (2.5, .5, 'A5'), (3, 1, 'G5'),
       (4, .5, 'F5'), (4.5, .5, 'A5'), (5, .5, 'G5'), (5.5, .5, 'F5'), (6, 1, 'E5'), (7, 1, 'C5'),
       (8, .5, 'E5'), (8.5, .5, 'G5'), (9, .5, 'C6'), (9.5, .5, 'D6'), (10, 1, 'E6'), (11, 1, 'C6'),
       (12, .5, 'B5'), (12.5, .5, 'D6'), (13, .5, 'G5'), (13.5, .5, 'B5'), (14, 2, 'C6')]
def melody(t0, t1, gain=1., accordion_lead=True, slow=1):
    for b, d, n in MEL:
        t = t0 + b * BEAT * slow
        if t >= t1 - .05: break
        L.add(xylo(M(n), 1), t, .3 * gain, pan=.2)
        if d >= 1: L.add(xylo(M(n), .6), t + BEAT / 2 * slow, .22 * gain, pan=.2)      # a little roll on the long notes
        L.add(glock(M(n) + 12, 1), t, .07 * gain, pan=-.2)
        if accordion_lead: L.add(accordion(d * BEAT * slow - .03, [M(n) - 12], 1, 6.0), t, .28 * gain, pan=-.05)

# ———————————————— 1b. the live demo hits a 503: sad trombone ————————————————
def trombone(d, m, wob=0., v=1.):
    n = int((d + .08) * SR); tn = np.arange(n) / SR
    f = mf(m) * (1 + .012 * np.sin(2 * np.pi * 5.5 * tn) * wob) * (1 - .015 * np.clip(tn / d, 0, 1) * wob)
    ph = np.cumsum(f) / SR; x = saw(ph) + .4 * sq(ph, .5)
    wah = 500 + 1100 * (.5 + .5 * np.sin(2 * np.pi * 5.5 * tn - 1.5)) if wob else 500 + 1300 * np.exp(-tn / .12) + 300
    y = np.zeros(n)
    for i in range(0, n, 256):
        fc = wah[i] if np.ndim(wah) else wah
        y[i:i + 256] = lp(x[max(0, i - 2048):i + 256], float(fc))[-len(x[i:i + 256]):]
    return y * adsr(n, .03, .08, .8, .08, hold=d) * v
TIP = ['D3', None, 'F3', None, 'A3', 'G#3', 'A3', None, 'D3', None, 'F3', None, 'A3', 'Bb3', 'A3', None]
def tiptoe(t0, t1, up=0, gain=1.):
    k = 0; tb = t0; walk = ['D2', 'A1', 'D2', 'A1', 'Bb1', 'F2', 'A1', 'E2']
    while tb < t1 - .05:
        n = TIP[k % 16]
        if n: L.add(bassoon(0, .12, M(n) + up + 12, 1), tb, .32 * gain, pan=.1)
        if k % 2 == 0: B.add(pizz(M(walk[(k // 2) % 8]) + 12 + up, 1), tb, .55 * gain)
        D.add(wood(1, 900 if k % 2 == 0 else 1250), tb, .14 * gain, pan=-.4 if k % 2 == 0 else .4)
        if k % 8 == 7: L.add(xylo(M('A6') + up, .7), tb, .12 * gain, pan=.5)
        k += 1; tb += BEAT / 2

# ———————————————— 1. refinement opens: the week's polka (C major) — stops dead on Mira's "Bir saniye" ————————————————
c = CUE['theme']
D.add(crash(.7, 1.4), c['t0'], .25); H.add(sleigh(1.2), c['t0'], .4)
polka(c['t0'], c['t1'] + 1)
melody(c['t0'], c['t1'] + 1)
for b in BUS.values(): b.cut(c['t1'], DUR, .01)   # the record scratch (foley) stops the party

# ———————————————— 2. tiptoe under the goal question ————————————————
c = CUE['tension']
tiptoe(c['t0'], c['t1'])
for b in BUS.values(): b.cut(c['t1'], DUR, .05)

# ———————————————— 3. the customer's view: a dreamy pad, a harp-like glock run, floating vibes ————————————————
c = CUE['dream']; d = c['t1'] - c['t0']
H.add(pad(d, [M('F3'), M('A3'), M('C4'), M('E4')], 1, cut=1800, att=.5), c['t0'], .5)
for i, m in enumerate(['C5', 'E5', 'G5', 'B5', 'D6', 'F6', 'A6', 'C7']): L.add(glock(M(m), 1), c['t0'] + i * .055, .16, pan=-.3 + i * .08)
k = 0; tb = c['t0'] + .6; ARP = ['F5', 'A5', 'C6', 'E6', 'C6', 'A5']
while tb < c['t1'] - .3:
    L.add(vibes(.45, M(ARP[k % 6]), 1), tb, .2, pan=.3 if k % 2 else -.3); k += 1; tb += BEAT / 2
for i, m in enumerate(['C7', 'A6', 'F6', 'D6', 'B5', 'G5', 'E5', 'C5']): L.add(glock(M(m), 1), c['t1'] - .5 + i * .05, .14)   # falling run as the portal closes
for b in BUS.values(): b.cut(c['t1'], DUR, .2)

# ———————————————— 4. ba-dum-tss ————————————————
c = CUE['rim']; t = c['t0']
D.add(snare(1), t, .5); D.add(tom(57, 1), t, .5)
D.add(tom(48, 1), t + .17, .6); D.add(kick(1), t + .17, .5)
D.add(crash(1, 1.1), t + .36, .45)

# ———————————————— 5. options, decision, ready, lesson: the polka, soft, a music box on top ————————————————
c = CUE['reprise']
polka(c['t0'], c['t1'], .55, bells=.6, drums=.0, stab=.7, tuba_g=.6)
for rep in range(4):
    t0 = c['t0'] + .5 + rep * 8 * BEAT * 2
    for b_, d_, n_ in MEL[:12]:
        t = t0 + b_ * BEAT * 2
        if t < c['t1'] - .3: L.add(glock(M(n_), 1), t, .16, pan=.15)
for b in BUS.values(): b.cut(c['t1'] - .01, DUR, .15)

# ———————————————— 5b. the PO decides: a small brass hit ————————————————
c = CUE['tada']; base = c['t0']
H.add(brass(.5, [M('G4'), M('C5'), M('E5')], 1), base, .25); D.add(crash(.6, 1.2), base, .2)

# ———————————————— 6. the follow card: ta-da! ————————————————
c = CUE['finale']; base = c['t0']
D.add(crash(1.0, 2.0), base, .35); D.add(kick(1.2), base, .8); D.add(tom(45, 1), base, .4)
H.add(brass(.9, [M('C4'), M('E4'), M('G4'), M('C5')], 1), base, .4); H.add(sleigh(1.3), base, .45)
for i, m in enumerate(['C6', 'E6', 'G6', 'C7']): L.add(glock(M(m), 1), base + .05 + i * .05, .18)
B.add(tuba(0, .5, M('C2'), 1), base, .6)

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
CUE_GAIN = {'tension': 1.15, 'dream': 1.1, 'reprise': 1.0}
gain = np.ones(N)
for k, gk in CUE_GAIN.items():
    if k not in CUE: continue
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
