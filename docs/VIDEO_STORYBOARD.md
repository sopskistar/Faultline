# Official Faultline hackathon demo

The 58-second competition cut starts with the playable UI and introduces the different private assignments before showing shares, the board, verdict, reconstruction, daily archive and progression. The visuals are genuine captures of the built game running against local services with the public Lantern mystery. The collaboration scenes show labeled local test identities. On-screen notes separately identify the genuine result confirmed by the tester on the fresh hosted collaboration post. [Hosted post](https://www.reddit.com/r/faultline_game_dev/comments/1yftjre/faultline_collaboration_test_the_lantern_at/) The timeline is a Playwright recording of actual controls. The video uses no unreleased daily answers or hosted account details.

| Time | On screen |
|---|---|
| 0–6s | Interactive Post launch UI and game premise |
| 6–14s | Two test investigators’ distinct starting records |
| 14–21s | Share confirmation and the recipient’s updated evidence desk |
| 21–28s | Two-record comparison and Archive Release explanation |
| 28–36s | Missing citation guidance and verdict review with choices obscured |
| 36–44s | Captured practice timeline in motion and the actual 100/100 score |
| 44–52s | Archive and investigator profile |
| 52–58s | Faultline mark and the public subreddit |

The canonical narration and shot list are in [demo-scenes.json](../video/demo-scenes.json). A single Kokoro `am_michael` voice narrates the video. An original low-volume synthesized noir bed runs under the narration. The edit uses local gameplay and contains no account footage. The voice model originates from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0. UI captures and marks are original Faultline materials.

## Rebuild

The submission folder’s `Demo Source` includes the exact public-safe visual and audio inputs. Install the dependencies from its `package.json`, or reuse the compatible installed Remotion 4.0.541 studio workspace. Use Node 24 and FFmpeg.

```bash
npm install
npx remotion render index.tsx FaultlineDemo Faultline-Official-Hackathon-Demo.mp4 --codec=h264 --audio-codec=aac --pixel-format=yuv420p
node write-captions.mjs demo-scenes.json Faultline-Official-Hackathon-Demo.vtt
ffprobe -v error -show_format -show_streams Faultline-Official-Hackathon-Demo.mp4
ffmpeg -v error -xerror -i Faultline-Official-Hackathon-Demo.mp4 -f null -
```

To remake the browser sources from the repository, build the game and run `FAULTLINE_TUTORIAL_CAPTURES=video/exports/final-captures npm run test:browser`. The test captures a WebM timeline. Encode it as an eight-second 30 fps MP4 with `fps=30,tpad=stop_mode=clone:stop_duration=8`, then place it at `public/footage/timeline.mp4` alongside the PNGs under `public/captures`. Copy the dark SVG mark and case artwork from the game’s public directory. Generate the original underscore with `bash render-bed.sh public/audio/noir-bed.wav`. To remake narration with Kokoro ONNX, run `python render-voice.py MODEL.onnx VOICES.bin demo-scenes.json public/audio` in an environment with `kokoro-onnx`, NumPy, and ONNX Runtime.

## Final export verification

The final MP4 measures 58.005 seconds at 1920×1080 and 30 fps, with H.264 video and 48 kHz stereo AAC audio. FFmpeg fully decoded it without errors. The mix measured −17.4 LUFS integrated and −4.3 dBFS true peak. Frame inspection checked the opening title and gameplay, the hosted confirmation captions, the practice timeline and score, and the closing URL. Automated audio checks passed. A human listening pass remains for the entrant.
