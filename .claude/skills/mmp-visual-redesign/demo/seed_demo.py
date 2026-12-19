"""A made-up library for redesign rounds, layout sweeps and research screenshots.

The web UI reads everything from OUTPUT_DIR (records, folders, covers, job history) and
LINKS_FILE, so pointing a throwaway server at this folder shows every tab with data and nothing
of the owner's: the repo is public, and screenshots of the real library would publish their
playlists. Nothing here downloads, and nothing touches downloads/ or links.txt.

    .venv\\Scripts\\python -X utf8 .claude/skills/mmp-visual-redesign/demo/seed_demo.py [DIR]

DIR defaults to <temp>/mmp-demo and is wiped and rebuilt each time (it refuses any folder that
is not empty and was not made by this script). Then start the server on it:

    $env:OUTPUT_DIR = "<DIR>\\downloads"; $env:LINKS_FILE = "<DIR>\\links.txt"
    .venv\\Scripts\\uvicorn web_app:app --host 127.0.0.1 --port 8082

The records are written through the app's own StateStore, so they are exactly what a run
writes. MP3s are placeholders ("ID3" and zeros in an NTFS-compressed folder: the sizes read as
real, the whole library costs about 3 MB of disk); no player is pointed at them.
"""

from __future__ import annotations

import json
import os
import random
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import zlib
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(REPO))
from src.state import DONE, FAILED, UNAVAILABLE, StateStore  # noqa: E402

MARK = ".mmp-demo"
rng = random.Random(7)   # the same library every time, so shots compare

WORDS_A = ["Neon", "Velvet", "Paper", "Golden", "Static", "Quiet", "Midnight", "Hollow", "Silver",
           "Broken", "Electric", "Summer", "Glass", "Lucky", "Slow", "Wild", "Distant", "Burning"]
WORDS_B = ["Hearts", "Avenue", "Signals", "Rain", "Motel", "Satellites", "Tides", "Garden",
           "Highway", "Daydream", "Echoes", "Shadows", "Static", "Parade", "Window", "Weather"]
ARTISTS = ["The Long Weekends", "Mara Ellis", "Kito Vance", "Hollow Pines", "DJ Saffron",
           "Ruby & The Tramlines", "Oslo Night Bus", "Juniper Kay", "Faded Postcards",
           "Théo Marchand", "Lumen Drive", "Selma Okafor", "North Arcade"]
EXTRAS = ["", "", "", "", " (Live)", " (Acoustic)", " - Remastered", " (feat. Juniper Kay)",
          " (Extended Mix)", " (Slowed + Reverb)"]

# provider, link, name, folder?, total, (failed, unavailable, pending), removed, cover colour
PLAYLISTS = [
    ("spotify", "https://open.spotify.com/playlist/37i9demoLateNight01",
     "Late Night Drive", True, 42, (0, 0, 0), 0, (40, 52, 88)),
    ("spotify", "https://open.spotify.com/playlist/37i9demoSundayCof02",
     "Sunday Morning Coffee", True, 18, (2, 0, 1), 0, (176, 128, 80)),
    ("spotify", "https://open.spotify.com/album/4demoAlbumCafeElec03", "Café Électrique", True, 11, (0, 0, 0), 0, None),
    ("youtube", "https://www.youtube.com/playlist?list=PLdemoLofiStudy0004",
     "Lo-fi Study Mix", True, 60, (0, 3, 0), 0, (92, 140, 120)),
    ("youtube", "https://www.youtube.com/playlist?list=PLdemoLiveSessions05",
     "Live Sessions", False, 12, (0, 0, 12), 0, None),
    ("soundcloud", "https://soundcloud.com/demo-user/sets/gym-rotation",
     "GYM ROTATION", True, 95, (9, 4, 0), 0, (150, 40, 48)),
    ("soundcloud", "https://soundcloud.com/demo-user/sets/bedroom-producers",
     "Bedroom Producers", True, 24, (0, 0, 0), 3, (70, 70, 74)),
    ("soundcloud", "https://soundcloud.com/demo-user/sets/3am-finals",
     "Songs I Found At 3am While Pretending To Study For Finals (Extended Edition)",
     True, 137, (1, 2, 30), 0, (120, 90, 160)),
]
LEGACY_FOLDER = "Old Mixtape 2019"   # a folder from before records existed: no record, files only
OFF_LINK = ("[Christmas Party](https://open.spotify.com/playlist/37i9demoChristmas0009)", "off")


def title() -> tuple[str, list[str]]:
    a = rng.choice(ARTISTS)
    return f"{rng.choice(WORDS_A)} {rng.choice(WORDS_B)}{rng.choice(EXTRAS)}", [a]


def placeholder(path: Path, size: int) -> None:
    """A file that reads as `size` bytes: "ID3" and zeros. The folder is NTFS-compressed on
    Windows (compress_folder), so each costs about 4 KB of disk once the lazy writer has run;
    elsewhere truncate() leaves a hole on every common filesystem."""
    with open(path, "wb") as f:
        f.write(b"ID3")
        f.truncate(size)


def compress_folder(folder: Path) -> None:
    """New files in `folder` are NTFS-compressed. Sparse files were tried first: the flag set,
    but something on the owner's PC (antivirus or a filter driver) filled every hole in about
    ten seconds, and the library cost 2 GB. Zeros compress to nothing, and that sticks."""
    if os.name != "nt":
        return
    try:
        subprocess.run(["compact", "/c", "/q", str(folder)], capture_output=True, check=False, timeout=30)
    except (OSError, subprocess.SubprocessError):
        pass   # uncompressed: about 2 GB of placeholders, still only in the temp folder


def png(path: Path, rgb: tuple[int, int, int], n: int = 64) -> None:
    """A flat-colour cover with a darker lower half, written without an image library."""
    rows = b"".join(b"\x00" + bytes((rgb if y < n // 2 else tuple(c * 3 // 4 for c in rgb)) * n)
                    for y in range(n))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def main() -> None:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "mmp-demo").resolve()
    real = (REPO / "downloads").resolve()
    if root == real or real in root.parents or root == REPO or root in real.parents:
        sys.exit(f"refusing {root}: that is (or holds) the owner's library")
    if root.exists():
        if any(root.iterdir()) and not (root / MARK).exists():
            sys.exit(f"refusing {root}: not empty and not made by this script")
        shutil.rmtree(root)
    out = root / "downloads"
    root.mkdir(parents=True)
    compress_folder(root)   # before anything is made in it: new folders inherit the flag
    out.mkdir()
    (root / MARK).write_text("made by seed_demo.py; safe to delete\n", encoding="utf-8")

    store = StateStore(out)
    now = time.time()
    links = ["# Demo links (made up). Every tab of the web UI reads this file.", ""]
    for provider, link, name, has_folder, total, (n_fail, n_unav, n_pend), n_removed, colour in PLAYLISTS:
        links.append(f"[{name}]({link})")
        st = store.open(provider, link)
        folder = name if has_folder else ""
        st.update_meta(name=name, folder=folder)
        entries = []
        for i in range(1, total + n_removed + 1):
            t, artists = title()
            entries.append({"key": f"{provider[:2]}{i:04d}", "index": i, "title": t, "artists": artists,
                            "duration_ms": rng.randint(140, 320) * 1000})
        st.sync_tracks(entries)
        statuses = [FAILED] * n_fail + [UNAVAILABLE] * n_unav + [None] * n_pend
        statuses += [DONE] * (total + n_removed - len(statuses))
        rng.shuffle(statuses)
        pdir = out / folder if folder else None
        if pdir:
            pdir.mkdir(parents=True, exist_ok=True)
        for e, status in zip(entries, statuses):
            if status == DONE and pdir:
                f = pdir / f"({e['index']:04d}) {e['title']}.mp3"
                placeholder(f, rng.randint(2_600_000, 9_800_000))
                st.mark(e["key"], DONE, file=f, save=False, tagged="demo", gain=0)
            elif status == FAILED:
                st.mark(e["key"], FAILED, save=False, error=rng.choice([
                    "This video is DRM protected", "HTTP Error 403: Forbidden",
                    "No YouTube result close enough to this song", "Download failed"]))
            elif status == UNAVAILABLE:
                st.mark(e["key"], UNAVAILABLE, save=False, error=rng.choice([
                    "Video unavailable", "This track was removed by the uploader", "Private video"]))
        if n_removed:
            # Songs that left the source playlist: the record keeps them, the files move to _removed/.
            st.sync_tracks(entries[:total])
            rdir = out / "_removed" / folder
            rdir.mkdir(parents=True, exist_ok=True)
            for e in entries[total:]:
                f = pdir / f"({e['index']:04d}) {e['title']}.mp3" if pdir else None
                if f and f.exists():
                    f.rename(rdir / f.name)
        st.update_meta(name=name)
        st.save()
        if colour:
            (out / ".icons").mkdir(exist_ok=True)
            png(out / ".icons" / f"{name}.png", colour)
    links += ["", f"# {OFF_LINK[0]}", ""]

    legacy = out / LEGACY_FOLDER
    legacy.mkdir()
    for i in range(1, 15):
        t, _ = title()
        placeholder(legacy / f"{i:03d} {t}.mp3", rng.randint(3_000_000, 8_000_000))

    jobs = []
    for i, (status, done, failed, pending, hours) in enumerate([
        ("completed", 42, 0, 0, 2), ("partial", 160, 13, 30, 26), ("failed", 0, 4, 60, 50),
        ("cancelled", 51, 0, 44, 75), ("completed", 284, 0, 0, 170),
    ]):
        start = now - hours * 3600
        jobs.append({"job_id": f"demo{i:04d}", "status": status, "links": [p[1] for p in PLAYLISTS[: 2 + i]],
                     "providers": sorted({p[0] for p in PLAYLISTS[: 2 + i]}), "parallel": False,
                     "speed": ["balanced", "fast", "careful"][i % 3], "created_at": start,
                     "started_at": start + 2, "finished_at": start + 60 * (8 + 13 * i),
                     "exit_code": {"completed": 0, "partial": 2, "failed": 1, "cancelled": 3}[status],
                     "missing_tracks": failed + pending, "done": done, "failed": failed,
                     "pending": pending, "total": done + failed + pending})
    (out / ".web").mkdir()
    (out / ".web" / "jobs.json").write_text(json.dumps(jobs, indent=2), encoding="utf-8")
    (root / "links.txt").write_text("\n".join(links) + "\n", encoding="utf-8")
    print(f"demo library: {root}")
    print(f'  $env:OUTPUT_DIR = "{out}"; $env:LINKS_FILE = "{root / "links.txt"}"')


if __name__ == "__main__":
    main()
