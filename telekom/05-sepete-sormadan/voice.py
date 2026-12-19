"""Kapsam Dışı · Demo Değil, Review. Voice post-processing: out/raw/<id>.wav (edge-tts, 24 kHz) → voices/<id>.wav (48 kHz, per character)
+ voices/dur.json (durations) + voices/lips.json (lip sync: openness o and brightness b per 1/24 s).
YAZILIMCI (deadpan): light saturation + low-mid bump. MİRA: presence boost.
TESTÇİ and PO are remote: a video-call band (250 Hz – 5 kHz) with a touch of codec grit. Leading/trailing silence trimmed.
Adapted from the Sci-Fi Sitcom Toon demo (MIT); librosa replaced with soxr + numpy.
Usage: $LIB/.venv/bin/python voice.py"""
import json, os, numpy as np, soundfile as sf, soxr
from scipy.signal import lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))
os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)

def peq(x, f, gain_db, q=1.0):   # peaking EQ (RBJ biquad)
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)

REMOTE = ('BERK', 'MÜŞTERİ', 'TESTÇİ', 'PO', 'AYŞE', 'AHMET', 'HİKMET', 'FÜSUN', 'CEREN', 'TARIK', 'EROL', 'CENK')   # joining from elsewhere: video-call band
dur, lips = {}, {}
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'out/raw', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR)
    a = np.abs(y); th = a.max() * .03; nz_ = np.where(a > th)[0]
    y = y[max(0, nz_[0] - int(.03 * SR)):nz_[-1] + int(.06 * SR)]   # trim edge-tts lead/tail silence
    # shorten long internal pauses (> .32 s) to .28 s so lines stay fluent
    env = np.convolve(np.abs(y) > th, np.ones(int(.02 * SR)), 'same') > 0
    keep = np.ones(len(y), bool); i = 0
    while i < len(y):
        if not env[i]:
            j = i
            while j < len(y) and not env[j]: j += 1
            cap = .3 if l['who'] == 'MİRA' else .26   # Mira keeps her breaths (series rule 12)
            if j - i > int(cap * SR): keep[i + int(cap / 2 * SR):j - int(cap / 2 * SR)] = False
            i = j
        else: i += 1
    y = y[keep]
    f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    y = y / (np.abs(y).max() + 1e-9) * .9
    if l['who'] in ('YAZILIMCI', 'KEREM', 'ORKUN'):
        sat = np.tanh(y * 2.4) / np.tanh(2.4); y = .72 * y + .28 * sat
        y = peq(y, 180, 2.5, .8); y = peq(y, 2800, -1.5, 1.0)
    elif l['who'] in REMOTE:
        from scipy.signal import butter, sosfilt
        if l['who'] in ('PO', 'HİKMET', 'TARIK', 'EROL', 'CENK'): y = peq(y, 2600, 3.0, 1.0)
        else: y = peq(y, 260, 3.0, .9)
        y = sosfilt(butter(4, [250, 5000], 'band', fs=SR, output='sos'), y)
        y = peq(y, 1500, 2.5, 1.2); sat = np.tanh(y * 2.2) / np.tanh(2.2); y = .8 * y + .2 * sat
    else:
        y = peq(y, 3200, 2.0, .9)
    y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    # lip sync: 50 ms RMS (normalised to the line's 95th percentile) + spectral centroid, every 1/24 s
    hop, win = SR // 24, int(.05 * SR); o, b = [], []
    pad = np.pad(y, (win // 2, win))
    frames = [pad[i:i + win] for i in range(0, len(y), hop)]
    hann = np.hanning(win); freqs = np.fft.rfftfreq(win, 1 / SR)
    rms = np.array([np.sqrt((fr ** 2).mean()) for fr in frames]); p = np.percentile(rms, 95) + 1e-9
    for fr, r in zip(frames, rms):
        S = np.abs(np.fft.rfft(fr * hann)); cen = (S * freqs).sum() / (S.sum() + 1e-9)
        o.append(round(float(np.clip((r / p - .1) / .8, 0, 1)), 2))
        b.append(round(float(np.clip((cen - 1200) / 2600, 0, 1)), 2))
    lips[l['id']] = {'o': o, 'b': b}
    print(l['id'], dur[l['id']])
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'), indent=0)
json.dump(lips, open(os.path.join(HERE, 'voices/lips.json'), 'w'))
