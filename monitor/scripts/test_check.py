import unittest
from check import latest, run, seal, unseal

def item(title, date, n):
    return f"<item><title>{title}</title><link>https://example.com/{n}</link><pubDate>{date}</pubDate></item>"

RSS = "<rss><channel>" + item("[年賀イラスト] Series", "Fri, 01 Jan 2027 03:00:00 +0000", 1) \
    + item("[第66話] Series", "Fri, 25 Dec 2026 03:00:00 +0000", 2) + "</channel></rss>"
ATOM = """<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>第3話</title>
<link href="https://example.com/3"/><updated>2026-12-01T00:00:00Z</updated></entry></feed>"""
SOURCE = [{"id": "a", "title": "Series", "feedUrl": "https://example.com/rss"}]

class Tests(unittest.TestCase):
    def test_rss_skips_holiday_art(self):
        self.assertEqual(latest(RSS, "Series"), ("第66話", "https://example.com/2"))
    def test_atom(self):
        self.assertEqual(latest(ATOM, "x"), ("第3話", "https://example.com/3"))
    def test_failure_keeps_previous(self):
        def broken(url): raise OSError("down")
        old = [{"id": "a", "latestChapter": "65"}]
        self.assertEqual(run(SOURCE, old, broken), (old, 0, 1))

    def test_encryption(self):
        box = seal([{"id": "a"}], "a long test passphrase")
        self.assertEqual(unseal(box, "a long test passphrase"), [{"id": "a"}])
        self.assertEqual(unseal(box, "wrong"), [])

if __name__ == "__main__":
    unittest.main()
