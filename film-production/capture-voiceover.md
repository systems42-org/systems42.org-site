# systems42 Capture loop – voiceover script (30 s)

The film is `assets/film/capture-loop.html`, shown on `/idea/` under Capture.
Record one continuous English track, 30 s long, starting at 0:00.
Save it as `capture-voiceover.mp3` next to the film and set
`VOICEOVER_SRC = 'capture-voiceover.mp3'` at the top of the script in the HTML.
The player then shows a sound toggle and keeps the track in sync when viewers seek.

Voices: **Narrator**, **Agent** (calm, slightly synthetic), **You** (the human reviewer).
Timecodes are where each line should *start*; the window shows how much room it has.
The film shows no captions. The narrator's lines follow the transcript under the player; where the transcript is longer, the narrator says the short form.

| Start | Window | Voice | Line | On screen |
|---|---|---|---|---|
| 0:00.3 | 1.2 s | You | “Capture my inbox, please.” | Inbox with email, small diagram, transcript and large diagram; speech bubble |
| 0:01.5 | 1.2 s | Narrator | “Capture starts on your inbox.” | The email moves towards the loop |
| 0:02.8 | 5.0 s | Narrator | “The agent turns them into markdown, files them in the right sections and links them.” | Email and small diagram leave the loop as markdown pages (“M”), land in a green req42 and a blue arc42 section, a link appears between them |
| 0:08.2 | 1.5 s | Narrator | “Something unclear?” | Transcript moves out, red bolt appears on it |
| 0:09.9 | 1.3 s | Agent | “Who signs off releases?” | Question card appears |
| 0:11.5 | 1.5 s | You | “QA signs off.” | Check next to QA |
| 0:13.3 | 2.4 s | Narrator | “Your decision goes into the spec.” | Transcript lands in a shared section, linked; “QA signs off” in the spec |
| 0:16.2 | 1.6 s | Narrator | “A bigger diagram, two questions.” | Large diagram moves out, bolt appears |
| 0:17.9 | 1.2 s | Agent | “Retries? Owner?” | Card with two empty lines |
| 0:19.2 | 1.2 s | You | “Three retries.” | “3” typed |
| 0:20.7 | 1.8 s | You | “Owner? …Not sure yet.” | Reviewer hesitates, bolt next to Owner |
| 0:22.6 | 3.6 s | Narrator | “No answer yet? Then it records an open issue, in the same spec.” | Bolt travels along the dashed path into the spec |
| 0:26.6 | 3.4 s | Narrator | “One spec. No guessing. systems42.” | Call to action |

Sound effects (optional, mix into the same track): soft click when a section lights up at
5.0 s, 7.8 s, 15.4 s and 24.8 s; light keyboard taps at 0.1–0.4 s, 10.8–11.7 s and 18.7–19.3 s.
