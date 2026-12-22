#!/bin/bash
# Turns a local database fresh from the server (npm run pullAllData) into the one the AI's
# routes are made in: keeps a copy of it as railmap_prod, then drops Europe's old routes with
# the rides on them, and every account but the admin's, and loads ai-routes/data/routes.
set -euo pipefail
cd "$(dirname "$0")/../.."
[[ -d ai-routes/data/routes ]] || { echo "Clone the data first: git clone git@github.com:timichal/railway-logbook-data.git ai-routes/data" >&2; exit 1; }
main="$(sed -n 's/^POSTGRES_DB=//p' .env | head -1 | tr -d "\"'")"
copy=railmap_prod
[[ -n $main && $main != "$copy" ]] || { echo "POSTGRES_DB in .env must name the main database" >&2; exit 1; }
sql() { docker exec -i db sh -c "psql -X -qtA -v ON_ERROR_STOP=1 -U \$POSTGRES_USER -d $1"; }
npx tsx src/scripts/addRouteAdminColumns.ts
# AI notes are only on the AI's routes, never on the old ones
if [[ "$(echo "select count(*) from railway_routes where ai_note is not null" | sql "$main")" != 0 ]]; then
  echo "$main has AI routes already. To bring in routes from git: ai-routes/tools/lab load" >&2; exit 1
fi
if [[ -n "$(echo "select 1 from pg_database where datname='$copy'" | sql postgres)" ]]; then
  echo "Keeping the $copy that is there"
else
  echo "Copying $main to $copy"
  # Under another name until it is whole: an interrupted copy must not pass for one
  echo "drop database if exists ${copy}_partial" | sql postgres
  echo "create database ${copy}_partial" | sql postgres
  docker exec db sh -c "set -o pipefail; pg_dump -U \$POSTGRES_USER $main | psql -X -q -v ON_ERROR_STOP=1 -U \$POSTGRES_USER -d ${copy}_partial > /dev/null"
  echo "alter database ${copy}_partial rename to $copy" | sql postgres
fi
[[ "$(echo "select count(*) from railway_routes" | sql "$copy")" -gt 5000 ]] || { echo "$copy is not a full copy" >&2; exit 1; }
npm run -s applyVectorTiles
npx tsx src/scripts/addNewCountries.ts
sql "$main" <<'SQL'
begin;
delete from users where id <> 1;
delete from railway_routes where start_country is distinct from 'JP';
commit;
SQL
ai-routes/tools/lab load --discard
echo "Ready: npm run dev, then http://localhost:3000/admin"
