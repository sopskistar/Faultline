# Faultline player tutorial

Two 64-second versions show the December 8 gameplay flow. The newer cut includes evidence attribution, the citation counter, review and lock, the practice reconstruction and score, and the midnight UTC return cue. The edit uses the public Lantern case and actual local Chromium captures. The two collaboration identities are local test identities. Verdict selections are obscured.

| Time | What players learn |
|---|---|
| 0–7s | One lie and a shared investigation |
| 7–16s | Investigate, read the briefing, and begin |
| 16–26s | Different private records and confirmation before sharing |
| 26–36s | Provenance, community discovery and Archive Release |
| 36–45s | Compare records and discuss a theory on Reddit |
| 45–55s | Select two or three citations, review and lock |
| 55–64s | Practice reconstruction, score and the next daily |

Narration uses the same Kokoro `am_michael` voice as the competition cut. The original landscape and portrait tutorial exports remain in the `Faultline Review` folder. The refreshed landscape and portrait cuts are in `Faultline Submission`. The tutorial is separate from the sub-minute competition demo.

## Rebuild

Follow the game capture and Kokoro procedure in [the demo rebuild instructions](VIDEO_STORYBOARD.md) with `tutorial-scenes.json`. Render `tutorial.tsx` composition `FaultlineTutorial` in landscape or `FaultlineTutorialPortrait --scale=0.5` for the 540×960 version. Generate WebVTT with `node video/write-captions.mjs video/tutorial-scenes.json tutorial.vtt`.

Use [the Start Here post and moderator steps](START_HERE_DRAFT.md) after approval. The draft links to the latest-case feed and the permanent practice post.

FFprobe measured both final exports at 64.000 seconds and 30 fps with H.264 video and 48 kHz stereo AAC. Landscape is 1920×1080 and portrait is 540×960. FFmpeg fully decoded both without errors. Representative frames from both layouts were checked.
