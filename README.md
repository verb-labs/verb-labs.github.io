# verb-labs.github.io

The Coase website, and the Coase beta downloads (in Releases). The code for Coase itself is at https://github.com/verb-labs/coase.

- `web/`: the site's source (a plain HTML page, with the animations drawn in code with Remotion and built with Vite). Run `npm install && npm run build` in `web/`; it builds into this folder, which GitHub Pages serves.
- `web/art/make.py`: draws the background pictures (needs numpy and Pillow).
- `web/public/`: copied as is on build: `setup.md` (the steps Claude Code follows to set Coase up), `install.sh` (installs the Coase program from the latest release after checking its checksum), and the fonts (Familjen Grotesk and Inter, SIL Open Font License).

Security issues: please report them privately through this repository's Security tab.

Copyright 2026 Verb Labs. All rights reserved.
