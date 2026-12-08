"""Render original Faultline narration with one licensed Kokoro neural voice."""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro


def main():
    model, voices, timeline, output = sys.argv[1:]
    target = Path(output)
    target.mkdir(parents=True, exist_ok=True)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(model, sess_options=options, providers=['CPUExecutionProvider'])
    voice = Kokoro.from_session(session, voices)
    scenes = json.loads(Path(timeline).read_text())
    for index, scene in enumerate(scenes):
        samples, rate = voice.create(scene['voice'], voice='am_michael', speed=1.04, lang='en-us')
        raw = target / f'{index}-raw.wav'
        pcm = (np.clip(samples, -1, 1) * 32767).astype('<i2')
        with wave.open(str(raw), 'wb') as wav:
            wav.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
            wav.writeframes(pcm.tobytes())
        duration = len(samples) / rate
        speed = max(1, duration / (scene['seconds'] - 0.50))
        subprocess.run([
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(raw), '-af',
            f'highpass=f=70,atempo={speed:.4f},loudnorm=I=-16:TP=-1.5:LRA=7,adelay=180,apad',
            '-t', str(scene['seconds']), '-ar', '48000', str(target / f'{index}.wav'),
        ], check=True)
        print(index, f'{duration:.2f}s narration / {scene["seconds"]}s scene', flush=True)
        raw.unlink()


if __name__ == '__main__':
    main()
