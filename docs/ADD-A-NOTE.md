# Add a new tester note without making the videos again

The videos show the notes up to the day they were made. New notes go in one small file and show on the Progress page under **Newest notes. And counting.**

1. Open `data/latest-notes.json` on GitHub (the pencil icon) or in your editor.
2. Add one entry to the `notes` list. Newest first. Use the tester's exact words.

```json
{
  "notes": [
    {
      "who": "@handle",
      "date": "21 Dec",
      "words": "What they said, word for word.",
      "fix": "What changed, or No change asked."
    }
  ]
}
```

3. Save. When the site updates the note shows on the Progress page and the count says how many are newer than the videos.

Nothing else changes. No video needs to be made again.
