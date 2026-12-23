---
name: aac-m4a-works-on-iphone
description: "The owner's 2026-12-19 phone test proved AAC .m4a and ALAC work through CopyTrans → Apple Music (tags, cover, sort order)"
metadata:
  type: project
---

On 2026-12-19 the owner moved a test set through CopyTrans to Apple Music on their iPhone. It held AAC-LC 160 kb/s .m4a files with `©nam`, `sonm`, `©ART`, `©alb`, `aART`, `trkn` and `covr`, one MP3 control and one ALAC .m4a. Everything worked: the files played, titles were clean, covers showed, and the order followed the sort title (`sonm`).

**Why:** CLAUDE.md used to say only MP3 was proven. That doubt is settled; the owner wants .m4a to save space. #16 is closed, and the build is #218/#219/#220 under #29.

**How to apply:** Don't ask for another AAC phone test. Do test each new provider path (spotdl `--format m4a`) once on the phone. Copying the iPhone over USB fails if usbipd has the device "Shared (forced)" for WSL; see [[iphone-usbipd-conflict]].
