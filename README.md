# BEST KIND — A Little Piece of Home

Web edition of Summer Scott's editorial magazine *Best Kind*, Vol. 1 / 2026 (Editorial Design, OCAD University).

## Put it on GitHub Pages

1. In your `best-kind` repo, delete everything except the hidden `.git` folder.
2. Copy everything from this folder into the repo.
3. Commit and push. GitHub Pages updates in a minute or two.

## One step left: fonts

On a Mac, American Typewriter and Baskerville are already installed, so the site looks right there. On Windows and Android the titles fall back to Courier until you add the fonts as web fonts:

1. Go to fonts.adobe.com (included with Creative Cloud) and create a **Web Project**.
2. Add **ITC American Typewriter** (Light, Medium, Bold) and **Baskerville** (Regular, Italic, SemiBold).
3. Copy the project's `<link>` tag and paste it into each `.html` file, where the comment says "Adobe Fonts".
4. Adobe shows the CSS names to use. If they differ from `itc-american-typewriter` and `baskerville-urw`, change `--display` and `--body` at the top of `css/styles.css`.

The chapter numbers (Clother), the logo, the handwritten page numbers and the map are vector art taken from the print PDF, so they need no fonts.

## Files

- `index.html` cover · `contents.html` · `introduction.html` · `traditions.html` · `taste-of-home.html` · `life-on-the-rock.html` · `colophon.html` (with the back cover)
- `css/styles.css`, `js/main.js`
- `assets/` photos (resized, straightened, location data removed) and the Mary Brown's logo

## Interactions

- Photo windows: click any photo grid to see the whole photo; the coast photos step through with arrows.
- Toutons: click the S or D window, or the words "an S for me" / "a D for my sister, Dallas".
- Phrase cards lift like the paper flaps.
- Map: point at Labrador or Newfoundland; the St. John's pin lists the stories set there; "Doha, Qatar" links to mummering.
- Jellybean Row: click a house to add its colour to the palette; click a colour to remove it.
- Back cover: click the i to return to the cover.

Every page has `<meta name="robots" content="noindex">`, which keeps it out of search results. Delete that line from each page if you want it searchable.
