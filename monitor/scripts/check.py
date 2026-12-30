"""Read the SOURCES secret, check each feed, write data/releases.json encrypted with PASSPHRASE."""
import base64, hashlib, json, os, re, sys, time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = Path(__file__).resolve().parents[2]
ATOM = "{http://www.w3.org/2005/Atom}"
# Holiday drawings, bonus pages and notices are not chapters.
SKIP = re.compile(r"(年賀|元旦)イラスト|おまけ|お知らせ|告知")


def parse_date(text):
    if not text:
        return datetime.min.replace(tzinfo=timezone.utc)
    try:
        date = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        date = datetime.fromisoformat(text.replace("Z", "+00:00"))
    return date if date.tzinfo else date.replace(tzinfo=timezone.utc)


def latest(xml, series):
    """Return (chapter label, link) for the newest chapter in an RSS or Atom feed."""
    found = []
    root = ET.fromstring(xml)
    for item in [*root.iter("item"), *root.iter(ATOM + "entry")]:
        title = (item.findtext("title") or item.findtext(ATOM + "title") or "").strip()
        atom_link = item.find(ATOM + "link")
        link = (item.findtext("link") or (atom_link.get("href") if atom_link is not None else "") or "").strip()
        if not title or SKIP.search(title) or not link.startswith(("https://", "http://")):
            continue
        date = item.findtext("pubDate") or item.findtext(ATOM + "published") or item.findtext(ATOM + "updated")
        found.append((parse_date(date), title, link))
    if not found:
        raise ValueError("no chapter entries in feed")
    _, title, link = max(found, key=lambda entry: entry[0])  # ties keep feed order
    label = title.replace(series, "").strip(" 　-|/")
    label = re.sub(r"^\[(.*)\]$", r"\1", label)
    return label or title, link


def fetch(url):
    if not url.startswith(("https://", "http://")):
        raise ValueError("feed address must be http or https")
    request = urllib.request.Request(url, headers={"User-Agent": "personal-dashboard-monitor/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read(5_000_000)


def key_for(passphrase, salt):
    return hashlib.pbkdf2_hmac("sha256", passphrase.encode(), salt, 600_000)


def seal(releases, passphrase):
    salt, iv = os.urandom(16), os.urandom(12)
    plain = json.dumps({"manga": releases}, ensure_ascii=False).encode()
    data = AESGCM(key_for(passphrase, salt)).encrypt(iv, plain, None)
    return {name: base64.b64encode(value).decode() for name, value in (("salt", salt), ("iv", iv), ("data", data))}


def unseal(box, passphrase):
    try:
        salt, iv, data = (base64.b64decode(box[name]) for name in ("salt", "iv", "data"))
        return json.loads(AESGCM(key_for(passphrase, salt)).decrypt(iv, data, None))["manga"]
    except Exception:  # first run, or the passphrase changed
        return []


def run(sources, previous, get=fetch):
    old = {entry["id"]: entry for entry in previous}
    releases, ok, failed = [], 0, 0
    for number, manga in enumerate(sources, 1):
        entry = old.get(manga["id"])
        if manga.get("feedUrl"):
            try:
                chapter, link = latest(get(manga["feedUrl"]), manga["title"])
                entry = {"id": manga["id"], "title": manga["title"], "latestChapter": chapter,
                         "publicationUrl": link, "lastChecked": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
                ok += 1
            except Exception as error:  # one broken feed must not stop the others
                print(f"::warning::series {number} failed ({type(error).__name__})")
                failed += 1
            time.sleep(1)
        else:
            entry = None
        if entry:
            releases.append(entry)
    return releases, ok, failed


def main():
    raw, passphrase = os.environ.get("SOURCES", ""), os.environ.get("PASSPHRASE", "")
    if not raw or len(passphrase) < 16:
        sys.exit("Add the SOURCES secret, and a PASSPHRASE secret of at least 16 characters.")
    try:
        sources = json.loads(raw)["manga"]
    except (ValueError, KeyError, TypeError):
        sys.exit("The SOURCES secret is not a valid manga list.")
    output = ROOT / "data/releases.json"
    previous = unseal(json.loads(output.read_text("utf-8")), passphrase) if output.exists() else []
    releases, ok, failed = run(sources, previous)
    output.write_text(json.dumps(seal(releases, passphrase)) + "\n", "utf-8")
    print(f"{ok} checked, {failed} failed")
    if failed and not ok:
        sys.exit(1)  # every feed failed: let GitHub report the run


if __name__ == "__main__":
    main()
