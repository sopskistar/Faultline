# Faultline demo storyboard

Target 57.5 seconds, 1920×1080, 30 fps, H.264 MP4. Use real Reddit footage. The authored opening and closing are title scenes. The shot list calls for actual actions on the hosted app.

| Time | Footage filename | Genuine action | Optional narration |
|---|---|---|---|
| 0–5s | Remotion opening | Title scene and fictional museum cover | “Most daily puzzles give everyone the same clues. Faultline gives everyone a different piece.” |
| 5–12s | `case.mp4` | Open The Empty Frame in the real Reddit post and show the briefing | “The frame is empty. The alarm never sounded. One official record is wrong.” |
| 12–24s | `assignments.mp4` | Match-cut or split-screen two consenting accounts on the same collaboration test with different assigned IDs and persistent reload | “These two investigators opened the same post. They received different evidence.” |
| 24–36s | `collaboration.mp4` | Share a record, show the second account's updated board, compare two records, and open native comments | “They release clues, mark a contradiction, and use Reddit to compare theories.” |
| 36–44s | `verdict.mp4` | Select and lock a structured verdict in practice mode | “Each player locks their own verdict and cites the records that support it.” |
| 44–52s | `reveal.mp4` | Advance the clearly labeled Lantern practice reconstruction and show the earned score | “The reconstruction shows exactly where the records stopped agreeing.” |
| 52–57.5s | Remotion closing | Faultline mark and tagline | “Everyone has a piece of the truth. Nobody has the whole story.” |

The caption source is `video/captions.vtt`. The edit source in `video/index.tsx` expects the five files under `public/footage/` in its Remotion workspace. Keep original clips and authorization details outside Git, with consenting participants. Prepare each clip to cover its full slot.

Reuse the installed Creative Studio workspace through a temporary edit directory and its Remotion 4.0.541 dependencies. Copy the project mark and case-cover public assets into that temporary project's public directory. Run `remotion render index.tsx FaultlineDemo faultline-demo.mp4` from that edit workspace. Verify actual playback, duration and audio with FFprobe and inspect the scene boundaries before the owner uploads the final MP4. The opening and closing do not substitute for the real footage.

The opening and closing title-only clips were rendered and decoded successfully at 1920×1080, 30 fps, H.264. Their measured durations are 5.0 and 5.5 seconds. The owner-local exports are in `video/exports/`, which Git ignores. The final demo is pending hosted actions captured from real Reddit participants.
