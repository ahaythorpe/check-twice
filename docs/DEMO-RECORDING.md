# Demo video recording kit

The 75 second demo plan: https://claude.ai/artifact/QzLo2gBDav7GkhzcxTNLQF. This page turns it into the exact files to record.

The opening is the biggest fix. **No title card.** The film starts on a real iPhone: a scam text, a forward to the Elf, and the NAUGHTY seal by second 4.

Slogan for the film, the thumbnail and the page: **Scam text? Text the Elf.**

## 1. Record the phone clips (iPhone screen recording)

Do Not Disturb on. Light mode. Clear other chats. Record each flow 3 times and keep the cleanest.

| File to save | What to record | Seconds |
|---|---|---|
| `video/clips/d-forward.mp4` | A scam text in Messages. Touch and hold it, Forward, send to the Elf (+1 650 531 9005). The Elf's reply arrives with the NAUGHTY seal. Keep it as one unbroken take. | 5 to 8 |
| `video/clips/d-imessage.mp4` (optional) | Reply 1 so the Elf writes the Scamwatch report. Then reply 3 for the family warning. | 8 to 10 |

**Honesty rule.** The scam in the first clip is either a real scam text someone on the team received (blur the sender's number) or one of the demo scams shown as a demo. Do not call a written demo text real. The NICE message should be a real one with permission or a plain made-up one.

## 2. Record the voice (Bella's own voice)

Voice Memos, in a wardrobe or under a blanket, phone 20 cm from your mouth. Smile while you read. Slightly faster than feels natural. Save each line as the file named below (m4a). The build uses your file in place of the computer voice and never overwrites it.

| Scene | Voice line | Save as |
|---|---|---|
| d-forward | Got a text like this? Forward it to the Elf. | `video/vo/d-forward.m4a` |
| d-paste | Paste any message you are not sure about. | `video/vo/d-paste.m4a` |
| d-verdict | Naughty. And it tells you why in plain words. | `video/vo/d-verdict.m4a` |
| d-agent | Tapped or paid already? Step by step help guides you with real links. The main way in is iMessage. | `video/vo/d-agent.m4a` |
| d-mail | Then visit Santa's mail room and watch the Elves at work. | `video/vo/d-mail.m4a` |
| d-nice | Real messages from Mum stay nice. | `video/vo/d-nice.m4a` |
| d-calm | Testers asked for less. One tap gives a calm view. | `video/vo/d-calm.m4a` |
| d-shane | Shane wrote an investor scam. It slipped past. Not any more. | `video/vo/d-shane.m4a` |
| d-end | Check Twice. Free. No app. No sign up. Text the Elf. Merry Christmas. | `video/vo/d-end.m4a` |

## 3. Build

```
node scripts/video-numbers.mjs      # counts come from the notes
node scripts/video-build.mjs demo60  # then render the project it makes
```

The build lists anything still missing and shows a placeholder naming it. **Do not publish while a placeholder shows.**

## 4. Scenes in order (each scene grows to fit its voice line, so expect about 65 to 75 seconds)

| # | Scene | Caption on screen | Clip ready |
|---|---|---|---|
| 1 | d-forward (5s) | Got this text? | NO. record video/clips/d-forward.mp4 |
| 2 | d-paste (4s) | Got a weird text? Paste it. | yes |
| 3 | d-verdict (7s) | Stamped NAUGHTY. Here is why. | yes |
| 4 | d-agent (7s) | Step by step help. After the check. | yes |
| 5 | d-mail (7s) | Visit Santa's Mail room. | yes |
| 6 | d-nice (5s) | Real texts stay NICE. | yes |
| 7 | d-calm (5s) | You asked for less. Tap Calm view. | yes |
| 8 | d-shane (6s) | A real tester found a miss. Fixed. | yes |
| 9 | d-end (4s) | Scam text? Text the Elf. | yes |

## 5. Upload

- Title: "Check Twice: forward a scam text, the Elf stamps it NAUGHTY".
- Thumbnail: `video/thumbnail/youtube-thumbnail.jpg` is a draft. Swap the phone for a real screenshot of the Elf's reply from your iPhone.
- First line of the description: the Text START number and the live link.
- Chapters: Demo 0:00, Real testers and fixes (the tester scene), End card.
- Then send the link and it goes in `src/lib/links.ts` (YOUTUBE_DEMO_URL).

Slogan note: the plan found "Don't click it. Text it." too close to another product's tagline, so it was replaced everywhere in the app and the scripts.
