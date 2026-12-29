# Tools · Meeting transcript recorder

## What and why (project coordinator)
**The ask, in Dmytro's words (2026-12-29):** "create small background app with a panel like that where i can press to record transcript for the meetings where they agreed, identify language (or languages), set appropriate folder (daily or whatever) and save it locally in raw knowledge". "A panel like that" = a macOS menu bar icon with a small dropdown menu (his screenshot: an icon in the top bar, menu with "Activate Backup…", "Help").

**Why it matters:** Mykhailo leaves end of December and the January meetings (dailies, KT follow-ups, client calls) are where answers come from. Today those answers live in Dmytro's memory. With transcripts in knowledge/raw, the coordinator can sort them into notes the same way kt-sorting did with the KT calls.

**Rules that shape it (decided by the project coordinator, Dmytro can override):**
- Local only. Audio and text never leave this Mac: transcription runs on-device. No cloud speech service (sending project data to a new service is Dmytro's call, and he didn't ask for it). Downloading a model once is fine.
- Consent: recording starts only after Dmytro confirms "everyone agreed" (one click in the menu before Start). The transcript header records that it was confirmed.
- Saved into knowledge/raw, which is gitignored and never edited after saving, same as the KT originals.

**Defaults (proposed, change if wrong):**
- Menu: Start recording (asks: "Everyone agreed?"), Stop, folder choice, Open folder, Quit. A visible red state in the menu bar while recording.
- Captures both sides: the mic (Dmytro) and the Mac's sound (the others in Teams/Zoom/browser). Keeping them as two tracks gives a cheap speaker split: "Me" and "Others".
- Language: detected automatically, per part of the meeting, because calls mix languages (likely English, Ukrainian, maybe Russian). The header lists the languages found; each part is transcribed in its own language, not translated.
- Folder: chosen from a short list, default the last one used: daily, kt, client, other, plus "New folder…". Path: knowledge/raw/meetings/<folder>/YYYY-MM-DD-HHMM-<title>.md. Title optional, asked at Stop.
- File: Markdown with a header (date, start/end, duration, folder, languages, consent confirmed) then timestamped lines with speaker.
- Audio: deleted once the transcript is saved; a setting keeps it next to the transcript.
- Runs at login, no Dock icon.

**What's unclear:**
- Which on-device engine works best for mixed Ukrainian/English and fits this Mac (Apple's on-device speech vs a Whisper model). For the development coordinator to choose.
- Capturing the other side may need a macOS permission (screen/system audio recording). Dmytro will need to grant it once.
- Policy: whether EPAM or the client allow recording their meetings at all. Dmytro says it's only for meetings where people agreed; the board already has an open question to EPAM IT/security about Teams.

**Good result:**
- One click to start, one to stop; a transcript appears in the chosen folder within a few minutes of Stop for a 30-min call.
- Both voices are in it, in the right language, readable enough to sort into notes.
- Nothing is sent over the network during a recording or a transcription (checked).
- A short "how to use" in the development note, and the coordinator knows where new transcripts land.

## Plan, status, result (development coordinator)

### Plan (2026-12-29, go from Dmytro 2026-12-29; thread running)
Engine: Whisper large-v3-turbo through whisper.cpp (Homebrew, runs on the Mac's GPU), after Stop, not live. It detects the language per chunk and knows Ukrainian well. Apple's new on-device speech (macOS 26) needs the language chosen up front and has no detection; its Ukrainian support is a guess, so not chosen.
- Languages: the audio is cut at pauses into chunks of about 30 s to 2 min. Each chunk gets its language detected, limited to a list in settings (default en, uk, ru) so a short chunk isn't misread as Polish, then transcribed in that language. No translation.
- Capture: mic through AVAudioEngine with Apple's echo cancelling on, so others' voices from speakers don't come back as "Me". The Mac's sound through a Core Audio system tap (macOS 14.4+), which needs only the "System audio recording" permission, not screen recording. Two tracks, "Me" and "Others", merged by time.
- App: Swift package, SwiftUI menu bar extra, no Dock icon, starts at login. Built with the command line tools (no Xcode here) into an .app with a build script, signed ad hoc. Menu and file exactly as in the defaults above.
- Where: code in ~/hub/tools/meeting-recorder (committed to hub, branch tools/meeting-recorder, worktree ~/hub/.claude/worktrees/tools-meeting-recorder). Transcripts in knowledge/raw/meetings/ (gitignored already). Temporary audio in ~/Library/Caches, deleted after saving unless the setting keeps it.
- Network: the app has no network code; whisper.cpp runs offline. Checked with nettop during a test transcription and with Wi-Fi off.
- Dmytro does once in Terminal: brew install whisper-cpp, download the model (about 1.6 GB, Hugging Face is likely blocked in the app), grant mic and system audio permissions on first Start.
- Tests: the thread plays spoken audio made with say (English, Ukrainian voice Lesya, Russian voice Milena, mixed) through the speakers, plus a mic line; checks the languages, both speakers and the header. One real 30-min call by Dmytro for timing.
- Thread: "Tools · Meeting transcript recorder", Medium. Rough cost $5–10 (guess). QA thread after.

Open: the policy question (EPAM, client) stays on the board. Build now; use it on internal calls until it's answered.
