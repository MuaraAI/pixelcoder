# PixelCoder promo (Remotion)

60s / 1920x1080 / 30fps promo, composition id `PixelCoderPromo`.

```bash
npm install
npm run audio        # bgm + sfx into public/audio
npm run studio       # live preview on :3000
npm run render       # out/pixelcoder-promo.mp4
```

Renders take several minutes: run the render detached (`Start-Process` on Windows) instead of inside a shell that has a short timeout.

## No narration

The edit explains itself with on-screen copy; every number and label on screen is taken from the game source (stage titles and XP from `src/data/syllabus.js`, monster HP, hero roster, gold/hint formula from `src/lib/economy.js`, damage and ELO from `src/App.jsx` / `src/components/PvpArenaView.jsx`). `VOICEOVER` is empty, so there is no voice track and no music ducking.

## Scenes (11)

`hook · howto · tracks · editor · overworld · armory · arena · leaderboard · live · dashboard · cta`

Six of them are site-tour scenes: they show a real screenshot of the deployed product inside browser chrome, with the explanation in a side column. No recreated UI, so nothing can drift out of sync with the app.

Timings live in `SCENES` in `src/config.ts`; `TOTAL_FRAMES` stays 1800 and the last scene absorbs the remainder. `PRESENTER` gives the mascot one short line per scene, and stays off the site-tour scenes so it never covers the screenshot.

## Audio

`scripts/build-audio.mjs` writes everything into `public/audio`:

- `bgm.wav` — the 60s bed. If `public/audio/bgm-source.m4a` exists, `scripts/build-bgm.mjs` decodes it in Chrome (no ffmpeg on this machine), trims it to 60s with a 1s fade-in and 2.5s fade-out, normalises the peak to 0.89 and writes the WAV. Otherwise `scripts/bgm.mjs` synthesises the dark-fantasy fallback.
- `sfx/*.wav` — synthesised arcade blips, cued per scene in `SFX`.

## Live gameplay scene

`src/scenes/LiveDemo.tsx` shows real footage of <https://pixelcode.muaraai.com> inside a browser frame.
Capture it again with `node scripts/record-gameplay.mjs` — it creates a throwaway account, walks to the monster, types the stage 1 Python solution, attacks, and writes a 30fps JPEG sequence to `public/clips/frames` plus `src/clipTiming.ts` (used to sync the strike burst).

Playwright video recording is broken on this machine (`spawn EBUSY`), so the recorder uses a CDP screencast instead of ffmpeg. Audio sources: `yt-dlp -f 140` for the backing track (no ffmpeg needed for a single m4a stream).

## Site-tour screenshots

`node scripts/capture-site.mjs` registers a throwaway account, walks into the first battle, opens the armory, then screenshots `/`, `/play`, `/arena`, `/leaderboard` and `/dashboard` at 1920x1080 into `public/site/`. Point it at another host with `node scripts/capture-site.mjs https://example.com`.
