# BEST KIND — A Little Piece of Home

Interactive web edition of Summer Scott’s editorial magazine, rebuilt to match the print spreads.

**Live:** https://summerjkscott.github.io/best-kind/

## Local preview

```bash
cd ~/Desktop/best-kind
python3 -m http.server 8080
```

Open http://localhost:8080

## Notes

- Print PDF is the source of truth for layout, type, colour, and copy.
- Adobe Fonts kit (Baskerville, ITC American Typewriter, Clother Black) can be pasted into each page `<head>` when available; the site currently uses system stacks that match those faces on macOS.
- `noindex` is set while this remains a class project.
