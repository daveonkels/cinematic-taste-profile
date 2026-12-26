# Seen a few movies

Dave Onkels' movie taste at [cinema.onk.io](https://cinema.onk.io). 819 movies, one dot each.

## How it works

- **The reel.** One canvas holds exactly 819 dots. Each scene in `js/stage.js` gives every dot a target, and springs move them there. The counts on screen are always the number of dots you can see.
- **The shelves.** 48 favorites on 12 shelves, drawn with the House Cinema poster system: navy `#101825`, ivory `#FFF0D5`, one flat accent per card, Figtree Black, one prop with a small surprise. Opening a shelf expands its disc to fill the screen. Each shelf has its own link, such as `#go-in-blind`.
- **Would I like it?** Pick traits, get a verdict and the closest favorite.

No build step, no frameworks, no dependencies. Figtree v9 is served locally from [public/fonts](public/fonts) under the [SIL Open Font License](public/fonts/OFL.txt). The variable WOFF2 files cover Latin and extended Latin.

## Files

```
public/
├── index.html       Scene text and page structure
├── css/styles.css
├── js/data.js       Counts, shelves, film tags, traits
├── js/icons.js      Poster artwork as SVG
├── js/stage.js      The 819 dots
├── js/main.js       Scroll, shelves, verdict
└── images/posters/  Film posters from TMDB
```

## Changing things

- **Add a favorite:** add it to a shelf in `js/data.js`, with its poster in `images/posters/`. Update "48" in `index.html`.
- **Add a shelf:** add a record in `js/data.js` and an icon in `js/icons.js`. Icons use the 1000 x 1500 poster grid, with the disc centered at (500, 556), radius 340.
- **Update the counts:** the six decades must add up to `total`. Scene text in `index.html` states some of the numbers in words.

Viewing history comes from Letterboxd. Posters come from TMDB, which does not endorse this site.
