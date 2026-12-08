#!/usr/bin/env bash
set -eu
# Original D-minor bed. Sustain, thin overtones and a soft pulse under the narrator.
ffmpeg -hide_banner -loglevel error -y -f lavfi \
  -i 'aevalsrc=0.040*sin(2*PI*73.42*t)+0.018*sin(2*PI*110*t)+0.011*sin(2*PI*174.61*t)*(0.55+0.45*sin(2*PI*0.11*t))+0.014*sin(2*PI*146.83*t)*exp(-5*mod(t\,2.7)):s=48000:d=58' \
  -af 'highpass=f=52,lowpass=f=650,afade=t=in:d=2,afade=t=out:st=54:d=4' \
  -ac 2 -c:a pcm_s16le "$1"
