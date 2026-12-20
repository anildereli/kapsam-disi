#!/bin/sh
# Kapsam Dışı · Yazılım Mizahı — 06: Retro: Her Şey Harikaydı — rebuild the whole film from source: sh build.sh
# Needs the Lemo-Opuscar library (core tools + voice tier installed) and network access to speech.platform.bing.com (edge-tts).
# Behind an HTTPS proxy, edge-tts also needs WSS_PROXY (set below from HTTPS_PROXY when present).
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
P=$(cd "$(dirname "$0")" && pwd); PY="$LIB/.venv/bin/python"
[ -n "$HTTPS_PROXY" ] && [ -z "$WSS_PROXY" ] && export WSS_PROXY="$HTTPS_PROXY"
"$PY" "$LIB/core/tts/tts_zh.py" "$P/lines.json" "$P/out/raw"           # 1. Turkish voices (edge-tts, Emel/Ahmet; cached in out/raw/.cache)
"$PY" "$P/voice.py"                                                    # 2. per-character processing + lip envelopes → voices/
cd "$LIB"
node core/render/events.mjs "$P" --size 1080x1920                      # 3. timeline → events.json
"$PY" "$P/music/score.py"                                              # 4. original score → music/score.wav
"$PY" "$P/mix.py"                                                      # 5. foley + dialogue + ducked score + ambience → mix.wav
node "$P/srt.mjs"                                                      # 6. subtitles → subtitles_tr.srt
node core/render/video.mjs "$P" --fps 24 --workers 4 --size 1080x1920 --out "$P/out/video.mp4"   # 7. frames (~45 s)
# 8. mux + −14 LUFS: core/render/mux.sh with ffmpeg 7+, otherwise the ffmpeg 6 fallback finish.py (same targets)
if sh core/render/mux.sh "$P/out/video.mp4" "$P/mix.wav" "$P/retro-her-sey-harika.mp4" 24; then :; else
  cd "$P" && "$PY" finish.py out/video.mp4 mix.wav retro-her-sey-harika.mp4; fi
