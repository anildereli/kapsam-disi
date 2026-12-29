"""Fallback mux for ffmpeg 6 (core/render/mux.sh needs ffmpeg 7+): normalise mix.wav to -14 LUFS with a 4x-oversampled
true-peak limiter (-1.5 dBTP) in numpy, then mux with ffmpeg (grain 2, x264 crf 19, AAC 256k), then measure.
Usage: python finish.py out/video.mp4 mix.wav sprint-portali.mp4"""
import sys, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
V, A, O = sys.argv[1:4]
def lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = r[r.rfind('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(1)), float(re.search(r'Peak:\s+(-?[\d.inf]+) dBFS', tail).group(1))
x, sr = sf.read(A); I, P = lufs(A); print('mix: %.1f LUFS, true peak %.1f dB' % (I, P))
tmp = 'out/_mixnorm.wav'
for it in range(4):
    y = x * 10 ** ((-14 - I) / 20)
    ceil = 10 ** (-1.6 / 20)
    up = np.abs(resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(y)]   # inter-sample peaks
    look = int(.005 * sr)
    need = np.minimum(1, ceil / np.maximum(up, 1e-9))
    g = -maximum_filter1d(-need, 2 * look + 1)                         # min over ±5 ms window → attack ahead of the peak
    g = uniform_filter1d(g, look)                                       # smooth
    rel = np.exp(-1 / (.12 * sr)); gg = g.copy()                        # release
    for i in range(1, len(gg)):
        if gg[i] > gg[i - 1]: gg[i] = gg[i - 1] * rel + gg[i] * (1 - rel)
    sf.write(tmp, (y * gg[:, None]).astype(np.float32), sr, subtype='FLOAT')
    I2, P2 = lufs(tmp); print('norm pass %d: %.2f LUFS, TP %.2f' % (it, I2, P2))
    if abs(I2 + 14) < .3: break
    I = I - (-14 - I2)    # nudge for the limiter's loss
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', V, '-i', tmp, '-filter_complex', '[0:v]fps=24,noise=c0s=2:allf=t,format=yuv420p[v]',
                '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-r', '24', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
                '-movflags', '+faststart', '-shortest', O], check=True)
print('film: %.2f LUFS, TP %.2f' % lufs(O))
