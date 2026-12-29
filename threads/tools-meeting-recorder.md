# Tools · Meeting transcript recorder

Goal: a macOS menu bar app that records a meeting (mic + system audio) after a consent click and saves an on-device transcript with detected languages into knowledge/raw/meetings/<folder>/.
Task file: ~/hub/tasks/meeting-recorder.md (what and why, defaults, and the approved plan, go from Dmytro 2026-12-29).
Repo: ~/hub (code in tools/meeting-recorder). Branch tools/meeting-recorder, worktree ~/hub/.claude/worktrees/tools-meeting-recorder.

What we know:
- macOS 26.7, Apple silicon, Swift from the command line tools, no Xcode. Homebrew is there; whisper.cpp and the model are not installed: write the exact Terminal commands for Dmytro (brew install whisper-cpp; the model download), he runs them.
- Model path (Dmytro installed it, 2026-12-29): ~/Library/Application Support/meeting-recorder/models/ggml-large-v3-turbo.bin, as a setting with that default; whisper-cli from Homebrew.
- Network to Hugging Face and GitHub is probably blocked in this app; don't work around it.
- say has voices for Ukrainian (Lesya) and Russian (Milena) for test audio.
- Mic and system audio permissions need Dmytro's click once; ask him when you get there.

Good result:
- One click to start (after "Everyone agreed?"), one to stop; a transcript in the chosen folder within a few minutes for a 30-min call.
- Me and Others both there, each part in its own language, header as in the task file.
- No network during recording or transcription, checked (nettop, Wi-Fi off).
- Starts at login, no Dock icon; a short how-to in the result.

## Live mic test (2026-12-29 18:00-18:05)
- Freeze after Start found and fixed (commit df298b7): picking a chosen mic sent AVAudioEngineConfigurationChange, the handler rebuilt the engine on the main thread (picks the device again -> new change -> loop) while the engine thread waited on main: deadlock. Now handled off main, debounced 0.5 s, same engine restarted for a chosen mic.
- After the fix + tccutil reset: AT2040USB records (peaks 0.001-0.019, no zeros). So the zeros were the stale TCC grant after ad-hoc rebuilds.
- Transcript 2026-12-29-1804-test.md: Me (uk), near word for word ("завчора", "в Твічі" for "двічі" are the only errors). 1803-test.md: short "проверка раз два" detected as ru (fine for a Russian phrase).
- The 1804 transcript ends after "на телефоні" because Dmytro stopped reading there (no English line was spoken): nothing lost at Stop. Live mic test passed.
- Others silent in both: expected, nothing was playing.
- Test transcripts (1706, 1749, 1752, 1801, 1803, 1804) deleted with Dmytro's ok, 2026-12-29.

## Echo + network test (18:08, speakers, Wi-Fi on: Dmytro couldn't turn it off, another session was working)
- say -v Samantha played English through the speakers while recording. Transcript daily/2026-12-29-1808-test.md: all of it as Others (en), right.
- Two short echoes leaked as Me ("One blocker.", "Thank you."): the filter kept every Me line under 4 words. Fixed (commit ea649fa): a short Me line is dropped only when the same phrase is inside an Others line within 1 s. Checked on these lines plus real replies ("Yes, exactly.", a later "Thank you." are kept). Rebuilt and installed.
- Network: lsof on the app every 2-4 s through recording and transcription: 0 sockets (and whisper-cli checked while it ran). A Wi-Fi-off run is still to do when nothing else needs the network.
- 1808-test.md (test) still in daily/: a hook blocks deleting in knowledge/raw, so Dmytro deletes it by hand.

## Status (2026-12-29 18:00, handover)
- Code: branch tools/meeting-recorder, worktree ~/hub/.claude/worktrees/tools-meeting-recorder, last commit "mic menu, fresh engine per start…". Build+install: tools/meeting-recorder/build.sh (kills and reinstalls ~/Applications/Meeting Recorder.app). SwiftPM needs --disable-sandbox (in build.sh).
- Works and checked: transcription of test tracks in /tmp/mr-test (me.wav, others.wav, me5.wav, others5.wav; CLI: .build/release/MeetingRecorder --transcribe --me … --others … --folder test --hub /tmp/mr-test/hub): en/uk/ru right per part, 5 min of speech in 63 s, Metal, 0 sockets (lsof). WAV header repair after crash (--repair-wav). Live system audio capture (Others) works.
- Review (Opus subagent) done; fixed: crash recovery (job.json with stillRecording at Start, recovered at launch), headset tap buffers, short replies kept, echo filter needs 4+ words, sessions in ~/Library/Application Support/meeting-recorder/sessions, App Nap, double clicks. Not done: output device change mid-meeting (rebuild tap), sample rate listeners, stable signing.
- Open problem: live mic ("Me") recorded exact zeros. Found: echo cancelling (voice processing) gave 5 silent channels; plain mic also zeros -> likely stale TCC grant after each ad-hoc rebuild (status says allowed, no prompt). Dmytro uses an external mic AT2040USB (not the default input); a Microphone menu was added. Chosen mic records without echo cancelling.
- Waiting on Dmytro: ran (or will run) `tccutil reset Microphone local.hub.meeting-recorder; tccutil reset AudioCapture local.hub.meeting-recorder; killall MeetingRecorder; open ~/Applications/"Meeting Recorder.app"`, pick Microphone > AT2040USB, Start > Yes > Allow both prompts > speak Ukrainian > Stop and save > Save. Then read ~/Library/Application Support/meeting-recorder/debug.log (formats, per-channel peaks) and the newest file in ~/Work/hub/knowledge/raw/meetings/daily/.
- Every rebuild needs that tccutil reset again. Consider a stable self-signed signing identity before handing over.
- Still to do after the mic works: test echo with speakers, delete test transcripts in knowledge/raw/meetings/daily (2026-12-29-1706, -1749, -1752 and new test ones) with Dmytro's ok, Wi-Fi-off check, README how-to, Result section, merge note for the dev coordinator, report_to_parent.
- Self-test mode (--selftest N) stalled once (timer never fired); not needed, could be removed.

## Result (2026-12-29 18:30)
What came out: Meeting Recorder, a menu bar app (no Dock icon, starts at login) in tools/meeting-recorder, branch tools/meeting-recorder (commits 163a12a..f0c97f0 plus README 1e5266e). One click Start > "Yes, everyone agreed", one click Stop and save. Me = mic, Others = system audio, transcribed on the Mac with whisper.cpp large-v3-turbo, each part in its own language, header with date, duration, languages, consent, speakers, model; audio deleted afterwards. How-to: tools/meeting-recorder/README.md.

How it was checked:
- Test tracks: en/uk/ru right per part; 5 min of speech in 63 s (30-min call about 6 min).
- Live, Dmytro's AT2040USB: Ukrainian read as Me (uk), near word for word; nothing lost at Stop.
- Live, speakers: English from the Mac all as Others; short echoes into Me fixed (ea649fa, f0c97f0).
- Network: 0 sockets (lsof every 2-4 s) through recording and transcription.
- Two fresh reviewers (full code earlier, today's fixes now); their findings fixed: freeze after Start with a chosen mic (df298b7), one-word replies dropped as echo, unplugged chosen mic not logged or recovered.

Still open:
- Wi-Fi-off run: Dmytro couldn't turn Wi-Fi off today (another session was working). lsof already shows no network; this is the last formal check.
- Every rebuild needs the tccutil reset in the README (ad-hoc signing). A stable self-signed identity would end that; none exists on this Mac (security find-identity: 0).
- Not done from the first review: output device change mid-meeting (system audio tap not rebuilt), sample rate change listeners. --selftest stalled once, could be removed.
- Dmytro: delete knowledge/raw/meetings/daily/2026-12-29-1808-test.md by hand (a hook blocks it), and run the tccutil reset once before the next real meeting.

Merge note for D: branch tools/meeting-recorder, only tools/meeting-recorder/ (Swift package, build.sh, README, Info.plist). Needs Homebrew whisper-cpp and the model file (paths in README). Merge into hub is D's/Dmytro's call; nothing is pushed.

## Status (2026-12-29 18:50, stopped for usage limit)
- D asked before QA: keep Others recording when the output device or sample rate changes; drop --selftest. Done in code, commit on tools/meeting-recorder ("System audio: rebuild the tap..."): listeners on default output / default system output (system object), tap format, aggregate nominal sample rate and is-alive; debounced 0.5 s on main, tap+aggregate torn down and rebuilt (writer stays open, gap = silence, TrackWriter already re-creates its converter on a new rate); retries every 2 s up to 1 min, then status "Mac's sound lost". --selftest removed. Builds and is installed.
- NOT tested live yet. Next: Dmytro runs the tccutil reset, Start; I play `say` speech ~60 s; Dmytro switches System Settings > Sound > Output Razer Nommo V2 -> MacBook Pro Speakers -> back (optionally Audio MIDI Setup: Razer 48000 -> 44100 Hz). Check debug.log for "system: output device or format changed, capturing again" + "system: capture from <uid>", and that Others in the transcript is continuous. Watch for a rebuild loop (a change notice caused by the rebuild itself): log would show "capturing again" every ~0.5 s.
- Then: fresh reviewer on this commit, update Result, tell D (D starts a QA thread). Wi-Fi-off run and deleting daily/2026-12-29-1808-test.md (Dmytro, by hand) still open.
