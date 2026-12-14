"""Kapsam Dışı · Yılbaşına Yetişsin mix: procedural foley (events.json) + dialogue (voices/) + score (music/score.wav, ducked under dialogue) + ambience → mix.wav
Foley synthesis adapted from the Sci-Fi Sitcom Toon demo (MIT); new sounds for this film below.
Usage: LIB=<library> $LIB/.venv/bin/python mix.py   (run events.mjs, voice.py and music/score.py first)"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.environ.get('LIB', '/root/lemo-opuscar'), 'core/audio')); sys.path.insert(0, HERE)
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, click, clack, whoosh, pop, ding, thump, compress, limit, add
from scipy.ndimage import maximum_filter1d, uniform_filter1d
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR)
LINES = {l['id']: l for l in json.load(open(os.path.join(HERE, 'lines.json')))}
rng = np.random.default_rng(5)
def brown_(d):
    w = np.cumsum(nz(d)); w -= np.linspace(w[0], w[-1], len(w)); return norm(hp(w, 20))
def nz(d): return rng.standard_normal(int(round(d * SR)))   # same length as t_()
sfxb, vob, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))

def sweep(f0, f1, d, curve=1.0):
    tt = t_(d); f = f0 * (f1 / f0) ** ((tt / d) ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def fade(x, a=.005, r=.02):
    n = len(x); x = x.copy(); A, R = min(n, int(a * SR)), min(n, int(r * SR)); x[:A] *= np.linspace(0, 1, A); x[n - R:] *= np.linspace(1, 0, R); return x
def bpsweep(x, f0, f1, q=.35):
    out = np.zeros_like(x); n = len(x)
    for i in range(0, n, 480):
        f = f0 * (f1 / f0) ** (i / n); s = bp(x[max(0, i - 2400):i + 480], f * (1 - q), min(f * (1 + q), 20000)); out[i:i + 480] = s[-len(out[i:i + 480]):]
    return out

# —— cartoon foley (all synthesized)——
def plip():
    d = .12; x = np.zeros(int(d * SR)); s = sweep(900, 2600, .05) * env_exp(.05, .02); x[:len(s)] += s; x += bp(nz(d), 2000, 6000) * env_exp(d, .01) * .2; return norm(x)
def squeak(): d = .09; tt = t_(d); return norm(np.sin(2 * np.pi * (2000 + 500 * np.sin(2 * np.pi * 30 * tt)) * tt) * np.sin(np.pi * tt / d))
def tic(): d = .04; return norm(np.sin(2 * np.pi * 3200 * t_(d)) * env_exp(d, .008))
def gulp(): d = .22; x = sweep(420, 110, d, .6) * env_exp(d, .07); x[:int(.01 * SR)] += bp(nz(.01), 500, 3000) * .8; return norm(lp(x, 1200))
def cloth(): d = .3; return norm(lp(nz(d), 1500) * np.sin(np.pi * t_(d) / d) ** 2)
def rclick(): x = click(.8); b = np.sin(2 * np.pi * 1320 * t_(.07)) * env_exp(.07, .03) * .5; y = np.zeros(int(.1 * SR)); y[:len(x)] += x; y[int(.02 * SR):int(.02 * SR) + len(b)] += b; return norm(y)
def portal_open():
    d = 1.5; tt = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tt / .12)) / SR) * env_exp(d, .45)
    down = bpsweep(nz(d), 6000, 300, .4) * env_exp(d, .5)
    swirl = np.sin(2 * np.pi * np.cumsum(260 + 500 * (tt / d) + 120 * np.sin(2 * np.pi * 7 * tt)) / SR) * np.sin(np.pi * np.minimum(tt / d, 1)) * .35
    sp = hp(nz(d), 5000) * (rng.random(len(tt)) > .997) * 4
    return norm(boom * 1.0 + down * .7 + swirl + lp(sp, 12000) * .3)
def portal_hum(d):
    tt = t_(d); lfo = np.sin(2 * np.pi * .9 * tt)
    x = np.sin(2 * np.pi * 55 * tt + 2 * np.sin(2 * np.pi * 3 * tt)) * .6 + np.sin(2 * np.pi * 110.7 * tt) * .25 + bp(nz(d), 300, 900) * (.5 + .3 * lfo) * .5
    x += np.sin(2 * np.pi * np.cumsum(420 + 60 * lfo) / SR) * .08
    return fade(norm(x), .3, .4)
def portal_close(): d = .5; tt = t_(d); x = bpsweep(nz(d), 300, 3000, .4)[::-1] * np.linspace(0, 1, len(tt)) ** 2; x[-int(.12 * SR):] += thump(1, 60)[:int(.12 * SR)]; return norm(np.concatenate([x, thump(1, 55) * .8]))
def portal_whoosh(): d = .4; x = bpsweep(nz(d), 400, 4000, .3) * np.sin(np.pi * t_(d) / d) ** 2; return norm(x + np.sin(2 * np.pi * np.cumsum(np.linspace(200, 900, len(x))) / SR) * np.sin(np.pi * t_(d) / d) * .3)
def suck(): d = .35; x = bpsweep(nz(d), 3000, 250, .4) * np.linspace(.3, 1, int(d * SR)); return norm(np.concatenate([x, pop(.8)[:int(.12 * SR)] * .6]))
def whoosh_big(): return whoosh(.45)
def boing(): d = .7; tt = t_(d); f = 180 * (1 + .35 * np.sin(2 * np.pi * 16 * tt) * np.exp(-tt / .25)) * (1 + .6 * np.exp(-tt / .04)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .22))
def thud(): return norm(thump(1, 70) + np.pad(lp(nz(.15), 1200) * env_exp(.15, .03), (0, int(.2 * SR))))
def bubble(f0=300, f1=900, d=.07): return sweep(f0, f1, d, .8) * np.sin(np.pi * t_(d) / d)
def gurgle():
    out = np.zeros(int(.8 * SR))
    for k in range(9): b = bubble(150 + rng.random() * 200, 400 + rng.random() * 400, .05 + rng.random() * .05); s = int(rng.random() * .7 * SR); out[s:s + len(b)] += b[:len(out) - s]
    return norm(lp(out, 2000))
def glorp():
    d = .5; tt = t_(d); f = 260 + 500 * np.sin(np.pi * tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .6 * np.sin(2 * np.pi * 28 * tt)) * np.sin(np.pi * tt / d)
    return norm(lp(x, 1800) + gurgle()[:len(x)] * .5)
def slide(): d = .45; tt = t_(d); return norm(bp(nz(d), 500, 2500) * (.6 + .4 * np.sin(2 * np.pi * 22 * tt)) * np.sin(np.pi * tt / d))
def squish(): d = .18; return norm(bpsweep(nz(d), 600, 2500, .5) * env_exp(d, .05))
def wetblink(): d = .09; x = bp(nz(d), 700, 3000) * env_exp(d, .015); x[:int(.03 * SR)] += bubble(500, 1500, .03) * .6; return norm(x)
def slurp(d): tt = t_(d); am = (rng.random(len(tt)) > .9992).astype(float); am = uniform_filter1d(maximum_filter1d(am, int(.015 * SR)), int(.01 * SR)); return fade(norm(bp(nz(d), 900, 3200) * (.25 + am * 2) * np.sin(np.pi * tt / d) ** .5), .02, .05)
def page(): d = .22; tt = t_(d); return norm(hp(nz(d), 2500) * (rng.random(len(tt)) > .6) * np.sin(np.pi * tt / d))
def lick(): d = .3; return norm(bpsweep(nz(d), 1200, 400, .5) * np.sin(np.pi * t_(d) / d))
def chomp(): x = np.zeros(int(.3 * SR)); a = clack(1.4); b = clack(1.2); x[:len(a)] += a; x[int(.07 * SR):int(.07 * SR) + len(b)] += b; x[:int(.15 * SR)] += lp(nz(.15), 3000) * env_exp(.15, .03) * .5; return norm(x)
def coo():
    d = .75; tt = t_(d); f = 330 + 90 * np.sin(np.pi * np.minimum(tt / .5, 1)) - 60 * (tt > .5)
    return norm(lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .4 * np.sin(2 * np.pi * 24 * tt)) * np.sin(np.pi * tt / d), 1200))
def swish(): d = .2; return norm(bp(nz(d), 1500, 6000) * np.sin(np.pi * t_(d) / d) ** 2)
def shopbell(): a = ding(1); y = np.zeros(len(a) + int(.14 * SR)); y[:len(a)] += a; y[int(.14 * SR):] += ding(.7); return norm(y)
def cupset(): return norm(thump(.8, 140)[:int(.15 * SR)] + np.pad(click(.6), (0, int(.15 * SR) - len(click(.6)))))
def bloop(): return norm(bubble(280, 950, .08))
def blip(): d = .05; return norm(np.sin(2 * np.pi * 1700 * t_(d)) * np.sin(np.pi * t_(d) / d))
def wheee(d):
    tt = t_(d); f = 900 + 700 * np.sin(np.pi * tt / d) + 50 * np.sin(2 * np.pi * 9 * tt)
    return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d) ** .3, .02, .08)
def gulp_portal(): return norm(np.concatenate([gulp(), pop(.7)[:int(.1 * SR)]]))
def slam():
    d = 1.0; tt = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt / .05)) / SR) * env_exp(d, .3)
    crack = bp(nz(d), 1000, 7000) * env_exp(d, .05)
    splat = lp(nz(d), 1500) * env_exp(d, .12) * (1 + .5 * np.sin(2 * np.pi * 30 * tt))
    return norm(boom + crack * .6 + splat * .5)

# —— new foley for this film ——
def paper_slap(): d = .35; x = hp(nz(d), 1500) * env_exp(d, .05); return norm(x)
def doc_thud(): return norm(mixat((thud(), 0), (paper_slap() * .6, 0), (lp(nz(.2), 800) * env_exp(.2, .05) * .4, .08)))
def big_thud():
    d = 1.2; tt = t_(d); boom = np.sin(2 * np.pi * np.cumsum(38 + 80 * np.exp(-tt / .06)) / SR) * env_exp(d, .35)
    return norm(mixat((boom, 0), (paper_slap() * .8, 0), (lp(nz(d), 600) * env_exp(d, .15) * .5, 0)))
def pat(): d = .07; return norm(lp(nz(d), 2500) * env_exp(d, .015))
def flick(): d = .08; x = bp(nz(d), 2000, 8000) * env_exp(d, .01); x[:int(.004 * SR)] += 1; return norm(x)
def card_tap(): return norm(mixat((click(1.4), 0), (bp(nz(.06), 1000, 5000) * env_exp(.06, .01), 0)))
def whistle_drop(d): tt = t_(d); f = 2400 * (600 / 2400) ** (tt / d); return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) + .2 * np.sin(4 * np.pi * np.cumsum(f) / SR)), .01, .03)
def fall_whistle(d): tt = t_(d); f = 1800 * (300 / 1800) ** ((tt / d) ** .8); return fade(norm(np.sin(2 * np.pi * np.cumsum(f + 25 * np.sin(2 * np.pi * 7 * tt)) / SR)) * np.linspace(1, .3, len(tt)), .01, .06)
def yelp(): d = .25; tt = t_(d); f = 700 + 900 * np.sin(np.pi * tt / d); return norm(lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d), 3000))
def step(): return norm(mixat((thump(.6, 120)[:int(.08 * SR)], 0), (lp(nz(.08), 1200) * env_exp(.08, .02) * .4, 0)))
def crane_whoosh(d): x = bpsweep(nz(d), 3000, 300, .35) * np.sin(np.pi * t_(d) / d) ** 2; return norm(x)
def buzz(d): tt = t_(d); x = np.sin(2 * np.pi * 170 * tt) * (np.sin(2 * np.pi * 9 * tt) > 0) + .3 * bp(nz(d), 100, 400); return fade(norm(x), .01, .03)
def mixat(*parts):
    n = max(int(o * SR) + len(x) for x, o in parts); y = np.zeros(n)
    for x, o in parts: y[int(o * SR):int(o * SR) + len(x)] += x
    return y
def ding_(): return norm(mixat((ding(1), 0), (ding(.7), .12)))
def panic_sting(): d = .6; tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) for f in (622, 659, 932, 988)) * env_exp(d, .25); return norm(bp(x + hp(nz(d), 4000) * env_exp(d, .05) * .5, 300, 9000))
def faint_thud(): return norm(mixat((thud() * .8, 0), (boing()[:int(.4 * SR)] * .3, .02)))

# —— new for Bölüm 2 ——
def button_slam(): return norm(mixat((thump(1, 90), 0), (click(.7) * .8, 0), (lp(nz(.12), 1500) * env_exp(.12, .02) * .5, 0)))
def start_beep(): return fade(norm(mixat((np.sin(2 * np.pi * 1760 * t_(.09)), 0), (np.sin(2 * np.pi * 2349 * t_(.16)), .11))), .003, .02)
def tick(): return norm(mixat((click(1.8), 0), (np.sin(2 * np.pi * 2600 * t_(.03)) * env_exp(.03, .006) * .5, 0)))
def pop_in(): return norm(sweep(500, 1400, .07, .7) * np.sin(np.pi * t_(.07) / .07))
def clock_race(d):   # a ticking clock in fast-forward: accelerating ticks + a rising chirp
    y = np.zeros(int(d * SR) + int(.05 * SR)); tt = 0.0; k = 0
    while tt < d - .03:
        c = tick() * .7; a = int(tt * SR); y[a:a + len(c)] += c[:len(y) - a]; k += 1; tt += max(.035, .14 - k * .01)
    ch = sweep(600, 2200, d, .8) * np.sin(np.pi * t_(d) / d) * .25; y[:len(ch)] += ch
    return norm(y)
def bubble_pop(): return norm(mixat((bubble(250, 800, .09), 0), (pop(.6)[:int(.08 * SR)] * .5, .05)))
def paddle_slap(): return norm(mixat((hp(nz(.12), 800) * env_exp(.12, .02), 0), (thump(.7, 160)[:int(.15 * SR)] * .6, 0), (click(1.1) * .6, 0)))
def portal_rumble(d): tt = t_(d); return fade(norm(lp(brown_(d), 180) * (1 + .5 * np.sin(2 * np.pi * 9 * tt)) + np.sin(2 * np.pi * 48 * tt) * .5), .03, .2)
def confetti(d): tt = t_(d); x = hp(nz(d), 3000) * (rng.random(len(tt)) > .97) * np.exp(-tt / (d * .5)); return norm(x)
def burp():
    d = .75; tt = t_(d); f = 95 + 40 * np.exp(-tt / .1) + 12 * np.sin(2 * np.pi * 7 * tt)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    x = lp(x, 900) * (1 + .6 * (rng.random(len(tt)) - .5)) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .4 * np.exp(-tt / .5)
    return norm(mixat((x, 0), (portal_whoosh() * .4, 0)))
def creak(d): tt = t_(d); return fade(norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(140 + 60 * tt / d + 30 * rng.random(len(tt))) / SR)), 300, 2000) * np.sin(np.pi * tt / d)), .01, .02)

def record_scratch():
    d = .42; tt = t_(d); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.2 * tt)) * np.exp(-tt / .25)
    x = bp(nz(d), 200, 4000) * .5 + np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3
    return fade(norm(bp(x, 250, 5000) * np.exp(-tt / .18)), .002, .03)
def door_close(): return norm(mixat((thump(1, 75), .0), (click(.5) * .5, .0), (lp(nz(.25), 700) * env_exp(.25, .06) * .4, .02), (click(1.6) * .3, .12)))
def crickets(d):
    tt = t_(d); x = np.zeros(len(tt))
    for f0, ph in [(4300, 0), (4700, .37)]:
        chirp = (np.sin(2 * np.pi * 2.2 * tt + ph * 6) > .55) * (np.sin(2 * np.pi * 34 * tt) > 0)
        x += np.sin(2 * np.pi * f0 * tt) * uniform_filter1d(chirp.astype(float), 60)
    return fade(norm(x), .3, .4)
def sigh(): d = .9; tt = t_(d); return fade(norm(bpsweep(nz(d), 1800, 600, .5) * np.sin(np.pi * tt / d) ** 1.5), .05, .1)

FX = {'recordScratch': (record_scratch, .6), 'doorClose': (door_close, .45), 'sigh': (sigh, .3), 'buttonSlam': (button_slam, .7), 'startBeep': (start_beep, .3), 'tick': (tick, .3), 'popIn': (pop_in, .25), 'bubblePop': (bubble_pop, .35),
      'paddleSlap': (paddle_slap, .55), 'burp': (burp, .8),
      'docThud': (doc_thud, .75), 'bigThud': (big_thud, .9), 'pat': (pat, .25), 'flick': (flick, .35), 'cardTap': (card_tap, .4), 'yelp': (yelp, .25),
      'step': (step, .25), 'blip': (blip, .3), 'cloth': (cloth, .18), 'whoosh': (lambda: whoosh(.3), .35), 'whooshBig': (whoosh_big, .45),
      'portalOpen': (portal_open, .7), 'portalClose': (portal_close, .5), 'portalWhoosh': (portal_whoosh, .45), 'suck': (suck, .4),
      'pop': (lambda: pop(1), .35), 'boing': (boing, .4), 'thud': (thud, .5), 'glorp': (glorp, .55), 'chomp': (chomp, .5),
      'ding': (ding_, .35), 'rclick': (rclick, .35), 'panicSting': (panic_sting, .3), 'faintThud': (faint_thud, .5), 'slam': (slam, .7)}
for e in E['ev']:
    ty, t, v = e['type'], e['t'], e.get('v', 1.0)
    if ty in FX: f, gdb = FX[ty]; add(sfxb, f() * v, t, gdb, float(rng.uniform(-.2, .2)))
    elif ty == 'portalHum': add(sfxb, portal_hum(e['d']) * v, t, .16)
    elif ty == 'slurp': add(sfxb, slurp(e['d']) * v, t, .35)
    elif ty == 'whistleDrop': add(sfxb, whistle_drop(e['d']) * v, t, .22)
    elif ty == 'fallWhistle': add(sfxb, fall_whistle(e['d']) * v, t, .18, float(rng.uniform(-.3, .3)))
    elif ty == 'craneWhoosh': add(sfxb, crane_whoosh(e['d']) * v, t, .25)
    elif ty == 'buzz': add(sfxb, buzz(e['d']) * v, t, .3)
    elif ty == 'clockRace': add(sfxb, clock_race(e['d']) * v, t, .22, .35)
    elif ty == 'portalRumble': add(sfxb, portal_rumble(e['d']) * v, t, .45)
    elif ty == 'confetti': add(sfxb, confetti(e['d']) * v, t, .15)
    elif ty == 'creak': add(sfxb, creak(e['d']) * v, t, .2)
    elif ty == 'crickets': add(sfxb, crickets(e['d']) * v, t, .07)

# —— studio audience (crowd.py): laughs, oooh, applause on their own bus, ducked under dialogue below ——
import crowd
crb = np.zeros((N, 2))
for e in E['ev']:
    ty = e['type']
    if ty not in ('laugh', 'ooh', 'applause'): continue
    x = crowd.laugh(e['d'], e.get('n', 30)) if ty == 'laugh' else crowd.ooh(e['d'], e.get('n', 24)) if ty == 'ooh' else crowd.applause(e['d'])
    st = int(e['t'] * SR); en = min(N, st + len(x)); crb[st:en] += x[:en - st] * e.get('v', 1.0) * .55

# —— ambience beds (J-cut: each bed starts before its world's cut) ——
def amb_office(d):
    tt = t_(d); hum = (np.sin(2 * np.pi * 120 * tt) + .5 * np.sin(2 * np.pi * 240 * tt) + .25 * np.sin(2 * np.pi * 360 * tt)) * .012
    x = hum + lp(brown_(d), 300) * .03
    for k in range(int(d * 3)):   # distant keyboard
        if rng.random() < .55: c = click(2.2 + rng.random(), .12) * .05; s = int(rng.random() * (d - .1) * SR); x[s:s + len(c)] += c[:len(x) - s]
    return x
def amb_falls(d):
    tt = t_(d); roar = bp(nz(d), 200, 2500) * .05 + hp(nz(d), 3000) * .012 + lp(brown_(d), 400) * .05
    rustle = hp(nz(d), 2500) * (rng.random(len(tt)) > .993) * .15   # paper rustle
    return roar * (1 + .15 * np.sin(2 * np.pi * .3 * tt)) + rustle
for e in E['ev']:
    if e['type'] != 'amb': continue
    t, d, w = e['t'], e['d'], e['w']
    add(amb, fade(amb_office(d) if w == 'office' else amb_falls(d), .25, .08), t, 1.0)
# dead air: the falls stay, quieter (only room tone, no music)
for e in E['ev']:
    if e['type'] == 'silence':
        a, b = int(e['t'] * SR), int((e['t'] + e['d']) * SR); amb[a:b] *= .55

# —— dialogue ——
for e in E['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'))
    y = compress(y / np.abs(y).max(), .28, 3.2)
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * .12
    who = LINES[e['id']]['who']
    add(vob, y, e['t'], {'KEREM': 1.0, 'MİRA': .95, 'FÜSUN': .95, 'CEREN': .93, 'TARIK': .97, 'HİKMET': .95}.get(who, .95), {'KEREM': .12, 'MİRA': -.12, 'FÜSUN': .05, 'CEREN': -.05, 'TARIK': .08, 'HİKMET': .05}.get(who, 0))
from scipy.signal import fftconvolve
er = np.zeros(int(.09 * SR)); er[0] = 1
for dly, gdb in [(.011, .25), (.019, .18), (.031, .12), (.047, .08), (.067, .05)]: er[int(dly * SR)] += gdb
vob = np.stack([fftconvolve(vob[:, c], er)[:N] for c in range(2)], 1)

# —— score + ducking ——
mus, _ = sf.read(os.path.join(HERE, 'music', 'score.wav'))
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
act = (np.abs(vob).max(1) > .01).astype(float)
duck = 1 - .55 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.3 * SR)), int(.15 * SR)), 0, 1)
cduck = 1 - .5 * np.clip(uniform_filter1d(maximum_filter1d(act, int(.2 * SR)), int(.12 * SR)), 0, 1)
mix = mus * .8 * duck[:, None] + sfxb * .7 + vob * 1.0 + amb * 1.1 + crb * cduck[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('mix peak %.3f  rms %.1f dB | voice %.1f  music %.1f  sfx %.1f  amb %.1f' % (np.abs(mix).max(), rms_db(mix), rms_db(vob), rms_db(mus * .8 * duck[:, None]), rms_db(sfxb * .7), rms_db(amb)))
def seg_db(x, a, b): return rms_db(x[int(a * SR):int(b * SR)])
for e in E['ev']:
    if e['type'] in ('laugh', 'ooh', 'applause'): print('  %-8s %5.2f  crowd %.1f dB  vs voice line peak-rms %.1f dB' % (e['type'], e['t'], seg_db(crb * cduck[:, None], e['t'], e['t'] + e['d']), rms_db(vob[np.abs(vob).max(1) > .01])))
