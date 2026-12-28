# Inspect loop film: voiceover with ElevenLabs

The film is `assets/film/inspect-loop.html`, 30 seconds long, shown on `/idea/` under Inspect.
This folder is left out of the site build (`_config.yml`), so nothing here is published.

The result you want is **one MP3 file, exactly 30 seconds long**, where every line starts at
the time given in the script below. The film plays that file in sync, also when viewers seek.

You need about an hour the first time. You need:

- an ElevenLabs account (https://elevenlabs.io)
- Audacity, a free audio editor (https://www.audacityteam.org), to put the clips on a 30-second timeline
- headphones

ElevenLabs changes its web app often. If a button below has a slightly different name, look
for the nearest match.


## 1. Before you start: plan and licence

- The **free plan** gives a small monthly amount of credits, but its audio may **not be used
  commercially** and must credit ElevenLabs. systems42.org advertises seminars and consulting,
  so use at least the cheapest **paid plan** (“Starter” at the time of writing). Check the
  current terms on https://elevenlabs.io/pricing before you publish.
- Cost: text to speech uses roughly one credit per character. The whole script is about
  400 characters; even ten attempts per line stay far below any monthly allowance.


## 2. Choose the voice once, for all three films

The Capture, Inspect and Resolve films should share the same narrator.

1. Log in, open **Voices** in the left sidebar, then the **Voice Library** (or “Explore”).
2. Filter: language **English**, use case **Narrative & Story** or **Informative & Educational**.
   Prefer a calm, clear, mid-pitched voice; avoid voices described as “dramatic” or “character”.
3. Press play on a few voices, then **Add to my voices** on the one you like.
4. Write the voice’s name and its **Voice ID** (in the voice’s menu: “Copy voice ID”) into the
   table at the end of this file, so all films use the same voice later.


## 3. Settings

Open **Text to Speech** (left sidebar, sometimes called “Speech Synthesis”).

| Setting | Value | Why |
|---|---|---|
| Voice | the narrator from step 2 | same voice in all films |
| Model | **Eleven Multilingual v2** | the most even, natural narration. Eleven v3 is more expressive but varies more between takes |
| Speed | **1.0**, up to **1.1** for lines that run too long | above 1.1 it starts to sound rushed |
| Stability | about **55 %** | lower sounds livelier but less predictable; higher sounds flat |
| Similarity | about **75 %** | keeps the voice recognisable |
| Style exaggeration | **0 %** | anything above adds drama and makes takes differ |
| Speaker boost | **on** | |

Most of these sit behind a **Settings** tab or a slider icon next to the text box.


## 4. Generate one clip per line

Do **not** paste the whole script at once: you could not place the lines on the timeline.
Generate each line of the script on its own:

1. Paste the text from the column **Say exactly** (without the quotation marks) into the text box.
2. Press **Generate**. Listen with headphones.
3. Check the length shown on the player. It must be **shorter than the window** in the script.
   If it is longer, raise Speed to 1.1 and generate again. Still too long? Shorten the line,
   here and in the film's transcript, so transcript and voice say the same.
4. Not happy with the tone? Press Generate again. Each take sounds a little different; keep the
   best one.
5. **Download** the take as MP3 and name it after the line: `01.mp3`, `02.mp3`, …

Tips for the text box:

- Write “systems42” as **“systems forty-two”** in the text box, otherwise the voice may
  say “systems four two”. The transcript in the film stays “systems42”.
- A question mark makes the voice go up at the end. That is wanted in lines 3 and 4.
- If a word comes out wrong, write it as it sounds, for example “in-SPECT” if “Inspect” gets
  the wrong stress. Only the text box changes, never the transcript.


## 5. The script

One voice: the **Narrator**. The film shows no captions; the transcript under the player says the same.
“Start” is where the line must begin; “Window” is the most time it may take.

| # | Start | Window | Say exactly | What the viewer sees |
|---|---|---|---|---|
| 01 | 0:00.2 | 3.1 s | “Inspect runs after a Capture, every night, or when you ask.” | Three buttons; “after a Capture” lights up |
| 02 | 0:03.4 | 3.9 s | “The agent checks the spec against your rules.” | The rules card appears, a light beam scans the spec |
| 03 | 0:07.6 | 2.8 s | “Customer here, client there? Flagged.” | Two sections get red frames, labelled “customer” and “client” |
| 04 | 0:10.6 | 2.8 s | “No login timeout? Flagged as a gap.” | A dashed red frame around the quality requirements |
| 05 | 0:13.6 | 2.8 s | “A broken link is mechanical. The agent fixes it.” | A broken link turns into a whole one; the rule gets a blue check |
| 06 | 0:16.6 | 2.6 s | “Anything that needs judgement goes to you.” | The two red findings stay marked |
| 07 | 0:19.4 | 3.2 s | “Every finding becomes an open issue.” | Two red bolts fly into the issue list, which grows from 1 to 3 |
| 08 | 0:22.8 | 3.4 s | “The spec itself stays as it is.” | The spec, unchanged, with three open issues |
| 09 | 0:26.6 | 3.2 s | “AI checks. You decide. Systems forty-two.” | Call to action: “AI checks. You decide.” |

Tone: calm and matter-of-fact, like a colleague explaining. Lines 03 and 04 a touch lighter, as
if pointing at something on screen. Line 09 slower, with a short pause after each sentence.


## 6. Optional: sound effects, also from ElevenLabs

Open **Sound Effects** in the sidebar, type a description, set the duration, generate, download.
Keep them quiet; they sit under the voice.

| File | Start | Duration | Description to type |
|---|---|---|---|
| sfx-scan.mp3 | 0:04.0 | 3 s | “soft low electronic hum sweeping from left to right, subtle UI scan sound” |
| sfx-flag-1.mp3 | 0:08.3 | 0.5 s | “single soft alert ping, gentle, user interface notification” |
| sfx-flag-2.mp3 | 0:11.2 | 0.5 s | the same file again |
| sfx-fix.mp3 | 0:15.0 | 0.5 s | “short satisfying click, something snapping into place, UI” |
| sfx-drop-1.mp3 | 0:20.5 | 0.4 s | “soft paper drop, card landing on a stack, subtle” |
| sfx-drop-2.mp3 | 0:21.9 | 0.4 s | the same file again |


## 7. Put the clips on a 30-second timeline (Audacity)

1. Open Audacity. **Generate → Silence**, length `00 h 00 m 30.000 s`, OK. This is your timeline.
2. **File → Import → Audio**, select all clips (`01.mp3` … `09.mp3`, and the sound effects). Each
   lands on its own track, starting at 0.
3. For each clip: click its track, then in the **Time Shift** tool (the double arrow, or drag the
   clip’s top bar) move it until its left edge sits at its **Start** time. The ruler on top shows
   seconds; zoom in with Ctrl/Cmd + 1 for precision. Exact to a tenth of a second is enough.
4. Sound effects: turn their tracks down with the track’s **gain slider** to about −12 dB.
5. Press play and watch the film next to it (open the film with `?t=0` and start both together).
   Nudge a clip if a line feels early or late against the picture.
6. **Select all** (Ctrl/Cmd + A), **Effect → Normalize** to −1 dB, so the voice is loud enough.
7. **File → Export → Export as MP3**, 128 kbps, name it `inspect-voiceover.mp3`. Check that the
   file is 30 seconds long; trim or pad with silence at the end if needed.


## 8. Put it into the film

1. Copy `inspect-voiceover.mp3` into `assets/film/`, next to `inspect-loop.html`.
2. In `inspect-loop.html`, near the top of the script, change
   `const VOICEOVER_SRC = '';` to `const VOICEOVER_SRC = 'inspect-voiceover.mp3';`
3. Run `make dev` and open http://localhost:4242/idea/. The player now shows a **Sound off**
   button; browsers start videos muted, so viewers switch the sound on themselves.
4. Check: play from the start, drag the slider to a few places, and confirm the voice follows the picture.


## Voice used

| Film | Voice name | Voice ID | Model | Date |
|---|---|---|---|---|
| Inspect | | | Eleven Multilingual v2 | |
