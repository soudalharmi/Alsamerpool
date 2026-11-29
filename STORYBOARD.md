# «مسباح واحد.. وراها ألف سالفة!» — AL CONTROL animated short

Vertical 1080×1920 · 30 fps · ~45 s · Arabic (Emirati / Gulf) · subtitles burned in
Style: the `claude-animated-shorts` look — flat 2D bean-head cartoon characters (plum ink outline, painted shading)
standing in a 3D toon world (three.js) with black ink outlines on the geometry, warm key light + blue/violet shade,
lens blur on close-ups, slow push-ins, smooth glides, flip-shakes on impacts, flat 2D effect sprites.

## Cast (fixed designs, used in every shot)
| Character | Look | Voice (ElevenLabs) |
|---|---|---|
| **أبو راشد** — auction owner | white kandura with the Emirati neck tassel, white ghutra + black agal, trimmed black beard, confident brows | Sultan (Emirati, confident) |
| **سلّوم** — assistant | shorter and rounder, beige kandura, white gahfiya cap (no ghutra), round glasses, big worried brows | Maher (Gulf, comedic) |
| **بو خالد** — customer | older, grey beard, white ghutra + agal, brown bisht over white kandura, carries a small dark-green box | محمد آل علي (Emirati, calm) |
| **فيصل** — delivery employee | teal polo, orange cap, delivery bag | — |
| **يوسف** — accountant | grey kandura, rectangular glasses, white ghutra | — |
| Narrator | — | Khalifa (Emirati) |

## Set
One auction-house office, used from different angles so everything stays consistent:
back wall with an arched window (afternoon sky + city), shelves with misbaha display boxes, wooden desk with a laptop,
papers, a dallah + finjan cups on a side table, patterned rug, potted palm, a **live-stream corner**
(ring light, phone on a tripod, velvet tray with misbahas), the entrance door, and a second small desk (accountant).

## Shots (times are the locked edit; see `src/story.ts`)
| # | Time | Shot / camera | Action | Line |
|---|---|---|---|---|
| 1a | 0.0–0.4 | Wide, slow push toward the desk | Office, warm light; the door opens | — |
| 1b | 0.4–3.2 | Medium two-shot, customer enters frame right | Bu Khalid walks in, holds out the green box, lid opens: a glowing amber misbaha (sparkle sprite) | بو خالد: «عندي لك هالمسباح، أبغيك تعرضه في مزادك.» |
| 1c | 3.3–6.0 | Glide to the owner (MS), DOF on background | Abu Rashid smiles, takes the box, waves Salloum over | أبو راشد: «أبشر، خلنا نسجله ونجهزه للمزاد.» |
| 2a | 6.1–9.1 | Close on Salloum at the desk, slight dutch tilt | He scribbles on paper; papers + photos pile up and slide; he holds two photos up, confused | سلّوم: «لحظة! هذا مسباح منو؟ وكم كان طالب فيه؟» |
| 2b | 9.1–11.8 | Push in on the owner, papers flying past camera, flip-shake | Paper stack topples; a photo lands on the owner's face; he slaps his forehead | أبو راشد: «يا ساتر! كل يوم نفس السالفة!» |
| 3a | 11.8–12.4 | Whip-glide into the laptop screen (fly-through) | Transition: whoosh, screen fills the frame | — |
| 3b | 12.4–18.3 | Screen insert: real «استلام مسباح جديد» form | Photo uploads, specs type in (العارض / نوع الاستلام / عدد الحبات / الوزن / الحد الأدنى), «حفظ واستلام» → code **K7M2QX** pops out as a sprite | أبو راشد: «من اليوم ما في أوراق ولا ضياع معلومات، كل قطعة لها كودها وبياناتها في الكنترول!» |
| 3c | 18.4–20.6 | Pull back to the two of them at the laptop | Salloum leans in hopefully | سلّوم: «حتى أنا ما أقدر أضيعها؟» |
| 3d | 20.6–22.3 | Quick push on the owner, deadpan | Dry look to camera | أبو راشد: «إنت بالذات لا تسأل!» |
| 4a | 22.4–23.4 | Live corner, ring light on; insert of the phone | Live stream on the phone: comments with bids rise (٥٠٠… ٨٠٠… ٣١٠٠) — the bidding is in the stream comments | — |
| 4b | 23.4–28.9 | Owner reads the winning comment, then the laptop insert: «مباشر الآن» board | He records the buyer (@misbaha.q8) and the price (3,100 ر.ق) with «تسجيل البيع» → status «مباعة» → invoice card INV-2026-0142 pops | أبو راشد: «انباع المسباح! أسجل المشتري وسعر البيع، والكنترول يرتب لي الفاتورة والحسابات!» |
| 4c | 28.9–31.9 | Two-shot | Salloum hugs his paper pile hopefully; owner throws his hands up | سلّوم: «يعني خلصنا من الحسبة؟» / أبو راشد: «وأخيراً!» |
| 5a | 31.9–33.2 | Doorway, Faisal with his phone | His own account: «التوصيل» page, K7M2QX → «تم التسليم» | — |
| 5b | 33.2–34.3 | Accountant desk | Yousef's monitor: the reports he is allowed to see | — |
| 5c | 34.3–36.8 | Owner at the laptop → AI insert «مساعد الكنترول» | He types; the assistant answers with the month's figures | أبو راشد: «كم أرباحنا هالشهر؟» |
| 5d | 36.8–38.4 | Close-up of Salloum, flip-shake | Jaw drops, eyes pop, glasses slide | سلّوم: «حتى هذي يعرفها؟!» |
| 6a | 38.4–41.5 | Wide: owner stands tall, Salloum buried in paperwork | Papers lift off and swirl around the room | Narrator: «لا تخلي إدارة مزادك تصير شغلك الشاغل.» |
| 6b | 41.5–45.0 | Papers fold into the AL CONTROL logo; end card | Logo, «أنت تتحكم بالمزاد», «سجّل دارك الآن», alcontrol.tech/signup | «مع الكنترول، كل شغلك في مكان واحد. الكنترول.. أنت تتحكم بالمزاد!» |

## Truthfulness rules
- The screens are faithful rebuilds of the real Al-Control screens (labels and statuses from the site's code).
- Bids only appear in the live-stream comments; Al-Control records the buyer and the selling price afterwards.
- Figures are illustrative and consistent: sale 3,100 ر.ق; month: commissions 21,300 − expenses 2,880 = net 18,420 ر.ق
  (marked «أرقام توضيحية»).

## Sound
Dialogue + narrator (above), comedic SFX (paper flutter, slap, boing, pop, cash ding, keyboard, whoosh, swirl),
synthesized music bed rising to the reveal, ducked under speech, −14 LUFS.
