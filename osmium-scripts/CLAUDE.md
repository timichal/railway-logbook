# OSM pipeline and map data deploy

`prepare.sh` (`npm run prepareMapData`), `extracts.txt` (add a line to add a country), and `deploy.sh` / `remote-deploy.sh` (`npm run deployMapData`). The scripts' headers and comments explain how each part works; read them before changing it.

## prepare.sh

- Output: `data/pruned.geojson` for every region, plus `pruned.sources` (each extract's date) and `pruned.inputs` (exactly which data and code went in). Naming extracts, or a path prefix (`-- asia/japan`), builds `data/pruned-partial.geojson`. Importing that still replaces the whole map.
- **The export carries only the tags in `export-config.json`.** A tag `pruneData.ts` starts reading goes there too, or it never arrives. Check a change by comparing `pruned.geojson` byte for byte before and after.
- The pipes into `pruneData.ts` run under `set -o pipefail` and the output is moved into place only after both sides succeed: a failing osmium still closes its GeoJSON, which `pruneData` can't tell from a real one.
- Neighbouring extracts carry the same way in two versions, so they are merged with `osmium merge -H` + `time-filter`: a plain merge writes two `railway_parts` rows with one id.
- Europe's list is one extract per country (the continent won't fit the server's disk). What is left out, and why, is in `extracts.txt`. A route crossing a region missing from the list goes invalid on import, so check the routes before dropping one.
- **Raw cache** (`RAW_CACHE`, set on the server): raw extracts are kept and brought up to date with Geofabrik's daily diffs, in a change file beside each. The raw file itself is rewritten only at a rebase (`REBASE_CHANGES_MB`, `REBASE_AFTER_DAYS`), because rewriting it every time was most of a deploy. **On a volume, name a directory inside the mount point, never the mount point itself**: unmounted, that is an empty directory on the root disk and would be filled. `--fresh` keeps the cache. It needs `pyosmium-get-changes` (apt `pyosmium`; `pip install osmium` on Windows).
- Output is plain ASCII, and lists only what is worth reading: an extract with nothing new is counted, not named.

## Deploy (`deploy.sh` → `remote-deploy.sh`)

- It runs the server's checkout of `main`, so it refuses while local commits are unpushed or the pipeline's files have uncommitted changes (`src/lib` only warns).
- **It stops when the session ends**: Windows plink never forwards Ctrl+C, so the hangup is the only signal. Rerunning resumes, forced if the stopped run was. `--follow` shows a running deploy (Ctrl+C there stops it too) or the last log.
- **"Unchanged" is decided on the `.inputs` records, the run's own test made ahead of it, never on dates.** Anything unknown or unpredictable counts as new. A change in `src/lib` doesn't: use `verifyRouteData` or `--force`. `importMapData` deletes the deployed record as it starts, because any import replaces the map it describes.
- `deploy.sh` parses only the check's verdict (its last line, `new` | `unchanged`), so the wording of everything else is free to change. The import's summary of what it marked invalid comes last.
- The server needs `osmium-tool` and `pyosmium` (apt) and swap (osmium needs ~2GB to filter a country).

## The server's disks

Measured 2026-11-01; re-measure with `df -h /` and `docker system df` before sizing anything. 2 vCPU / 4GB RAM, a 38G root disk and a 35G network volume (mounted `nofail`) used only for the raw cache: `RAW_CACHE="data/raw /mnt/<volume>/osm-raw"`. The volume is slow (~77 MB/s write, ~170 read, against ~700 and ~970 on root). It exists so a deploy doesn't download ~35GB from Geofabrik, a free service, each time, and it is cheaper than a bigger VPS. Root has ~21.8GB free between deploys, which leaves ~11GB for the cache after `DATA_DISK_RESERVE_GB` (10). Docker is a snap (`/var/snap`, ~4.8G with the Postgres volume). The 4G `/swapfile` stays on root and never moves to the volume.
