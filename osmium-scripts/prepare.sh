#!/bin/sh

# OSM Railway Data Processing Pipeline
# This script downloads, filters, and converts OSM data for railway tracking.
#
# The map is built from the Geofabrik extracts listed in
# osmium-scripts/extracts.txt - Europe one per country, Japan as one - into a
# single file, data/pruned.geojson, which importMapData loads. Every extract is
# downloaded, filtered down to railways and deleted - or kept, in the raw cache
# (below) - the next one downloading while the previous is filtered, so
# without a cache the disk never holds more than two raw extracts; the
# filtered files are then merged and pruned. The regions
# (src/lib/shared/regions.ts) are bounding boxes applied when the data is
# read, so nothing here needs to know about them.
#
# Usage: prepare.sh [extract ...]
#   With no arguments, every extract listed. Otherwise only the extracts named
#   - an extract's path, or a prefix of it ending at a "/": "asia/japan" alone
#   builds a Japan-only map, "europe" every europe/ extract. For trying the
#   pipeline, or a local database, without downloading the whole list. Such a
#   map goes to data/pruned-partial.geojson instead, so it can never stand in
#   for the full one: importing it replaces the whole map, every other region
#   included.
#
# Extracts are always the latest Geofabrik has. -latest is resolved to the
# dated file it redirects to before downloading, so a download resumed after
# Geofabrik published the next day's file does not splice two files together.
# The date of the data each extract carried is written beside the output, in
# data/pruned.sources, and exactly which file or diff it was, in
# data/pruned.inputs; remote-deploy.sh keeps both of the map it deployed.
#
# DEPLOYED_INPUTS (environment): the .inputs of the map already deployed.
# When every extract, and the code that prepares and imports it, turns out to
# be exactly as it was then, the run stops after step 1 with no output, since
# the map would come out the same.
#
# The filtered extracts are kept from one run to the next, each with the name
# of the dated file it was filtered from and the filter it went through, and
# an extract is downloaded again only when Geofabrik has a newer file than that
# or the filter has changed. Geofabrik's countries are often days behind, so a
# daily run would otherwise fetch ~35GB to rebuild what it already has; kept,
# they take ~300MB.
#
# Every stage writes to a .part file and renames it only once the tool has
# exited cleanly, so "the file exists" means "the file is finished" and the
# skip-if-present checks below can trust it. Without that, interrupting osmium
# (Ctrl-C, OOM, full disk) leaves a truncated file that the next run silently
# reuses. A failed run's finished extracts are therefore reused by the retry,
# as anyone's are: unless Geofabrik has published a newer file since.
#
# Raw cache. Where RAW_CACHE names directories for it (the server does), the
# raw extracts are kept too, and each run brings them up to date with
# Geofabrik's daily diffs instead of downloading them again: a day's diff of a
# country is megabytes, its extract gigabytes, and Geofabrik asks heavy users
# to use them. An extract the cache has no room for is downloaded and deleted
# as before, and one that cannot be updated (too old, or not from Geofabrik's
# replication) is dropped from it and downloaded whole.
#
# The raw file itself is not rewritten on every run: that was most of a
# deploy (RECALC_PERFORMANCE.md), every block of every extract decompressed
# and compressed again for a few megabytes of change. It stays at the state it
# was downloaded or last rebased at, and the diffs since go into one change
# file beside it (update_changes). The railways are then the filtered file
# kept from the last run with those changes applied (refilter_extract). The
# raw file is still needed, and read, only for nodes the kept railways and the
# changes both lack: those of a way the changes newly tag as railway without
# touching its nodes. That is why a filtered file alone can't be kept up to
# date. The raw file is rewritten with the changes applied (rebase_raw) only
# once they grow past what osmium should hold in memory, or once it is old.

set -e  # Exit on error

# libosmium's worker pool, which compresses and decompresses the PBF blocks,
# defaults to two threads fewer than the CPUs, at least one. On the server's 2
# vCPUs that is a single worker doing all of it, which is what an update
# (every block read and written again) waits on. At least two instead; on a
# bigger machine the default stands.
if [ -z "${OSMIUM_POOL_THREADS:-}" ]; then
    OSMIUM_POOL_THREADS=$(($(nproc 2> /dev/null || echo 4) - 2))
    [ "${OSMIUM_POOL_THREADS}" -ge 2 ] || OSMIUM_POOL_THREADS=2
fi
export OSMIUM_POOL_THREADS

DATA_DIR="data"
# Overridable so the pipeline can be tried on a list of its own.
LISTED_EXTRACTS_FILE="osmium-scripts/extracts.txt"
EXTRACTS_FILE="${EXTRACTS_FILE:-${LISTED_EXTRACTS_FILE}}"
GEOFABRIK="https://download.geofabrik.de"

# The raw cache's directories, space-separated, in the order they fill:
# RAW_CACHE="data/raw /mnt/volume/osm-raw". Each may carry a cap in GB after a
# colon (data/raw:11); on the data disk none is needed, since the cache never
# fills it below DATA_DISK_RESERVE_GB. Each must already exist - one that is
# missing is skipped - and lie outside data/extracts, which --fresh empties.
# On a volume, name a directory inside its mount point, never the mount point
# itself: unmounted, the mount point is still there, an empty directory on the
# disk below, and the cache would fill that disk instead. Taken from the
# environment, else from .env. Unset, nothing is cached.
if [ -z "${RAW_CACHE+set}" ] && [ -f .env ]; then
    RAW_CACHE="$(sed -n 's/^RAW_CACHE=//p' .env | tail -n 1 | tr -d "\r\"'")"
fi
RAW_CACHE="${RAW_CACHE:-}"

WORK_DIR="${DATA_DIR}/extracts"
FILTERED_FILE="${DATA_DIR}/rail.tmp.osm.pbf"
# Written by runs before steps 2 and 3 became pipes; only swept now, should a
# failed run have left one.
MERGED_FILE="${WORK_DIR}/merged.osh.pbf"
GEOJSON_FILE="${DATA_DIR}/rail.tmp.geojson"
if [ $# -eq 0 ]; then
    OUTPUT_NAME="pruned"
else
    OUTPUT_NAME="pruned-partial"
fi
OUTPUT_FILE="${DATA_DIR}/${OUTPUT_NAME}.geojson"
# Where step 3 prunes to, moved over OUTPUT_FILE once it succeeded. It ends in
# .geojson because pruneData.ts refuses any other name; pruneData.ts writes it
# as its own .part first.
PRUNING_FILE="${DATA_DIR}/${OUTPUT_NAME}.new.geojson"
SOURCES_FILE="${DATA_DIR}/${OUTPUT_NAME}.sources"
INPUTS_FILE="${DATA_DIR}/${OUTPUT_NAME}.inputs"
# Which extracts ${FILTERED_FILE} was merged from (see step 2).
MERGED_LIST_FILE="${FILTERED_FILE}.extracts"

if [ ! -f "${EXTRACTS_FILE}" ]; then
    echo "ERROR: ${EXTRACTS_FILE} not found (run from the repository root)"
    exit 1
fi

# The extract paths listed in extracts.txt, comments and blanks dropped, and
# each once: a line listed twice would otherwise be filtered twice, the second
# time from a download the first had already deleted. The \r is stripped
# because a Windows checkout may carry CRLF line endings.
all_extracts() {
    awk '{ sub(/\r$/, "") } /^[ \t]*#/ || NF < 1 { next } !seen[$1]++ { print $1 }' "${EXTRACTS_FILE}"
}

# The listed extracts one argument selects: the path itself, or every path
# under it.
matching_extracts() {
    all_extracts | awk -v sel="${1%/}" '$0 == sel || index($0, sel "/") == 1'
}

# A header option of an OSM file, empty when it has none.
header_option() {
    osmium fileinfo -g "header.option.$2" "$1" 2> /dev/null || true
}

# The date (YYYY-MM-DD) of the OSM data in a .osm.pbf, from its header. osmium
# carries the header through tags-filter, so this reads a filtered file too.
extract_date() {
    DATE="$(header_option "$1" osmosis_replication_timestamp)"
    if [ -z "${DATE}" ]; then
        DATE="$(header_option "$1" timestamp)"
    fi
    echo "${DATE:-unknown}" | cut -c1-10
}

# What a run needs free on the data disk besides the raw cache: the largest
# extract (France) is ~5GB, the merged extracts and the pruned output (~0.2 and
# ~0.6GB, now that merge and export are piped), and the import grows the
# database. remote-deploy.sh refuses to start with
# less, and the raw cache never fills the data disk below it.
DATA_DISK_RESERVE_GB=10

# The code that turns the extracts into the map, as the first line of .inputs
# records it (see the end of step 1): this script, the export's tag list and
# src/scripts as committed, or "unknown" without git.
code_inputs() {
    C_TREES="$(git rev-parse HEAD:osmium-scripts/prepare.sh HEAD:osmium-scripts/export-config.json \
        HEAD:src/scripts 2> /dev/null)" || C_TREES="unknown"
    # Unquoted, so the hashes join on one line.
    # shellcheck disable=SC2086
    echo "code:" ${C_TREES}
}

# Query modes, so remote-deploy.sh reads extracts.txt through this one parser
# instead of carrying a copy of it, and the reserve and the code line from
# here.
if [ "$1" = "--list-extracts" ]; then
    all_extracts
    exit 0
fi
if [ "$1" = "--data-disk-reserve-gb" ]; then
    echo "${DATA_DISK_RESERVE_GB}"
    exit 0
fi
if [ "$1" = "--code-inputs" ]; then
    code_inputs
    exit 0
fi
# --latest-dates and --make-room: see step 1, where they are answered.
LATEST_DATES=""
MAKE_ROOM=""
case "$1" in
    --latest-dates) LATEST_DATES=1 && shift ;;
    --make-room) MAKE_ROOM=1 && shift ;;
esac

if [ $# -eq 0 ]; then
    EXTRACTS="$(all_extracts)"
else
    # Every selected path on a line of its own, newline-bounded, so the case
    # below matches whole paths only.
    SELECTED="
"
    for SEL in "$@"; do
        MATCHED="$(matching_extracts "${SEL}")"
        if [ -z "${MATCHED}" ]; then
            echo "ERROR: '${SEL}' matches no extract listed in ${EXTRACTS_FILE}"
            exit 1
        fi
        SELECTED="${SELECTED}${MATCHED}
"
    done
    # In list order, once each, however the arguments overlap.
    EXTRACTS="$(all_extracts | while read -r EXTRACT; do
        case "${SELECTED}" in *"
${EXTRACT}
"*) echo "${EXTRACT}" ;; esac
    done)"
fi
if [ -z "${EXTRACTS}" ]; then
    echo "ERROR: ${EXTRACTS_FILE} lists no extracts"
    exit 1
fi
COUNT="$(echo "${EXTRACTS}" | wc -l | tr -d ' ')"

# "1 extract", "2 extracts".
count_extracts() {
    if [ "$1" -eq 1 ]; then echo "1 ${2:+$2 }extract"; else echo "$1 ${2:+$2 }extracts"; fi
}

if [ -z "${LATEST_DATES}${MAKE_ROOM}" ]; then
    echo "=== Preparing the map from $(count_extracts "${COUNT}") ==="
    echo ""
fi

# Output is plain ASCII, so it reads right in any console. (deploy.sh also
# switches a Windows console to UTF-8, for the import's station names.)
#
# Every line about one extract starts with its name, padded to the longest, so
# the lines of one extract downloading and another being filtered beside it
# read as two columns rather than a jumble. Indented under the step's own
# lines. Only what is worth reading is said: an extract with nothing new is
# counted, not listed (QUIET_N).
NAME_W="$(echo "${EXTRACTS}" | awk 'length > w { w = length } END { print w }')"
say() {
    printf "    %-${NAME_W}s  %s\n" "$1" "$2"
}

# The date in a Geofabrik file name (france-261031.osm.pbf: 2026-10-31), or
# the name itself where it has none.
file_date() {
    case "$1" in
        *-[0-9][0-9][0-9][0-9][0-9][0-9].osm.pbf)
            echo "$1" | sed 's/.*-\([0-9][0-9]\)\([0-9][0-9]\)\([0-9][0-9]\)\.osm\.pbf$/20\1-\2-\3/'
            ;;
        *) echo "$1" ;;
    esac
}

# How long since $1 (seconds since the epoch, from date +%s): "4m 12s", "38s".
# For the timings that go with each update, download, filter and step, which
# say where a run's time goes (RECALC_PERFORMANCE.md).
took() {
    T_SECS=$(($(date +%s) - $1))
    if [ "${T_SECS}" -ge 60 ]; then
        echo "$((T_SECS / 60))m $((T_SECS % 60))s"
    else
        echo "${T_SECS}s"
    fi
}

# The last line of each extract a phase works on: "done 3/42", counted in the
# order they finish, so the count only goes up however the work overlaps.
DONE_N=0
DONE_OF=0
finish() {
    DONE_N=$((DONE_N + 1))
    say "$1" "done ${DONE_N}/${DONE_OF}: $2"
}

mkdir -p "${WORK_DIR}"

# Split a RAW_CACHE entry into C_DIR and C_CAP_MB (empty: no cap). The cap is
# what follows the last colon when that is a number, so a Windows path
# (D:/osm/raw) needs no special case; its leading zeros are dropped, or the
# shell would read it as octal. Trailing slashes are dropped too: the sweeps
# take a cached file's extract from its path relative to C_DIR, and with
# "data/raw/" every file would look unlisted and be deleted.
cache_entry() {
    C_DIR="$1"
    C_CAP_MB=""
    case "${1##*:}" in
        '' | *[!0-9]*) ;;
        *)
            if [ "${1%:*}" != "$1" ]; then
                C_DIR="${1%:*}"
                C_CAP_MB=$(($(echo "${1##*:}" | sed 's/^0*//; s/^$/0/') * 1024))
            fi
            ;;
    esac
    while [ "${C_DIR}" != "${C_DIR%/}" ] && [ -n "${C_DIR%/}" ]; do
        C_DIR="${C_DIR%/}"
    done
}

# The disk holding a directory (its mount point).
disk_of() {
    df -Pk "$1" | awk 'NR == 2 { print $6 }'
}

# The RAW_CACHE entries whose directory exists.
CACHE_ENTRIES=""
for ENTRY in ${RAW_CACHE}; do
    cache_entry "${ENTRY}"
    if [ -d "${C_DIR}" ]; then
        CACHE_ENTRIES="${CACHE_ENTRIES} ${ENTRY}"
    else
        # On stderr, so it stays out of what --latest-dates answers.
        echo "WARNING: raw cache directory ${C_DIR} does not exist - not caching there (is its volume mounted?)" >&2
    fi
done
if [ -n "${CACHE_ENTRIES}" ] && ! command -v pyosmium-get-changes > /dev/null; then
    echo "ERROR: RAW_CACHE is set but pyosmium-get-changes is not installed (sudo apt install pyosmium)"
    exit 1
fi

# The cache directories, one per line.
cache_dirs() {
    for C_ENTRY in ${CACHE_ENTRIES}; do
        cache_entry "${C_ENTRY}"
        echo "${C_DIR}"
    done
}

# 1. Download and filter each extract. Each lives under its Geofabrik path
# (data/extracts/europe/austria.rail.pbf), since a bare name is not unique on
# Geofabrik: there is a europe/georgia and a north-america/us/georgia.
#
# The two stages overlap: while one extract is being filtered, the next one
# downloads in the background, so osmium usually has something waiting and the
# run takes about as long as the downloads alone. That puts two raw extracts on
# the disk at once - the one being filtered and the one coming in - so the next
# download starts early only when the disk has room for the rest of it beside
# what is there; otherwise it waits for the filter, as a run without the
# overlap would. Either way it never starts before the previous download has
# finished, or a slow filter would let the downloads run ahead and pile up.
#
# Extracts already in the raw cache are updated and filtered one by one, and
# the downloads of the rest run in the background meanwhile: an update is
# CPU-bound, a download network-bound. A download that has finished is
# filtered between two updates, and the next one starts then.

# Headroom left beside a download started early, for the filter's own output.
DISK_MARGIN_MB=1024

# The download in hand: its extract, file and URL, its size in MB (empty when
# the server did not say), and curl's pid while it runs. Each function below
# keeps to its own prefix (DL_, W_, F_, U_), since sh has no locals and the
# caller still needs the previous extract's values.
DL_EXTRACT=""
DL_FILE=""
DL_URL=""
DL_TOTAL_MB=""
DL_PID=""

# A background curl ignores SIGINT (POSIX hands an asynchronous command of a
# non-interactive shell SIGINT ignored), so Ctrl+C, or any failure that ends
# the script, would leave it running on. It is stopped here instead, which
# leaves its partial file for the next run to resume.
stop_download() {
    if [ -n "${DL_PID}" ]; then
        kill "${DL_PID}" 2>/dev/null || true
        DL_PID=""
    fi
}
trap stop_download EXIT
trap 'exit 130' INT
trap 'exit 129' HUP
trap 'exit 143' TERM

# Ask Geofabrik for an extract's newest file: P_URL is the dated file -latest
# redirects to, P_TOTAL_MB its size (empty when the server did not say).
# Returns non-zero, having said why, when Geofabrik does not answer. Run in
# this shell, not in $(...), since it sets the P_ globals.
probe_latest() {
    # -latest answers with a redirect to the dated file, which -L follows, so
    # one call gives both the dated URL and its size. Where -latest serves the
    # file directly instead (it sometimes does, mid-publish) P_URL is -latest
    # itself: there is no dated name to pin, so the download starts over
    # rather than resuming, and a kept extract is never taken to match it. The
    # size is parsed from the headers because %header{} needs curl 7.84; the
    # last Content-Length is the file's, the redirect's own coming first.
    P_LATEST_URL="${GEOFABRIK}/$1-latest.osm.pbf"
    P_HEADERS="$(curl -sfIL --retry 3 -w 'url=%{url_effective}\n' "${P_LATEST_URL}")" || {
        echo "ERROR: ${P_LATEST_URL} is not available - is '$1' spelled as on Geofabrik?"
        return 1
    }
    P_URL="$(echo "${P_HEADERS}" | tr -d '\r' | awk '/^url=/ { print substr($0, 5) }')"
    P_TOTAL_MB="$(echo "${P_HEADERS}" | tr -d '\r' |
        awk 'tolower($1) == "content-length:" { mb = int($2 / 1048576) } END { print mb }')"
}

# Free space in MB on the disk holding a directory.
free_mb() {
    df -Pk "$1" | awk 'NR == 2 { print int($4 / 1024) }'
}

# The first cache directory with room for a new raw extract of $1 MB: within
# its cap, and still leaving room beside it to rewrite its largest file, since
# an update writes the new copy before removing the old. On the data disk it
# also leaves DATA_DISK_RESERVE_GB free, so no cap is needed there; the rewrite
# borrows from that, happening before the merge needs it. Prints nothing when
# none has room. find and du take -H so that a cache directory which is a
# symlink is measured by what it points to.
pick_cache_dir() {
    for C_ENTRY in ${CACHE_ENTRIES}; do
        cache_entry "${C_ENTRY}"
        C_RESERVE_MB="$(find -H "${C_DIR}" -type f -name '*.osm.pbf' -exec wc -c {} + |
            awk '$2 != "total" && $1 > m { m = $1 } END { print int(m / 1048576) }')"
        [ "${C_RESERVE_MB}" -ge "$1" ] || C_RESERVE_MB="$1"
        C_RESERVE_MB=$((C_RESERVE_MB + DISK_MARGIN_MB))
        if [ "$(disk_of "${C_DIR}")" = "$(disk_of "${DATA_DIR}")" ] &&
            [ "${C_RESERVE_MB}" -lt $((DATA_DISK_RESERVE_GB * 1024)) ]; then
            C_RESERVE_MB=$((DATA_DISK_RESERVE_GB * 1024))
        fi
        [ $(($(free_mb "${C_DIR}") - $1)) -ge "${C_RESERVE_MB}" ] || continue
        if [ -n "${C_CAP_MB}" ]; then
            [ $(($(du -skH "${C_DIR}" | awk '{ print int($1 / 1024) }') + $1)) -le "${C_CAP_MB}" ] || continue
        fi
        echo "${C_DIR}"
        return 0
    done
}

# Find where an extract downloads from, how big it is, and where it goes:
# DL_FILE, and DL_KEEP_AS, where it is kept in the raw cache once filtered
# (empty: deleted instead). Returns non-zero, having said why, when Geofabrik
# does not answer. Run in this shell, not in $(...), since it sets the DL_
# globals.
resolve_download() {
    DL_EXTRACT="$1"
    DL_SUBDIR="$(dirname "${DL_EXTRACT}")"
    DL_NAME="$(basename "${DL_EXTRACT}")"

    probe_latest "${DL_EXTRACT}" || return 1
    DL_URL="${P_URL}"
    DL_TOTAL_MB="${P_TOTAL_MB}"
    DL_LATEST_URL="${P_LATEST_URL}"
    DL_BASENAME="$(basename "${DL_URL}")"
    # Beside a partial download of this same dated file, wherever an earlier
    # run left it, so it resumes. Else into the raw cache where it has room,
    # else the work directory, to be deleted once filtered.
    DL_ROOT=""
    if [ "${DL_URL}" != "${DL_LATEST_URL}" ]; then
        for DL_CANDIDATE in "${WORK_DIR}" $(cache_dirs); do
            if [ -f "${DL_CANDIDATE}/${DL_SUBDIR}/${DL_BASENAME}" ]; then
                DL_ROOT="${DL_CANDIDATE}"
                break
            fi
        done
    fi
    if [ -z "${DL_ROOT}" ] && [ -n "${DL_TOTAL_MB}" ]; then
        DL_ROOT="$(pick_cache_dir "${DL_TOTAL_MB}")"
    fi
    DL_ROOT="${DL_ROOT:-${WORK_DIR}}"
    DL_FILE="${DL_ROOT}/${DL_SUBDIR}/${DL_BASENAME}"
    DL_KEEP_AS=""
    if [ "${DL_ROOT}" != "${WORK_DIR}" ]; then
        DL_KEEP_AS="${DL_ROOT}/${DL_EXTRACT}.osm.pbf"
    fi
    mkdir -p "${DL_ROOT}/${DL_SUBDIR}"
    # A partial download of an older dated file can never be completed now.
    for DL_CANDIDATE in "${WORK_DIR}" $(cache_dirs); do
        for DL_STALE in "${DL_CANDIDATE}/${DL_SUBDIR}/${DL_NAME}"-[0-9]*.osm.pbf \
            "${DL_CANDIDATE}/${DL_SUBDIR}/${DL_NAME}-latest.osm.pbf"; do
            if [ "${DL_STALE}" != "${DL_FILE}" ] || [ "${DL_URL}" = "${DL_LATEST_URL}" ]; then
                rm -f "${DL_STALE}"
            fi
        done
    done
}

# Whether the disk has room for the rest of the resolved download, plus the
# margin and $1 MB more (none if not given), beside what is on it now. An
# unknown size is taken as no room.
room_for_download() {
    DL_FREE_MB="$(free_mb "${DL_ROOT}")"
    DL_NEED_MB="?"
    [ -n "${DL_TOTAL_MB}" ] || return 1
    DL_HAVE_MB=0
    if [ -f "${DL_FILE}" ]; then
        DL_HAVE_MB=$(($(wc -c < "${DL_FILE}") / 1048576))
    fi
    DL_NEED_MB=$((DL_TOTAL_MB - DL_HAVE_MB + DISK_MARGIN_MB + ${1:-0}))
    [ "${DL_NEED_MB}" -le "${DL_FREE_MB}" ]
}

# Start the resolved download in the background.
start_download() {
    say "${DL_EXTRACT}" "downloading the $(file_date "$(basename "${DL_FILE}")") extract${DL_TOTAL_MB:+, ${DL_TOTAL_MB} MB}"
    # --fail keeps an HTTP error page from being written out as a .osm.pbf
    # (osmium would then fail on an "invalid BlobHeader size" that says
    # nothing about the download) and out of the file a resume appends to.
    # Silent but for errors (-sS): the progress meter would be drawn over
    # osmium's while the two run side by side. wait_download draws one
    # instead, for the time the filter is actually kept waiting.
    curl --fail -sS -C - -o "${DL_FILE}" "${DL_URL}" &
    DL_PID=$!
    DL_START="$(date +%s)"
}

# Wait for the download in flight to finish. While it runs, the size of the
# file so far is redrawn on one line, so a stalled download shows as a number
# that stops moving: \r-separated, so the deploy's pty redraws it in place.
# kill -0 stops answering once curl has exited, the shell reaping it while it
# waits on the sleep.
wait_download() {
    W_WAITED=""
    W_START="$(date +%s)"
    while kill -0 "${DL_PID}" 2>/dev/null; do
        if [ -f "${DL_FILE}" ]; then
            printf "\r    %-${NAME_W}s  %d%s MB downloaded " "${DL_EXTRACT}" \
                "$(($(wc -c < "${DL_FILE}") / 1048576))" "${DL_TOTAL_MB:+ of ${DL_TOTAL_MB}}"
            W_WAITED=1
        fi
        sleep 5
    done
    [ -z "${W_WAITED}" ] || echo ""
    wait "${DL_PID}" || {
        DL_PID=""
        echo "ERROR: Failed to download $(basename "${DL_FILE}")"
        exit 1
    }
    DL_PID=""
    # How long the download took, and how much of it the run sat waiting
    # (the rest ran beside an update or a filter).
    if [ $(($(date +%s) - W_START)) -gt 0 ]; then
        say "${DL_EXTRACT}" "downloaded in $(took "${DL_START}"), $(took "${W_START}") of it waited for"
    else
        say "${DL_EXTRACT}" "downloaded in $(took "${DL_START}")"
    fi
}

# What tags-filter keeps (see filter_extract), as its expressions separated by
# spaces. Recorded with every filtered extract, so a change here refilters the
# kept ones instead of mixing two filters in one map.
RAIL_FILTER="w/railway=rail,narrow_gauge,light_rail,monorail nw/railway=station,halt"

# What a filtered extract's .source holds: what it was filtered from - the
# dated file, or for a cached extract its replication state (raw_record) -
# then RAIL_FILTER.
source_record() {
    printf '%s\n%s\n' "$1" "${RAIL_FILTER}"
}

# What a cached raw extract holds, for its filtered file's .source: the last
# diff applied, which names the data exactly whether the file came from a
# download or an update.
raw_record() {
    printf 'replication %s' "$(header_option "$1" osmosis_replication_sequence_number)"
}

# The replication (daily diffs and state.txt) of extract $1. Geofabrik moved
# it from <extract>-updates to <extract>/updates in November 2026, with the
# same sequence numbers; the old URL answers with a redirect.
updates_url() {
    echo "${GEOFABRIK}/$1/updates"
}

# Whether a raw file of extract $1 can be kept up to date from Geofabrik: its
# header says which diff it is at, on that extract's own replication. Checked
# before every update rather than trusted, because a sequence number means
# nothing on another extract's replication. The URL is compared without a
# trailing slash: pyosmium 4.3.2 wrote one after an update and 4.3.0 didn't,
# and a mismatch here deletes the file, so a file updated by either would
# otherwise be dropped by the other. The old <extract>-updates URL is taken
# too: files cached before the move carry it until their next rebase, which
# writes the new one (rebase_raw), and dropping them would download the whole
# cache again.
updatable_raw() {
    U_BASE_URL="$(header_option "$2" osmosis_replication_base_url)"
    case "${U_BASE_URL%/}" in
        "$(updates_url "$1")" | "${GEOFABRIK}/$1-updates") ;;
        *) return 1 ;;
    esac
    [ -n "$(header_option "$2" osmosis_replication_sequence_number)" ]
}

# The cached raw file of extract $1, or nothing.
cached_raw() {
    for C_ENTRY in ${CACHE_ENTRIES}; do
        cache_entry "${C_ENTRY}"
        if [ -f "${C_DIR}/$1.osm.pbf" ]; then
            echo "${C_DIR}/$1.osm.pbf"
            return 0
        fi
    done
}

# Past this many days old, a cached extract is downloaded whole instead. The
# age is the raw file's own, not that of the changes kept beside it, but a
# raw file is rebased once it is REBASE_AFTER_DAYS old, so only a cache left
# without a run for weeks gets here.
MAX_UPDATE_AGE_DAYS=60

# How many whole days old the data of raw file $1 is, by its replication
# timestamp; nothing when it has none GNU date can read. (An empty string
# would read as today: hence "none".)
raw_age_days() {
    A_SECS="$(date -u -d "$(header_option "$1" osmosis_replication_timestamp | sed 's/^$/none/')" +%s 2> /dev/null || true)"
    [ -z "${A_SECS}" ] || echo $((($(date -u +%s) - A_SECS) / 86400))
}

# Why the cached raw file of an extract (extract, file) cannot be brought up
# to date, and is to be downloaded whole instead - too old, or not from
# Geofabrik's replication. Prints nothing when it can be. Nothing else limits
# a raw file's age, so one whose age can't be read counts as too old.
stale_raw_reason() {
    S_AGE="$(raw_age_days "$2")"
    if ! updatable_raw "$1" "$2"; then
        echo "it has no replication state of $(updates_url "$1")"
    elif [ -z "${S_AGE}" ]; then
        echo "its replication timestamp can't be read"
    elif [ "${S_AGE}" -gt "${MAX_UPDATE_AGE_DAYS}" ]; then
        echo "its data is more than ${MAX_UPDATE_AGE_DAYS} days old"
    fi
}

# The changes kept beside a cached raw file: one file of every diff since the
# raw file's own state, merged, newest version of each object only. Its name
# says the range, france.4957-4970.osc.gz: from the raw file's sequence number
# (its base) to the last diff in it (its end), so that name and contents are
# replaced together by one rename. Losing it costs nothing but the diffs'
# download: without one, the raw file's own state is where the next update
# starts.
#
# Every change file beside raw file $1, one per line (no cache path holds a
# space: RAW_CACHE is space-separated).
all_raw_changes() {
    for R_CHG in "${1%.osm.pbf}".[0-9]*-[0-9]*.osc.gz; do
        [ ! -f "${R_CHG}" ] || echo "${R_CHG}"
    done
}

# The change file of raw file $1, or nothing. The sweep in step 1 leaves at
# most one per raw file, and only one whose base is the raw file's.
raw_changes() {
    all_raw_changes "$1" | head -n 1
}

# Delete raw file $1 and its changes.
drop_raw() {
    for D_CHG in $(all_raw_changes "$1"); do
        rm -f "${D_CHG}"
    done
    rm -f "$1"
}

# The bytes raw file $1 and its changes take.
cached_bytes() {
    C_BYTES=0
    for C_PART in "$1" $(all_raw_changes "$1"); do
        C_BYTES=$((C_BYTES + $(wc -c < "${C_PART}")))
    done
    echo "${C_BYTES}"
}
changes_range() {
    R_RANGE="${1%.osc.gz}"
    echo "${R_RANGE##*.}"
}
changes_base() {
    R_RANGE="$(changes_range "$1")"
    echo "${R_RANGE%-*}"
}
changes_end() {
    R_RANGE="$(changes_range "$1")"
    echo "${R_RANGE#*-}"
}

# The raw file a change file belongs to: the same name, less the range.
changes_raw() {
    echo "${1%.*-*.osc.gz}.osm.pbf"
}

# A state.txt's value of key $2, from the text in $1. Geofabrik escapes the
# colons of the timestamp (2026-11-14T21\:20\:41Z).
state_field() {
    echo "$1" | tr -d '\r\\' | sed -n "s/^$2=//p"
}

# Bring the changes kept beside the cached raw file of an extract (extract,
# file) up to date with Geofabrik's diffs, once stale_raw_reason passed:
# fetch those since the change file's end (or the raw file's state, with
# none) and merge them in. Sets U_SEQ and U_TIMESTAMP to the state reached,
# the latest Geofabrik has, and U_CHANGES to the change file (empty: there is
# nothing newer than the raw file). A failed update stops the run with
# everything kept as it was: it is far more likely a passing network or
# server problem than a bad file, and dropping it would cost a full download.
update_changes() {
    U_EXTRACT="$1"
    U_RAW="$2"
    U_URL="$(updates_url "${U_EXTRACT}")"
    U_BASE="$(header_option "${U_RAW}" osmosis_replication_sequence_number)"
    U_CHANGES="$(raw_changes "${U_RAW}")"
    U_FROM="${U_BASE}"
    [ -z "${U_CHANGES}" ] || U_FROM="$(changes_end "${U_CHANGES}")"
    U_START="$(date +%s)"
    U_STATE="$(curl -sf --retry 3 "${U_URL}/state.txt")" || {
        echo "ERROR: ${U_URL}/state.txt is not available"
        echo "  ${U_RAW} is kept as it was. Rerun later, or delete it to download ${U_EXTRACT} whole."
        exit 1
    }
    U_SEQ="$(state_field "${U_STATE}" sequenceNumber)"
    U_TIMESTAMP="$(state_field "${U_STATE}" timestamp)"
    case "${U_SEQ}" in
        '' | *[!0-9]*)
            echo "ERROR: ${U_URL}/state.txt has no sequence number"
            exit 1
            ;;
    esac
    # It goes into the headers, where raw_age_days reads it.
    date -u -d "${U_TIMESTAMP:-none}" +%s > /dev/null 2>&1 || {
        echo "ERROR: ${U_URL}/state.txt has no readable timestamp (${U_TIMESTAMP:-none})"
        exit 1
    }
    if [ "${U_SEQ}" -lt "${U_FROM}" ]; then
        echo "ERROR: ${U_URL} is at ${U_SEQ}, behind ${U_FROM} kept in the cache"
        exit 1
    fi
    U_NO_DIFFS=""
    if [ "${U_SEQ}" -eq "${U_FROM}" ]; then
        # Not said here: an extract with nothing new is only counted, unless
        # it still needs filtering (the caller decides).
        U_NO_DIFFS=1
        return 0
    fi

    say "${U_EXTRACT}" "fetching Geofabrik's diffs $((U_FROM + 1))-${U_SEQ}"
    U_DIR="$(dirname "${U_RAW}")"
    U_NAME="$(basename "${U_RAW%.osm.pbf}")"
    # The temporaries start tmp-, which the sweep in step 1 deletes.
    U_NEW="${U_DIR}/tmp-${U_NAME}.new.osc.gz"
    U_MERGED="${U_DIR}/tmp-${U_NAME}.${U_BASE}-${U_SEQ}.osc.gz"
    U_OUT="${U_DIR}/${U_NAME}.${U_BASE}-${U_SEQ}.osc.gz"
    rm -f "${U_NEW}" "${U_MERGED}"
    # -I is the last diff applied; it starts at the next. With --end-id
    # there is no size limit, and it prints the last diff it got.
    U_GOT="$(pyosmium-get-changes --server "${U_URL}" -I "${U_FROM}" --end-id "${U_SEQ}" -o "${U_NEW}")" &&
        [ "${U_GOT}" = "${U_SEQ}" ] || {
            rm -f "${U_NEW}"
            echo "ERROR: Failed to fetch ${U_URL} diffs $((U_FROM + 1))-${U_SEQ} (got ${U_GOT:-none})"
            echo "  ${U_RAW} is kept as it was. Rerun later, or delete it to download ${U_EXTRACT} whole."
            exit 1
        }
    if [ -n "${U_CHANGES}" ]; then
        # -s keeps the newest version of each object, as the diffs fetched
        # in one go were already.
        osmium merge-changes -s --no-progress -O -o "${U_MERGED}" "${U_CHANGES}" "${U_NEW}" || {
            rm -f "${U_NEW}" "${U_MERGED}"
            echo "ERROR: Failed to merge the diffs of ${U_EXTRACT}"
            exit 1
        }
        rm -f "${U_NEW}"
    else
        mv "${U_NEW}" "${U_MERGED}"
    fi
    mv "${U_MERGED}" "${U_OUT}"
    [ -z "${U_CHANGES}" ] || rm -f "${U_CHANGES}"
    U_CHANGES="${U_OUT}"
    say "${U_EXTRACT}" "diffs to data from $(echo "${U_TIMESTAMP}" | cut -c1-10) fetched in $(took "${U_START}"), $(($(wc -c < "${U_CHANGES}") / 1048576)) MB kept since $(extract_date "${U_RAW}")"
}

# A file holding the state update_changes reached gets its replication header
# (apply-changes keeps none of its input's): the extract's URL, U_SEQ and
# U_TIMESTAMP. extract_date reads the date from it, raw_record the sequence,
# updatable_raw the URL. Run osmium with these, after setting H_URL.
with_state_header() {
    "$@" --output-header="osmosis_replication_base_url=${H_URL}" \
        --output-header="osmosis_replication_sequence_number=${U_SEQ}" \
        --output-header="osmosis_replication_timestamp=${U_TIMESTAMP}"
}

# Rewrite the cached raw file of an extract (extract, file) at the state
# update_changes reached, the changes kept beside it applied, and drop them:
# the next update starts from it. Returns non-zero, having said why, when its
# disk has no room for the new copy beside the old or osmium fails (out of
# memory, say), with the raw file and its changes kept as they were.
rebase_raw() {
    B_EXTRACT="$1"
    B_RAW="$2"
    B_NEED_MB=$(($(wc -c < "${B_RAW}") / 1048576 + DISK_MARGIN_MB))
    B_FREE_MB="$(free_mb "$(dirname "${B_RAW}")")"
    if [ "${B_FREE_MB}" -lt "${B_NEED_MB}" ]; then
        say "${B_EXTRACT}" "no room to rewrite the raw extract (${B_NEED_MB} MB needed beside it, ${B_FREE_MB} MB free)"
        return 1
    fi
    say "${B_EXTRACT}" "rewriting the raw extract with $(($(wc -c < "${U_CHANGES}") / 1048576)) MB of changes applied"
    B_START="$(date +%s)"
    # Swept by step 1 (tmp*-*.osm.pbf) if the run stops.
    B_TMP="$(dirname "${B_RAW}")/tmp-rebase-$(basename "${B_RAW}")"
    H_URL="$(updates_url "${B_EXTRACT}")"
    with_state_header osmium apply-changes --no-progress -O -f pbf -o "${B_TMP}" "${B_RAW}" "${U_CHANGES}" || {
        rm -f "${B_TMP}"
        say "${B_EXTRACT}" "failed to apply the changes to ${B_RAW}"
        return 1
    }
    mv "${B_TMP}" "${B_RAW}"
    rm -f "${U_CHANGES}"
    U_CHANGES=""
    say "${B_EXTRACT}" "raw extract rewritten in $(took "${B_START}")"
}

# When to rebase. Measured on France at 2 CPUs (the server's): a rebase takes
# 208s, the refilter's apply-changes 4s per 30 MB of changes (a week's), so
# by time alone rebasing every ~10 weekly runs would cost least. Memory comes
# first: osmium holds a change file in memory at ~9-13 times its size (30 MB
# took 269 MB), and REBASE_CHANGES_MB keeps that to ~1.5GB, under the ~2GB a
# full tags-filter of France takes anyway. The age limit keeps the raw file
# well inside MAX_UPDATE_AGE_DAYS, with weeks to spare for missed runs.
REBASE_CHANGES_MB=128
REBASE_AFTER_DAYS=35

# Whether the raw file of an extract (extract, file) is due a rebase.
rebase_due() {
    [ -n "${U_CHANGES}" ] || return 1
    [ $(($(wc -c < "${U_CHANGES}") / 1048576)) -lt "${REBASE_CHANGES_MB}" ] || return 0
    D_AGE="$(raw_age_days "$2")"
    [ -n "${D_AGE}" ] && [ "${D_AGE}" -ge "${REBASE_AFTER_DAYS}" ]
}

# The node ids (n123, one per line, sorted) that the ways of OSM file $1 refer
# to but it lacks; $2 names its temporaries. check-refs exits 1 both for those
# and for a file it can't read, so its summary line, written only once it has
# read the whole file, is what says it worked.
missing_nodes() {
    osmium check-refs -i "$1" > "$2.refs" 2> "$2.refs-err" || true
    if ! grep -q '^Nodes in ways missing: ' "$2.refs-err"; then
        cat "$2.refs-err"
        return 1
    fi
    awk '/^n[0-9]/ { print $1 }' "$2.refs" | sort -u
    rm -f "$2.refs" "$2.refs-err"
}

# Whether the filtered file kept for a cached extract (extract, raw file) can
# be brought to the state update_changes reached by refilter_extract: it went
# through RAIL_FILTER, from a state between the raw file's and that one. Any
# change since that state is then in the change file, and anything else is as
# it was in the raw file.
refilterable() {
    [ -n "${U_CHANGES}" ] || return 1
    G_RAIL_FILE="${WORK_DIR}/$1.rail.pbf"
    [ -f "${G_RAIL_FILE}" ] || return 1
    G_RECORD="$(cat "${G_RAIL_FILE}.source" 2> /dev/null || true)"
    [ "$(echo "${G_RECORD}" | sed -n 2p)" = "${RAIL_FILTER}" ] || return 1
    G_SEQ="$(echo "${G_RECORD}" | sed -n 's/^replication \([0-9][0-9]*\)$/\1/p')"
    [ -n "${G_SEQ}" ] &&
        [ "${G_SEQ}" -ge "$(header_option "$2" osmosis_replication_sequence_number)" ] &&
        [ "${G_SEQ}" -le "${U_SEQ}" ]
}

# Bring the filtered file of a cached extract (extract, raw file) to the state
# update_changes reached, without a pass over the raw file where it can: the
# filtered file kept, the changes applied, filtered again. What that lacks is
# the nodes of a way the changes newly tag as railway without touching them;
# those come from the raw file (getid, one pass, decompression only), where
# they are current, not being in the changes, and it is done again with them.
# The result is the very file tags-filter makes of the raw file updated
# (checked object for object, OPL, against Czechia with one and two weeks of
# diffs). A node that is in neither is missing there too: a way crossing the
# extract's edge. One the kept file lacked already is not looked for: not
# being in the changes, it was not in the raw file then and is not now, so
# such a way costs no raw read on every run.
refilter_extract() {
    R_EXTRACT="$1"
    R_RAW="$2"
    R_RAIL_FILE="${WORK_DIR}/${R_EXTRACT}.rail.pbf"
    R_TMP="${WORK_DIR}/${R_EXTRACT}.refilter"
    rm -rf "${R_TMP}"
    mkdir -p "${R_TMP}"
    say "${R_EXTRACT}" "applying the changes to the kept railways"
    R_START="$(date +%s)"
    R_BASE="${R_RAIL_FILE}"
    R_PASS=1
    H_URL="$(updates_url "${R_EXTRACT}")"
    while :; do
        # RAIL_FILTER unquoted: one argument per expression.
        # shellcheck disable=SC2086
        osmium apply-changes --no-progress -O -f pbf -o "${R_TMP}/applied.pbf" "${R_BASE}" "${U_CHANGES}" &&
            with_state_header osmium tags-filter --no-progress -O -f pbf -o "${R_TMP}/rail.pbf" \
                "${R_TMP}/applied.pbf" ${RAIL_FILTER} || {
            echo "ERROR: Failed to apply the changes to the railways of ${R_EXTRACT}"
            exit 1
        }
        [ "${R_PASS}" -eq 1 ] || break
        missing_nodes "${R_TMP}/rail.pbf" "${R_TMP}/rail" > "${R_TMP}/all-missing.txt" &&
            { [ ! -s "${R_TMP}/all-missing.txt" ] ||
                missing_nodes "${R_RAIL_FILE}" "${R_TMP}/kept" > "${R_TMP}/kept-missing.txt"; } || {
            echo "ERROR: Failed to check the railways of ${R_EXTRACT}"
            exit 1
        }
        [ -s "${R_TMP}/all-missing.txt" ] || break
        comm -23 "${R_TMP}/all-missing.txt" "${R_TMP}/kept-missing.txt" > "${R_TMP}/missing.txt"
        [ -s "${R_TMP}/missing.txt" ] || break
        say "${R_EXTRACT}" "reading the raw extract for $(wc -l < "${R_TMP}/missing.txt" | tr -d ' ') nodes of newly tagged ways"
        # Exit 1 is also "not all found", which is fine (see above); only an
        # error says anything.
        osmium getid --no-progress -O -f pbf -o "${R_TMP}/nodes.pbf" -i "${R_TMP}/missing.txt" \
            "${R_RAW}" 2> "${R_TMP}/getid-err" || [ ! -s "${R_TMP}/getid-err" ] || {
            cat "${R_TMP}/getid-err"
            echo "ERROR: Failed to read nodes from ${R_RAW}"
            exit 1
        }
        osmium merge --no-progress -O -f pbf -o "${R_TMP}/base.pbf" "${R_RAIL_FILE}" "${R_TMP}/nodes.pbf" || {
            echo "ERROR: Failed to add the nodes to the railways of ${R_EXTRACT}"
            exit 1
        }
        R_BASE="${R_TMP}/base.pbf"
        R_PASS=2
    done
    # As in filter_extract: the .source goes before the rename and comes back
    # after it, so it always describes the file beside it.
    rm -f "${R_RAIL_FILE}.source"
    mv "${R_TMP}/rail.pbf" "${R_RAIL_FILE}"
    source_record "replication ${U_SEQ}" > "${R_RAIL_FILE}.source"
    rm -rf "${R_TMP}"
    FILTERED_NOW=1
    finish "${R_EXTRACT}" "data from $(extract_date "${R_RAIL_FILE}"), changes applied in $(took "${R_START}")"
}

# Filter a raw extract down to railways (extract, raw file, and where to keep
# the raw file in the cache - empty to delete it, or the file itself where it
# is cached already).
filter_extract() {
    F_EXTRACT="$1"
    F_DOWNLOAD="$2"
    F_KEEP_AS="$3"
    F_RAIL_FILE="${WORK_DIR}/${F_EXTRACT}.rail.pbf"
    mkdir -p "$(dirname "${F_RAIL_FILE}")"

    say "${F_EXTRACT}" "filtering rail features"
    F_START="$(date +%s)"
    # Stations are matched on nodes AND ways (nw/): plenty of them - most of
    # France, from the SNCF/cadastre import - carry railway=station on the
    # station building instead of a node. osmium export turns those closed ways
    # into (Multi)Polygons, which pruneData.ts reduces back to a Point.
    # -f pbf is explicit because the .part suffix hides the format.
    # RAIL_FILTER is unquoted on purpose: one argument per expression.
    # shellcheck disable=SC2086
    osmium tags-filter \
        --overwrite \
        -f pbf \
        -o "${F_RAIL_FILE}.part" \
        "${F_DOWNLOAD}" \
        ${RAIL_FILTER} || {
            echo "ERROR: Failed to filter ${F_EXTRACT}"
            rm -f "${F_RAIL_FILE}.part"
            exit 1
        }
    # Its .source is removed before the rename and written only after the
    # download is gone (or in the cache), so a .source always describes the
    # filtered file beside it, and an extract taken as current never has a
    # download left behind (only resolve_download sweeps those, and a reused
    # extract skips it). One missing - an interruption in between, or an
    # undated -latest download - only means the extract is fetched again.
    rm -f "${F_RAIL_FILE}.source"
    mv "${F_RAIL_FILE}.part" "${F_RAIL_FILE}"
    if [ -n "${F_KEEP_AS}" ] && updatable_raw "${F_EXTRACT}" "${F_DOWNLOAD}"; then
        if [ "${F_DOWNLOAD}" != "${F_KEEP_AS}" ]; then
            mv -f "${F_DOWNLOAD}" "${F_KEEP_AS}"
        fi
        source_record "$(raw_record "${F_KEEP_AS}")" > "${F_RAIL_FILE}.source"
    else
        if [ -n "${F_KEEP_AS}" ]; then
            say "${F_EXTRACT}" "not cached: it has no replication state of $(updates_url "${F_EXTRACT}")"
        fi
        rm -f "${F_DOWNLOAD}"
        case "${F_DOWNLOAD}" in
            *-latest.osm.pbf) ;;
            *) source_record "$(basename "${F_DOWNLOAD}")" > "${F_RAIL_FILE}.source" ;;
        esac
    fi
    FILTERED_NOW=1
    finish "${F_EXTRACT}" "data from $(extract_date "${F_RAIL_FILE}"), filtered in $(took "${F_START}")"
}

# --make-room: bring the data disk back to DATA_DISK_RESERVE_GB free by moving
# raw extracts cached on it to a cache directory on another disk, or, where
# none has room, deleting them (downloaded whole when next needed).
# remote-deploy.sh asks for it just before its pre-check. The cache fills the
# data disk down to the reserve and no further, but every cached extract grows
# a little with each update, in place, as does everything else on that disk,
# so left alone the disk sinks a few MB below the reserve and stays there, and
# every deploy is refused. The smallest file that covers the shortfall goes
# (the least to copy, over a volume that may be slow), else the largest and
# again. Copied as a .part and renamed, then the original removed, so an
# interrupted move never leaves a short file under an extract's name; the
# copy in the first directory listed is the one used meanwhile (step 1 sweeps
# the other). Partial downloads (-YYMMDD, -latest) are left where they are.
make_room() {
    for C_DIR in $(cache_dirs); do
        find -H "${C_DIR}" -type f -name '*.osm.pbf.part' -exec rm -f {} +
    done
    M_DATA_DISK="$(disk_of "${DATA_DIR}")"
    while :; do
        M_SHORT_MB=$((DATA_DISK_RESERVE_GB * 1024 - $(free_mb "${DATA_DIR}")))
        [ "${M_SHORT_MB}" -gt 0 ] || return 0
        # "bytes directory extract" for each extract cached on the data disk,
        # smallest first.
        M_FILES="$(for C_DIR in $(cache_dirs); do
            [ "$(disk_of "${C_DIR}")" = "${M_DATA_DISK}" ] || continue
            find -H "${C_DIR}" -type f -name '*.osm.pbf' ! -name 'tmp*' | while read -r M_FILE; do
                case "${M_FILE}" in
                    *-[0-9][0-9][0-9][0-9][0-9][0-9].osm.pbf | *-latest.osm.pbf) continue ;;
                esac
                M_REL="${M_FILE#"${C_DIR}/"}"
                echo "$(cached_bytes "${M_FILE}") ${C_DIR} ${M_REL%.osm.pbf}"
            done
        done | sort -n)"
        if [ -z "${M_FILES}" ]; then
            echo "  The data disk is ${M_SHORT_MB} MB short of ${DATA_DISK_RESERVE_GB}GB free, and none of it is the raw cache"
            return 0
        fi
        M_PICK="$(echo "${M_FILES}" | awk -v short=$((M_SHORT_MB * 1048576)) '$1 >= short { print; exit }')"
        [ -n "${M_PICK}" ] || M_PICK="$(echo "${M_FILES}" | tail -n 1)"
        M_BYTES="${M_PICK%% *}"
        M_REST="${M_PICK#* }"
        M_DIR="${M_REST%% *}"
        M_EXTRACT="${M_REST#* }"
        M_FILE="${M_DIR}/${M_EXTRACT}.osm.pbf"
        # The raw file and its changes, which go with it.
        M_MB=$((M_BYTES / 1048576 + 1))
        # pick_cache_dir never names a directory on the data disk here, since
        # it is short of the reserve that pick_cache_dir keeps there.
        M_TARGET="$(pick_cache_dir "${M_MB}")"
        if [ -n "${M_TARGET}" ]; then
            echo "  Moving ${M_FILE} (${M_MB} MB) to ${M_TARGET}: the data disk is ${M_SHORT_MB} MB short of ${DATA_DISK_RESERVE_GB}GB free"
            mkdir -p "$(dirname "${M_TARGET}/${M_EXTRACT}")"
            cp "${M_FILE}" "${M_TARGET}/${M_EXTRACT}.osm.pbf.part"
            mv "${M_TARGET}/${M_EXTRACT}.osm.pbf.part" "${M_TARGET}/${M_EXTRACT}.osm.pbf"
            # Its changes follow; one left behind by a stop here is only
            # fetched again (and swept).
            for M_CHG in $(all_raw_changes "${M_FILE}"); do
                mv -f "${M_CHG}" "$(dirname "${M_TARGET}/${M_EXTRACT}")/"
            done
        else
            echo "  Deleting ${M_FILE} (${M_MB} MB) from the raw cache, which has no room for it elsewhere: the data disk is ${M_SHORT_MB} MB short of ${DATA_DISK_RESERVE_GB}GB free"
        fi
        drop_raw "${M_FILE}"
    done
}
if [ -n "${MAKE_ROOM}" ]; then
    make_room
    exit 0
fi

# --latest-dates: what a run now would build each extract from, one line each
# in list order, "extract: YYYY-MM-DD record", for remote-deploy.sh to weigh
# before a deploy starts. The record is the extract's line of .inputs as the
# run would write it, which is what decides whether there is anything new; the
# date is only for reading. Nothing is downloaded, swept or changed.
#
# A cached extract that can be updated would be brought to its latest diff:
# "replication <sequence>" from state.txt (a few hundred bytes). Any other
# would be downloaded, or reused where the filtered copy kept is from the very
# file -latest points to now: either way recorded by that file's name. Where
# -latest points to no dated name (Germany redirects to a mirror's -latest),
# the run records nothing, so the record is "unknown", which never matches,
# and the date is the latest diff's, cut from the same day's data. (A
# download the cache has room for is recorded by its replication sequence
# instead, which only the file says; its name then never matches the deployed
# record, so it counts as new, and the run's own test decides.)
#
# Geofabrik is asked a few extracts at a time. Any one that fails to answer
# fails the whole query, its reason printed instead.
state_value() {
    curl -sf --retry 3 "$(updates_url "$1")/state.txt" > "${L_DIR}/$1.state" || {
        echo "ERROR: $(updates_url "$1")/state.txt is not available"
        return 1
    }
    state_field "$(cat "${L_DIR}/$1.state")" "$2"
}
inputs_record() {
    source_record "$1" | paste -s -d ' ' -
}
latest_date() {
    mkdir -p "${L_DIR}/$(dirname "$1")"
    L_RAW="$(cached_raw "$1")"
    if [ -n "${L_RAW}" ] && [ -z "$(stale_raw_reason "$1" "${L_RAW}")" ]; then
        L_SEQ="$(state_value "$1" sequenceNumber)" || {
            echo "${L_SEQ}"
            return 1
        }
        L_RECORD="$(inputs_record "replication ${L_SEQ}")"
        L_DATE="$(state_value "$1" timestamp | cut -c1-10)"
    else
        probe_latest "$1" || return 1
        L_NAME="$(basename "${P_URL}")"
        case "${L_NAME}" in
            *-[0-9][0-9][0-9][0-9][0-9][0-9].osm.pbf)
                L_RECORD="$(inputs_record "${L_NAME}")"
                L_DATE="$(file_date "${L_NAME}")"
                ;;
            *)
                L_RECORD="unknown"
                L_DATE="$(state_value "$1" timestamp | cut -c1-10)" || {
                    echo "${L_DATE}"
                    return 1
                }
                ;;
        esac
    fi
    echo "$1: ${L_DATE:-unknown} ${L_RECORD}"
}
if [ -n "${LATEST_DATES}" ]; then
    L_DIR="$(mktemp -d)"
    trap 'rm -rf "${L_DIR}"' EXIT
    L_N=0
    for EXTRACT in ${EXTRACTS}; do
        L_N=$((L_N + 1))
        # stdout alone is the answer; anything a tool says on stderr is kept
        # apart, so it can never be read as an extract's line.
        (latest_date "${EXTRACT}" > "${L_DIR}/${L_N}" 2> "${L_DIR}/${L_N}.err" ||
            : > "${L_DIR}/${L_N}.failed") &
        [ $((L_N % 8)) -ne 0 ] || wait
    done
    wait
    L_FAILED=""
    L_N=0
    for EXTRACT in ${EXTRACTS}; do
        L_N=$((L_N + 1))
        if [ -f "${L_DIR}/${L_N}.failed" ]; then
            cat "${L_DIR}/${L_N}" "${L_DIR}/${L_N}.err"
            L_FAILED=1
        fi
    done
    [ -z "${L_FAILED}" ] || exit 1
    L_N=0
    for EXTRACT in ${EXTRACTS}; do
        L_N=$((L_N + 1))
        cat "${L_DIR}/${L_N}"
        cat "${L_DIR}/${L_N}.err" >&2
    done
    exit 0
fi

# Filtered extracts are kept from run to run; one no longer listed in
# extracts.txt would only take up room. Against the whole list, not this run's
# selection, so a partial run leaves the other extracts alone - and not at all
# when the list is a trial one of its own (EXTRACTS_FILE), which would
# otherwise cost the next real run every extract it leaves out.
RUN_START="$(date +%s)"
echo "[prepare 1/3] Bringing $(count_extracts "${COUNT}") up to date"
if [ "${EXTRACTS_FILE}" = "${LISTED_EXTRACTS_FILE}" ]; then
    ALL_EXTRACTS="$(all_extracts)"
    find "${WORK_DIR}" -type f -name '*.rail.pbf' | while read -r KEPT; do
        KEPT_EXTRACT="${KEPT#"${WORK_DIR}/"}"
        KEPT_EXTRACT="${KEPT_EXTRACT%.rail.pbf}"
        if ! echo "${ALL_EXTRACTS}" | grep -qxF "${KEPT_EXTRACT}"; then
            echo "  Removing ${KEPT}: ${KEPT_EXTRACT} is no longer listed"
            rm -f "${KEPT}" "${KEPT}.source"
        fi
    done
    # The raw cache likewise, its partial downloads (europe/france-261031)
    # included.
    for C_DIR in $(cache_dirs); do
        find -H "${C_DIR}" -type f -name '*.osm.pbf' ! -name 'tmp*' | while read -r KEPT; do
            KEPT_EXTRACT="${KEPT#"${C_DIR}/"}"
            KEPT_EXTRACT="${KEPT_EXTRACT%.osm.pbf}"
            case "${KEPT_EXTRACT##*-}" in
                latest | [0-9]*) KEPT_EXTRACT="${KEPT_EXTRACT%-*}" ;;
            esac
            if ! echo "${ALL_EXTRACTS}" | grep -qxF "${KEPT_EXTRACT}"; then
                echo "  Removing ${KEPT}: ${KEPT_EXTRACT} is no longer listed"
                rm -f "${KEPT}"
            fi
        done
    done
fi

# What a stopped update left: a rebase's temporary copy
# (tmp-rebase-france.osm.pbf), as big as its extract, or the copies of
# pyosmium-up-to-date, which updated the cache before (tmpXXXXXXXX-...), and
# the change files being fetched or merged.
for C_DIR in $(cache_dirs); do
    find -H "${C_DIR}" -type f \( -name 'tmp*-*.osm.pbf' -o -name 'tmp-*.osc.gz' \) -exec rm -f {} +
done
# And a stopped refilter's working directory (refilter_extract).
find "${WORK_DIR}" -type d -name '*.refilter' -prune -exec rm -rf {} +

# A second copy of a cached extract, in a later directory than the one
# cached_raw finds first: left when a directory was missing for a run (an
# unmounted volume) and the extract was downloaded into another meanwhile.
# It is never updated or read again.
EARLIER_DIRS=""
for C_DIR in $(cache_dirs); do
    for EARLIER in ${EARLIER_DIRS}; do
        find -H "${C_DIR}" -type f -name '*.osm.pbf' ! -name 'tmp*' | while read -r KEPT; do
            if [ -f "${EARLIER}/${KEPT#"${C_DIR}/"}" ]; then
                echo "  Removing ${KEPT}: ${EARLIER}/${KEPT#"${C_DIR}/"} is the copy in use"
                rm -f "${KEPT}"
            fi
        done
    done
    EARLIER_DIRS="${EARLIER_DIRS} ${C_DIR}"
done

# Change files that no longer go with a raw file: its raw file is gone (swept
# above, dropped, or moved by --make-room before its changes followed), or
# was replaced since (a download, a rebase stopped before it removed them),
# or a newer one of the same base is there (a stop between writing one and
# removing the one it replaced). After the sweeps above, so a raw file they
# removed takes its changes with it.
for C_DIR in $(cache_dirs); do
    find -H "${C_DIR}" -type f -name '*.osc.gz' ! -name 'tmp-*' | while read -r KEPT; do
        KEPT_RAW="$(changes_raw "${KEPT}")"
        KEPT_BASE="$(changes_base "${KEPT}")"
        if [ ! -f "${KEPT_RAW}" ]; then
            rm -f "${KEPT}"
        elif [ "${KEPT_BASE}" != "$(header_option "${KEPT_RAW}" osmosis_replication_sequence_number)" ]; then
            echo "  Removing ${KEPT}: ${KEPT_RAW} is no longer at ${KEPT_BASE}"
            rm -f "${KEPT}"
        else
            for OTHER in "${KEPT_RAW%.osm.pbf}.${KEPT_BASE}"-*.osc.gz; do
                if [ -f "${OTHER}" ] && [ "$(changes_end "${OTHER}")" -gt "$(changes_end "${KEPT}")" ]; then
                    rm -f "${KEPT}"
                    break
                fi
            done
        fi
    done
done

# What each extract needs. Cached ones go on UPDATES as "extract|file" (no
# path here holds a space or a "|": RAW_CACHE is space-separated), to be
# updated from the diffs. One that cannot be is dropped from the cache here
# and treated as never cached, so the plan printed is the plan run. The ones
# to download go in the positional parameters (the selection arguments having
# been read above): those with no filtered file kept, and those Geofabrik has
# a newer file of than the one kept, or that were kept from another
# RAIL_FILTER. The rest are reused as they are.
FILTERED_NOW=""
UPDATES=""
UPDATE_COUNT=0
REUSED_COUNT=0
set --
for EXTRACT in ${EXTRACTS}; do
    RAIL_FILE="${WORK_DIR}/${EXTRACT}.rail.pbf"
    RAW="$(cached_raw "${EXTRACT}")"
    if [ -n "${RAW}" ]; then
        STALE="$(stale_raw_reason "${EXTRACT}" "${RAW}")"
        if [ -z "${STALE}" ]; then
            UPDATES="${UPDATES} ${EXTRACT}|${RAW}"
            UPDATE_COUNT=$((UPDATE_COUNT + 1))
            continue
        fi
        say "${EXTRACT}" "dropped from the cache: ${STALE}"
        drop_raw "${RAW}"
    fi
    if [ ! -f "${RAIL_FILE}" ]; then
        say "${EXTRACT}" "to download: none kept"
        set -- "$@" "${EXTRACT}"
        continue
    fi
    probe_latest "${EXTRACT}" || exit 1
    LATEST_NAME="$(basename "${P_URL}")"
    KEPT_RECORD="$(cat "${RAIL_FILE}.source" 2>/dev/null || true)"
    KEPT_NAME="$(echo "${KEPT_RECORD}" | head -n 1)"
    if [ -n "${KEPT_RECORD}" ] && [ "${KEPT_RECORD}" = "$(source_record "${LATEST_NAME}")" ]; then
        REUSED_COUNT=$((REUSED_COUNT + 1))
    elif [ -n "${KEPT_NAME}" ] && [ "${KEPT_NAME}" = "${LATEST_NAME}" ]; then
        say "${EXTRACT}" "to download: the kept one went through another filter"
        set -- "$@" "${EXTRACT}"
    else
        say "${EXTRACT}" "to download: Geofabrik has $(file_date "${LATEST_NAME}"), kept $(file_date "${KEPT_NAME:-nothing known}")"
        set -- "$@" "${EXTRACT}"
    fi
done
echo "  ${UPDATE_COUNT} cached (updated from Geofabrik's diffs), $# to download, ${REUSED_COUNT} already current"

# What the updates still to run (REMAINING_UPDATES) need on the disk holding
# directory $1, in MB beyond the margin: the largest of their raw files there,
# since any of them may be rewritten beside itself (a rebase, or a filter with
# nothing kept to refilter). A download started beside them leaves
# this free, so that it never takes the room an update counted on.
update_reserve_mb() {
    R_DISK="$(disk_of "$1")"
    R_MB=0
    for R_ITEM in ${REMAINING_UPDATES}; do
        R_RAW="${R_ITEM#*|}"
        [ "$(disk_of "$(dirname "${R_RAW}")")" = "${R_DISK}" ] || continue
        R_SIZE=$(($(wc -c < "${R_RAW}") / 1048576))
        [ "${R_SIZE}" -le "${R_MB}" ] || R_MB="${R_SIZE}"
    done
    echo "${R_MB}"
}

# One counter over everything filtered, updates and downloads alike, since
# they finish interleaved.
DONE_N=0
DONE_OF=$((UPDATE_COUNT + $#))
# Cached extracts Geofabrik had no new diffs for, whose filtered copy is
# reused as it is: counted, not listed one by one.
QUIET_N=0

# Update the cached extracts and filter those that brought new data. The
# positional parameters are the downloads still to go, the head downloading
# while DL_PID is set. Before each update, a download that has finished is
# filtered (and shifted off), and the next one started where there is room.
if [ "${UPDATE_COUNT}" -gt 0 ]; then
    if [ $# -gt 0 ]; then
        echo "  Updating $(count_extracts "${UPDATE_COUNT}" cached), downloading $(count_extracts $#) alongside"
    else
        echo "  Updating $(count_extracts "${UPDATE_COUNT}" cached)"
    fi
    REMAINING_UPDATES="${UPDATES}"
    NO_ROOM_SAID=""
    for ITEM in ${UPDATES}; do
        # kill -0 stops answering once the shell has reaped curl, which it
        # does while waiting on the update or filter that ran last.
        if [ -n "${DL_PID}" ] && ! kill -0 "${DL_PID}" 2> /dev/null; then
            wait_download
            filter_extract "${DL_EXTRACT}" "${DL_FILE}" "${DL_KEEP_AS}"
            shift
        fi
        # Resolved again before each try, not once: an update takes long
        # enough for Geofabrik to publish a newer file meanwhile.
        if [ $# -gt 0 ] && [ -z "${DL_PID}" ]; then
            resolve_download "$1" || exit 1
            if room_for_download "$(update_reserve_mb "${DL_ROOT}")"; then
                start_download
            elif [ "${NO_ROOM_SAID}" != "${DL_EXTRACT}" ]; then
                say "${DL_EXTRACT}" "waiting for the updates: no room to download alongside (${DL_NEED_MB} MB needed, ${DL_FREE_MB} MB free)"
                NO_ROOM_SAID="${DL_EXTRACT}"
            fi
        fi

        EXTRACT="${ITEM%%|*}"
        RAW="${ITEM#*|}"
        RAIL_FILE="${WORK_DIR}/${EXTRACT}.rail.pbf"
        update_changes "${EXTRACT}" "${RAW}"
        if [ -f "${RAIL_FILE}" ] &&
            [ "$(cat "${RAIL_FILE}.source" 2> /dev/null || true)" = "$(source_record "replication ${U_SEQ}")" ]; then
            if [ -n "${U_NO_DIFFS}" ]; then
                DONE_N=$((DONE_N + 1))
                QUIET_N=$((QUIET_N + 1))
            else
                finish "${EXTRACT}" "filtered copy still current, data from $(extract_date "${RAIL_FILE}")"
            fi
        elif refilterable "${EXTRACT}" "${RAW}"; then
            refilter_extract "${EXTRACT}" "${RAW}"
        else
            # No filtered file to start from (--fresh, a new filter): the raw
            # file at this state, filtered whole. Failing to rewrite it stops
            # the run rather than dropping the file: a download would need
            # the same room, and the shortage is most likely passing (what a
            # failed run left).
            if [ -n "${U_CHANGES}" ] && ! rebase_raw "${EXTRACT}" "${RAW}"; then
                echo "ERROR: could not bring ${RAW} up to date"
                exit 1
            fi
            filter_extract "${EXTRACT}" "${RAW}" "${RAW}"
        fi
        # Not needed for this run, so a failed one (no room, osmium out of
        # memory) only waits for the next, the changes kept.
        if rebase_due "${EXTRACT}" "${RAW}"; then
            rebase_raw "${EXTRACT}" "${RAW}" || true
        fi
        # The head, since UPDATES is taken in order.
        REMAINING_UPDATES="${REMAINING_UPDATES#* "${ITEM}"}"
    done
    if [ "${QUIET_N}" -eq "${UPDATE_COUNT}" ]; then
        echo "  No new diffs for any of them: every filtered copy is reused"
    elif [ "${QUIET_N}" -gt 0 ]; then
        echo "  No new diffs for the other ${QUIET_N}: their filtered copies are reused"
    fi
fi

# The head of the list is always the extract downloading: each pass waits for
# it, starts the next one where there is room, and filters it. One not
# started beside the updates is resolved again, since Geofabrik may have
# published a newer file while they ran.
if [ $# -gt 0 ]; then
    if [ "${UPDATE_COUNT}" -gt 0 ]; then
        echo "  Downloading and filtering the remaining $(count_extracts $#)"
    else
        echo "  Downloading and filtering $(count_extracts $#)"
    fi
    if [ -z "${DL_PID}" ]; then
        resolve_download "$1" || exit 1
        start_download
    fi
fi
while [ $# -gt 0 ]; do
    wait_download
    READY_EXTRACT="${DL_EXTRACT}"
    READY_FILE="${DL_FILE}"
    READY_KEEP_AS="${DL_KEEP_AS}"
    shift
    if [ $# -eq 0 ]; then
        filter_extract "${READY_EXTRACT}" "${READY_FILE}" "${READY_KEEP_AS}"
    elif ! resolve_download "$1"; then
        # The next extract's failure must not cost this one its download.
        filter_extract "${READY_EXTRACT}" "${READY_FILE}" "${READY_KEEP_AS}"
        exit 1
    elif room_for_download; then
        start_download
        filter_extract "${READY_EXTRACT}" "${READY_FILE}" "${READY_KEEP_AS}"
    else
        say "${DL_EXTRACT}" "waiting for the filter: no room to download alongside (${DL_NEED_MB} MB needed, ${DL_FREE_MB} MB free)"
        filter_extract "${READY_EXTRACT}" "${READY_FILE}" "${READY_KEEP_AS}"
        start_download
    fi
done

echo "  took $(took "${RUN_START}")"
echo ""

# What the map is built from, exactly: each extract's .source, the dated file
# or the last diff it was filtered from, plus the filter. A date alone would
# not do, since a diff applied later the same day changes the data. Then the
# code that turns it into the map: this script, export-config.json and
# src/scripts (pruning, the import), as committed - the server's checkout always is, since deploy.sh
# refuses uncommitted changes there. src/lib, which the route recalculation
# uses, is left out: it is mostly the web app, and verifyRouteData rechecks
# the routes without a new map. Anything unknown (an extract with no .source,
# an undated -latest download; no git) never matches.
{
    code_inputs
    for EXTRACT in ${EXTRACTS}; do
        if [ -f "${WORK_DIR}/${EXTRACT}.rail.pbf.source" ]; then
            echo "${EXTRACT}: $(paste -s -d ' ' "${WORK_DIR}/${EXTRACT}.rail.pbf.source")"
        else
            echo "${EXTRACT}: unknown"
        fi
    done
} > "${INPUTS_FILE}.part"
if [ -n "${DEPLOYED_INPUTS:-}" ] && ! grep -q ': unknown$' "${INPUTS_FILE}.part" &&
    [ "$(cat "${INPUTS_FILE}.part")" = "$(cat "${DEPLOYED_INPUTS}" 2> /dev/null)" ]; then
    # What a failed run left would only be reused for this same map, which is
    # not wanted: several GB of the data disk's reserve, freed.
    rm -f "${INPUTS_FILE}.part" "${SOURCES_FILE}.part" "${MERGED_FILE}" "${MERGED_FILE}.part" \
        "${FILTERED_FILE}" "${FILTERED_FILE}.part" "${MERGED_LIST_FILE}" \
        "${GEOJSON_FILE}" "${GEOJSON_FILE}.part" "${PRUNING_FILE}" "${PRUNING_FILE}.part"
    echo "=== Nothing new: every extract, and the code, is as in ${DEPLOYED_INPUTS}; no map prepared ==="
    exit 0
fi

# 2. Merge the extracts. Neighbouring extracts overlap at the border, and
# when they were cut on different days the same way can arrive in two
# versions - a plain merge writes both, which would give railway_parts two
# rows with one id. So they are merged as history (-H keeps every version,
# without warning about it) and time-filter then keeps the version current
# now, i.e. the newest. Run for a single extract too, to keep one path. The
# history goes from one to the other through a pipe, never to disk; pipefail
# in a subshell of its own, because the rest of this script is written without
# it (a `| head` would fail its producer). The server's sh is dash, which has
# pipefail (checked on Ubuntu 26.04's 0.5.12-12ubuntu3); a shell without it
# would fail the step every time, never pass a failure.
#
# A merged file left by a failed run is reused only if it was merged from
# exactly these extracts and none of them was filtered since: an extract
# added to extracts.txt in between would otherwise be downloaded, listed in
# .sources, and still be missing from the data.
if [ -n "${FILTERED_NOW}" ] ||
    [ "$(cat "${MERGED_LIST_FILE}" 2>/dev/null)" != "${EXTRACTS}" ]; then
    rm -f "${FILTERED_FILE}" "${MERGED_LIST_FILE}"
fi
if [ -f "${FILTERED_FILE}" ]; then
    echo "[prepare 2/3] Merging: reusing ${FILTERED_FILE}, merged by an earlier run"
else
    echo "[prepare 2/3] Merging $(count_extracts "${COUNT}") into one file"
    STEP_START="$(date +%s)"
    RAIL_FILES=""
    for EXTRACT in ${EXTRACTS}; do
        RAIL_FILES="${RAIL_FILES} ${WORK_DIR}/${EXTRACT}.rail.pbf"
    done
    # shellcheck disable=SC2086
    (
        set -o pipefail
        osmium merge -H -f osh.pbf -o - ${RAIL_FILES} |
            osmium time-filter -F osh.pbf --overwrite -f pbf -o "${FILTERED_FILE}.part" -
    ) || {
        echo "ERROR: Failed to merge extracts (osmium merge or time-filter, see above)"
        rm -f "${FILTERED_FILE}.part"
        exit 1
    }
    echo "${EXTRACTS}" > "${MERGED_LIST_FILE}"
    mv "${FILTERED_FILE}.part" "${FILTERED_FILE}"
    echo "  took $(took "${STEP_START}")"
fi

# Written now, while the filtered extracts are still here to read, and
# renamed into place only alongside the pruned output it describes.
for EXTRACT in ${EXTRACTS}; do
    echo "${EXTRACT}: $(extract_date "${WORK_DIR}/${EXTRACT}.rail.pbf")"
done > "${SOURCES_FILE}.part"
echo ""

# 3. Convert to GeoJSON and prune it, through a pipe: the GeoJSON is never on
# disk (0.85 GB). export-config.json limits the tags exported to the ones
# pruneData.ts reads, which shrinks it by 40%; a node left with no tag of those
# is not exported at all, and could never have been kept. A failure here
# reruns the export (seconds) along with the pruning.
#
# pruneData.ts fails on input that ends mid-feature, but osmium closes the
# GeoJSON even when it fails reading (a damaged PBF gave a well-formed empty
# collection), and pruneData.ts would rename what it pruned from that into
# place. So it writes to PRUNING_FILE, and only once both succeeded
# (pipefail) does that replace the output.
echo "[prepare 3/3] Converting to GeoJSON and keeping what the map uses (resolving station names)"
STEP_START="$(date +%s)"
(
    set -o pipefail
    osmium export "${FILTERED_FILE}" -c osmium-scripts/export-config.json -f geojson -o - |
        tsx src/scripts/pruneData.ts "${PRUNING_FILE}"
) || {
    echo "ERROR: Failed to convert or prune data (osmium export or pruneData.ts, see above)"
    rm -f "${PRUNING_FILE}" "${PRUNING_FILE}.part"
    exit 1
}
mv "${PRUNING_FILE}" "${OUTPUT_FILE}"
mv "${SOURCES_FILE}.part" "${SOURCES_FILE}"
mv "${INPUTS_FILE}.part" "${INPUTS_FILE}"
echo "  took $(took "${STEP_START}")"
echo ""

# 4. Cleanup: remove this run's intermediate files. Only reached once pruning
# succeeded, so a failed run keeps its merged file for the retry. The filtered
# extracts stay, for the next run to reuse (see step 1). MERGED_FILE and
# GEOJSON_FILE are what runs before the pipes wrote to disk. A run stopped
# mid-prune (the deploy's session ended) leaves PRUNING_FILE's .part, which
# the next run overwrites and this removes.
find "${WORK_DIR}" -depth -type d -empty -exec rmdir {} \;
rm -f "${FILTERED_FILE}" "${MERGED_LIST_FILE}" "${MERGED_FILE}" "${GEOJSON_FILE}" \
    "${PRUNING_FILE}.part"

# The dates the data is from, grouped: the extracts are mostly cut on one day,
# so that day gets a count and only the odd ones out are named.
echo "=== Map prepared in $(took "${RUN_START}"): ${OUTPUT_FILE} ==="
awk '
    {
        i = index($0, ": ")
        name = substr($0, 1, i - 1)
        day = substr($0, i + 2)
        n++
        if (!(day in count)) days[++d] = day
        count[day]++
        names[day] = (day in names) ? names[day] ", " name : name
    }
    END {
        if (d == 1) {
            if (n == 1) printf "  Data of %s from %s\n", name, day
            else printf "  Data of all %d extracts from %s\n", n, day
            exit
        }
        top = days[1]
        for (k = 2; k <= d; k++) if (count[days[k]] > count[top]) top = days[k]
        # Newest first (the dates are YYYY-MM-DD), "unknown" last.
        for (k = 1; k <= d; k++)
            for (j = k + 1; j <= d; j++)
                if ((days[j] == "unknown" ? "" : days[j]) > (days[k] == "unknown" ? "" : days[k])) {
                    t = days[k]; days[k] = days[j]; days[j] = t
                }
        print "  Data of the extracts from:"
        for (k = 1; k <= d; k++)
            if (days[k] == top && count[top] > 1) printf "    %s  %d extracts\n", days[k], count[days[k]]
            else printf "    %s  %s\n", days[k], names[days[k]]
    }
' "${SOURCES_FILE}"
