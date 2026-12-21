"""crowd.py — a synthesized studio audience for the sitcom beats: laughs, "oooh" (surprise) and applause.
Every voice is a glottal pulse train through vowel formants; a crowd is 15–35 of them with their own pitch, tempo, timing and place
in the stereo field, put in a small room. No samples. Used by mix.py.  laugh(d, n), ooh(d, n), applause(d) → stereo float arrays."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
rng = np.random.default_rng(23)

def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR * .45)], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def saw(ph): return 2 * (ph % 1) - 1
def slow_noise(n, rate, amt):   # smooth random wobble (pitch jitter)
    k = max(2, int(n / SR * rate) + 2); pts = rng.standard_normal(k)
    return 1 + amt * np.interp(np.arange(n), np.linspace(0, n, k), pts)

# formants (Hz) and relative gains: open "a" (ha-ha), "e" (he-he), "ı" (hı-hı), "o"/"u" for the oooh
VOWEL = {'a': ((780, 1150, 2600), (1, .55, .22)), 'e': ((520, 1800, 2500), (1, .45, .2)),
         'ı': ((420, 1500, 2450), (1, .35, .15)), 'o': ((480, 820, 2500), (1, .5, .12)), 'u': ((330, 820, 2300), (1, .35, .08))}
def formant(src, vowel, female):
    fs, gs = VOWEL[vowel]; k = 1.14 if female else 1.0
    return sum(g * bp(src, f * k * .9, f * k * 1.1) for f, g in zip(fs, gs))

def room(x, d=.9, decay=.28, wet=.3):
    n = int(d * SR); tn = np.arange(n) / SR
    h = np.stack([lp(rng.standard_normal(n), 4500) * np.exp(-tn / decay) for _ in range(2)], 1); h[:int(.012 * SR)] = 0
    h /= np.sqrt((h ** 2).sum(0))
    return x + wet * np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in range(2)], 1)
def place(buf, x, at, g, pan):
    st = int(at * SR); e = min(len(buf), st + len(x))
    if e <= st: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[st:e, 0] += x[:e - st] * g * l; buf[st:e, 1] += x[:e - st] * g * r
def norm(x, p=.9): m = np.abs(x).max(); return x * p / m if m > 0 else x

def laugh_voice(d, f0, rate, female, vowel):
    """one person laughing: 'ha-ha-ha' bursts, pitch falling inside each burst and over the whole laugh, slowing down at the end"""
    n = int(d * SR); tn = np.arange(n) / SR
    r = rate * (1 - .35 * (tn / d) ** 1.5)                           # the laugh slows as it runs out
    syl = np.cumsum(r) / SR; fr = syl % 1
    f = f0 * (1 + .22 * np.exp(-tn / .35)) * (1 - .12 * tn / d) * (1 + .09 * (1 - fr)) * slow_noise(n, 9, .025)
    ph = np.cumsum(f) / SR
    on = 1 - np.exp(-fr / .015)
    voiced = on * np.exp(-fr / .2) * (fr < .62)
    asp = np.exp(-fr / .035)                                          # the "h" of each "ha"
    src = lp(saw(ph), 3200) * voiced + .22 * bp(rng.standard_normal(n), 700, 4000) * asp + .04 * rng.standard_normal(n) * voiced
    env = (1 - np.exp(-tn / .04)) * np.exp(-np.maximum(tn - d * .45, 0) / (d * .22)) * np.clip((d - tn) / .2, 0, 1)
    return lp(formant(src, vowel, female), 5000) * env

def laugh(d=1.8, n=30):
    """a studio audience laughing for about d seconds"""
    out = np.zeros((int((d + 1.0) * SR), 2))
    for i in range(n):
        female = rng.random() < .5
        f0 = rng.uniform(175, 290) if female else rng.uniform(95, 165)
        vowel = rng.choice(['a', 'a', 'a', 'e', 'ı'])
        dv = d * rng.uniform(.45, 1.0); start = min(rng.exponential(.09), .45)
        g = rng.lognormal(0, .45) * (1.3 if i < 3 else 1)               # a few loud laughers stand out
        place(out, laugh_voice(dv, f0, rng.uniform(4.3, 6.4), female, vowel), start, g, rng.uniform(-.8, .8))
    tn = np.arange(len(out)) / SR                                       # breathy murmur under the voices
    bed = bp(rng.standard_normal(len(out)), 250, 2600) * np.clip(tn / .12, 0, 1) * np.exp(-np.maximum(tn - d * .5, 0) / (d * .3))
    out += np.stack([bed, np.roll(bed, 700)], 1) * .01 * n ** .5
    return norm(room(out, wet=.35))

def ooh_voice(d, f0, female, rise=.18, fall=.2):
    """one 'oooOOooh': rises then falls, vowel closing from o to u"""
    n = int(d * SR); tn = np.arange(n) / SR; p = tn / d
    contour = 1 + rise * np.sin(np.pi * np.clip(p / .45, 0, 1) / 2) - (rise + fall) * np.clip((p - .45) / .55, 0, 1) ** 1.4
    f = f0 * contour * (1 + .006 * np.sin(2 * np.pi * 5.2 * tn)) * slow_noise(n, 6, .012)
    src = lp(saw(np.cumsum(f) / SR), 2200) + .05 * rng.standard_normal(n)
    x = formant(src, 'o', female) * (1 - p) + formant(src, 'u', female) * p
    env = np.clip(tn / .12, 0, 1) * np.clip((d - tn) / .35, 0, 1)
    return x * env

def ooh(d=1.0, n=24):
    """a studio audience going 'oooh' (surprise, disbelief)"""
    out = np.zeros((int((d + .9) * SR), 2))
    for i in range(n):
        female = rng.random() < .5
        f0 = rng.uniform(185, 270) if female else rng.uniform(105, 160)
        dv = d * rng.uniform(.8, 1.05)
        place(out, ooh_voice(dv, f0, female, rng.uniform(.12, .25), rng.uniform(.15, .3)), rng.uniform(0, .09), rng.lognormal(0, .3), rng.uniform(-.8, .8))
    return norm(room(out, wet=.4))

def applause(d=3.0, people=45, whoops=2):
    """applause that swells in and thins out, with a couple of 'whoo!'s"""
    out = np.zeros((int((d + .8) * SR), 2)); clap_n = int(.05 * SR); ct = np.arange(clap_n) / SR
    for i in range(people):
        per = 1 / rng.uniform(3.8, 6.2); tc = rng.uniform(0, .25); stop = d * rng.uniform(.55, 1.0)
        lo = rng.uniform(700, 1500); hi = lo * rng.uniform(2.2, 4); pan = rng.uniform(-.85, .85); g = rng.lognormal(0, .35)
        clap = bp(rng.standard_normal(clap_n), lo, hi) * np.exp(-ct / rng.uniform(.006, .011))
        while tc < stop:
            place(out, clap * rng.uniform(.7, 1.1), tc, g, pan); tc += per * rng.uniform(.9, 1.1)
    tn = np.arange(len(out)) / SR
    out *= (np.clip(tn / .25, 0, 1) * np.clip((d - tn) / (d * .5), 0, 1) ** .7)[:, None]
    for k in range(whoops):   # a high 'whoo!' rising
        wd = .55; f0 = rng.uniform(260, 320); x = ooh_voice(wd, f0, True, rise=.55, fall=-.3)
        place(out, x, rng.uniform(.15, .6) + k * .5, 2.2, rng.uniform(-.5, .5))
    return norm(room(out, wet=.3))

if __name__ == '__main__':   # quick listen: python crowd.py → crowd_test.wav
    import soundfile as sf
    parts = [laugh(1.8, 30), np.zeros((SR // 2, 2)), ooh(1.0, 24), np.zeros((SR // 2, 2)), applause(3.0)]
    sf.write('crowd_test.wav', np.concatenate(parts).astype(np.float32), SR)
