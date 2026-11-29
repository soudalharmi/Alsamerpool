# AL CONTROL — «مسباح واحد.. وراها ألف سالفة!»

45 s vertical (1080×1920, 30 fps) Arabic animated short, built in the style of
`mromidev/claude-animated-shorts`: flat 2D bean-head cartoon characters (toon kit from that repo, `src/lib/toon.ts`)
in a 3D toon office (three.js), black world ink (`src/lib/ink.ts`), lens blur (`lensblur.ts`), two-tone lighting
(`shade.ts`, `cardshade.ts`) and its colour grade (`grade.ts`). See `STORYBOARD.md` for every shot.

## Files
| Path | What |
|---|---|
| `src/main.ts` | the whole timeline: voice line starts (`T0`), beats (`B`), subtitles (`LINES`), camera keys, cast poses, overlays |
| `src/lib/gulf.ts` | our cast: أبو راشد, سلّوم, بو خالد, فيصل, يوسف (kandura, ghutra + agal, gahfiya, bisht, props) |
| `src/world.ts` | the office set (painted textures, desk, laptop, live-stream corner, shelves, dallah…) |
| `src/ui.ts` | the Al-Control screens drawn live (intake form, live board, assistant, reports, delivery) |
| `index.html` | page + overlays (subtitles, code / invoice / AI result stickers, end card) |
| `sounds/vo/*.wav` | dialogue (ElevenLabs: Sultan, Maher, محمد آل علي, Khalifa) · `sounds/music.mp3` |
| `scripts/render.js` | stills or the video · `scripts/mix.py` sound mix · `scripts/dump.js` beats → out/beats.json |

## Rebuild
```bash
npm install
npx esbuild src/main.ts --bundle --outfile=out/bundle.js --loader:.json=json
node scripts/render.js stills out/stills 2.5 15 27.6 37     # check frames
node scripts/dump.js && python3 scripts/mix.py               # sound -> out/mix.wav (-14 LUFS)
node scripts/render.js video out/silent.mp4                  # ~4 s/frame on CPU (~90 min)
ffmpeg -i out/silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest "out/AL-CONTROL short.mp4"
```
Change a subtitle: edit `LINES` in `src/main.ts` (`|` splits it into on-screen chunks). Re-time a beat: edit `T0` / `B`.

Figures on screen are illustrative and consistent (sale 3,100 ر.ق; month: 21,300 − 2,880 = 18,420 ر.ق, marked «أرقام توضيحية»).
Bidding happens only in the live-stream comments; Al-Control records the buyer and the price afterwards.
