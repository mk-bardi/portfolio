# Portfolio

Static site, published by GitHub Pages from `main`. No build step: edit the files, push, and the page updates.

| File | What is in it |
| --- | --- |
| `index.html` | All the text. The home page comes first, then one `<article data-view="...">` per project |
| `site.css` | Colours, type and layout. The colours are the variables at the top: light theme, then dark |
| `site.js` | Header, page changes, opening clip, card previews, photo viewer, phone menu |
| `img/`, `video/` | Photos and film. `img/w/` holds smaller WebP copies of the photos |
| `fonts/` | Archivo and B612, with their licences |
| `cv.pdf` | Every CV button opens this file |

## Common edits

**New CV.** Replace `cv.pdf`, keeping the name.

**A paper is published.** Find `PUBLICATIONS` in `index.html`. The comment there says what to copy and where the paper goes.

**New project.** Find `ADDING A PROJECT` in `index.html` and follow the steps.

**Replace a photo.** Browsers load the copies in `img/w/`. Either remake them at the same widths, or delete `srcset` and `sizes` from that `<img>` so it uses the file in `img/`.

**Link to one section.** Add its name to the address, for example `#publications`, `#sahelsense` or `#sahelsense/propulsion`.

To look at the site before pushing, run `python3 -m http.server` in this folder and open <http://localhost:8000>.
