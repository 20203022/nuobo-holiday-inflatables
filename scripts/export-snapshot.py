"""Validate or export the published overlay. Does not read production settings."""
import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESOURCES = Path("src/main/resources")
STATIC = RESOURCES / "static"
ASSET_TYPES = {".css", ".js", ".webp", ".png", ".jpg", ".svg", ".json",
               ".woff2", ".ttf", ".txt", ".mp4"}
# Keep historical artwork and the second source film in Git only.
SOURCE_ONLY = {
    "videos/nuobo-production-story.mp4", "vendor/RoomEnvironment.js",
    "images/company/video-production-poster-source.png",
    "images/company/video-production-poster.png",
    "images/editorial/holiday-gold-detail.webp",
}


def overlay():
    for path in ROOT.glob("*.java"):
        text = path.read_text(encoding="utf-8-sig")
        package = re.search(r"^package (com\.noble\.shop(?:\.\w+)*);", text, re.M)
        if not package:
            raise ValueError(f"Unexpected Java package in {path.name}")
        yield path, Path("src/main/java", *package[1].split("."), path.name)
    for pattern in ("*.html", "admin/*.html", "account/*.html", "error/*.html",
                    "fragments/*.html"):
        for path in ROOT.glob(pattern):
            yield path, RESOURCES / "templates" / path.relative_to(ROOT)
    for path in (ROOT / "messages").glob("*.properties"):
        yield path, RESOURCES / "messages" / path.name
    for ext in ("css", "js"):
        for path in ROOT.glob("*." + ext):
            yield path, STATIC / ext / path.name
    for name in ("robots.txt", "sitemap.xml", "favicon.svg"):
        yield ROOT / name, STATIC / name
    for directory in ("images", "fonts", "videos", "vendor"):
        for path in (ROOT / directory).rglob("*"):
            if not path.is_file() or path.suffix.lower() not in ASSET_TYPES:
                continue
            rel = path.relative_to(ROOT).as_posix()
            if rel in SOURCE_ONLY or re.fullmatch(r"images/editorial/.*\.jpg", rel):
                continue
            if directory == "vendor":
                rel = ("css/" if path.suffix == ".css" else "js/") + rel
            yield path, STATIC / rel


def validate(items):
    targets = {dest for _, dest in items}
    if len(targets) != len(items):
        raise ValueError("Duplicate export paths")
    refs = re.compile(r"""(?:href|src)=["']/([^"'\s?#]+\.(?:css|js|webp|jpg|png|svg|woff2|mp4))""")
    for path, dest in items:
        if path.is_symlink() or ROOT not in path.resolve().parents or not path.stat().st_size:
            raise ValueError(f"Invalid file: {path}")
        if dest.suffix == ".html":
            for asset in refs.findall(path.read_text(encoding="utf-8-sig")):
                if STATIC / asset not in targets:
                    raise ValueError(f"{path.name} references missing /{asset}")
    for img in ("logo.svg", "nuobo-shop-1213/shop.js", "nuobo-shop-1213/shop.css",
                "nuobo-admin-1213/desk.js", "nuobo-buyer-1213/hub.js"):
        if STATIC / "images" / img not in targets:
            raise ValueError(f"Missing asset: {img}")
    print(f"Validated {len(items)} files, including "
          f"{sum(dest.suffix == '.html' for dest in targets)} templates")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, help="new output directory")
    args = parser.parse_args()
    items = list(overlay())
    validate(items)
    if args.output:
        args.output.mkdir(parents=True, exist_ok=False)
        for path, dest in items:
            out = args.output / dest
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(path, out)
        print(f"Exported to {args.output.resolve()}")


if __name__ == "__main__":
    main()
