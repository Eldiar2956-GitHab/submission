# Soup project catalog

A static React/Vite site that reads all company and project content from `./site.json`.
Project pages use hash routes: `#/projects/<id>`.

## Build

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run build
```

The static site is written to `dist/` with `index.html` at its root. There is no live copy in this repository.

Check the build the same way it is judged, with a plain static server and no rewrites:

```sh
cd dist
python3 -m http.server 8000
```

Open `http://127.0.0.1:8000/` and `http://127.0.0.1:8000/#/projects/soup-cli`.

## Data

Replace `public/site.json` before building to render another company. The source folder also contains
`src/dirs/site.stress.json` for awkward-data testing. Data is rendered as plain text, links are limited to
`http:`, `https:` and `mailto:`, and images are resolved relative to `site.json`.

## Design notes

I designed for a visitor who is not an ML engineer: the first screen names the company, explains it in
plain language, and puts the project list one scroll away. The home page uses a compact card grid so all
projects, up to 40, are visible without pagination. Cards prioritize status and a one-sentence summary;
the project page adds the full description, audience, install command, highlights, features, links and
metadata. Featured projects are marked explicitly.

The main decisions were to keep the interface quiet and technical without making it a documentation
site, to render every data field at least once on the project page, and to make unknown or unsafe data
degrade to readable text instead of breaking the layout. Motion is subtle and disabled under
`prefers-reduced-motion`. Next I would add optional status/category filters and a light theme switch.

AI tools were used for code review, implementation assistance and test planning. All product and
company content comes from the data file.
