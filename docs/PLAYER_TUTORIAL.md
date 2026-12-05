# Faultline player tutorial

This 64-second onboarding cut uses the improved game, public Lantern practice material and separate local test identities. The gameplay shots are screenshots from actual Chromium interactions with the built UI and local game services. The footage is labeled throughout. Hosted verification and this tutorial are independent. The final hackathon demo retains its own footage and approval requirements.

| Time | Shot | Instruction |
|---|---|---|
| 0–7s | Faultline mark and opening line | The group collectively holds the puzzle. |
| 7–16s | Inline launch and incident briefing | Investigate, read the briefing and begin. |
| 16–26s | Two different browser assignments, then share confirmation | Each player starts with one private record. Share only when ready. |
| 26–36s | Second test identity sees the first record enter the collection | Shares appear for the case. Archive Releases open missing records on their schedule. |
| 36–45s | Actual two-record board comparison | Compare details and take the theory to Reddit comments. |
| 45–55s | Verdict review with answers obscured, then the locked waiting state | Review the lie, explanation and cited evidence before locking. |
| 55–64s | Practice call to action | Practice reveals immediately. Daily cases reveal at their posted time. |

The original narration and captions are in [tutorial-scenes.json](../video/tutorial-scenes.json). The ink, paper and brass edit uses the existing Faultline mark and section transitions. Narration is synthesized locally with the installed FFmpeg Flite voice. There is no imported music. The Remotion source is [tutorial.tsx](../video/tutorial.tsx). The video does not reveal a solution.

## Rebuild

Build the game, then run `FAULTLINE_SCREENSHOTS=verification/onboarding-local FAULTLINE_TUTORIAL_CAPTURES=video/exports/tutorial-captures npm run test:browser`. Run `node video/tutorial-audio.mjs` for audio and WebVTT. In a temporary Remotion workspace copy `tutorial.tsx` and `tutorial-scenes.json`, put the captured PNGs in `public/captures/`, put the WAVs in `public/audio/`, and put the Faultline dark logo in `public/brand/`. Reuse the installed Creative Studio Remotion dependencies. Render composition `FaultlineTutorial` for landscape or `FaultlineTutorialPortrait` for portrait. Keep exports under `video/exports/`.

The tutorial post awaits the owner’s approval. See [the complete post draft and pinning steps](START_HERE_DRAFT.md).

## Verified landscape handoff

- MP4 at `/home/sopski/projects/one-lie/video/exports/faultline-how-to-play.mp4`.
- WebVTT at `/home/sopski/projects/one-lie/video/exports/tutorial-audio/tutorial.vtt`.
- Preview at `/home/sopski/projects/one-lie/video/exports/tutorial-qa/landscape-contact-sheet.jpg`.

FFprobe measured 64.000 seconds, 1920×1080, 30 fps H.264 video, and stereo AAC at 48 kHz. FFmpeg decoded the full file without errors or black-gap detections. The narration measured −19.2 dBFS mean and −5.0 dBFS peak. Manual review checked representative frames from all seven scenes, including legible captions and the concealed verdict choices.

The mobile companion is `/home/sopski/projects/one-lie/video/exports/faultline-how-to-play-portrait.mp4`. It is a vertical re-layout at 540×960, 30 fps, 64.000 seconds, with the same stereo AAC narration. The mobile renderer samples the editorial motion at 6 fps and packages it in a 30 fps MP4. The landscape cut is the primary upload asset.
