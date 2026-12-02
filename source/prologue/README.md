# GEOLOGO–GRAPHIA prologue

A self-contained, single-file cartographic instrument. Build with `python3 build.py`. The result is `dist/index.html`, which opens directly in a browser with no server or network.

| Path | Contents |
|---|---|
| `src/body.html`, `src/styles.css`, `src/js/` | Interface, styles and logic |
| `src/data/model.json` | Landscapes and relations |
| `src/data/theory.json` | Concepts and their references |
| `src/data/sources.json` | Every citation and context fact, with its verification level |
| `src/data/i18n.json` | English and Greek texts |
| `src/config.json` | Exhibition link and settings |

The context facts and references are listed with their status in `../../research/FACT_CHECK.md`.
