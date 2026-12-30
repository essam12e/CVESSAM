# Sound design

- Off until the visitor picks "start with sound"; the choice is saved (`localStorage: eh-sound`) and the header toggle mutes at any time.
- Every sound is synthesised live with the Web Audio API in `src/audio/manager.ts`: no audio files, nothing taken from the reference or any library, so there is no licence to track.
- Cues: logo reveal, pulse, click, snap, air, whoosh, keyframe, granular, reverse impact, code shift, open project, resolve, rise, impact, plus a soft ambient bed.
- Two buses (sound effects and ambience) into a master compressor/limiter. Per-cue cooldowns stop stacking when scrolling fast. Audio ducks when a video opens and suspends when the tab is hidden.
