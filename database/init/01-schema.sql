-- Railway Management Database Schema

-- Enable PostGIS and unaccent extensions first
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    -- Stored lower-cased and trimmed (every write goes through lower(btrim(...)) in
    -- SQL, and the CHECK holds it to that), so the plain UNIQUE is also unique
    -- regardless of case: "Foo@x" and "foo@x" are one account.
    email VARCHAR(255) UNIQUE NOT NULL CHECK (email = lower(btrim(email))),
    name VARCHAR(255), -- Optional display name
    password VARCHAR(255), -- To be used later for authentication
    -- Every token issued before it is refused (src/lib/sessionQueries.ts): set by
    -- a password change and by "Sign out other devices", which is what signs out
    -- the sessions and app logins already out there. NULL: never cut off, every
    -- token stands.
    tokens_valid_after TIMESTAMPTZ,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- id 1 is the admin (every admin check is `user_id = 1`), and it is created by
-- `npm run createAdmin`, not seeded here: a seeded row put one person's email
-- and password hash into every deployment. The sequence starts at 2 so that id 1
-- stays reserved — otherwise whoever registered first on a fresh deployment
-- would become the admin.
SELECT setval('users_id_seq', 1);

-- Railway stations (Point features from GeoJSON)
CREATE TABLE stations (
    id BIGINT PRIMARY KEY, -- OSM @id
    name VARCHAR(255) NOT NULL,
    coordinates GEOMETRY(POINT, 4326) NOT NULL, -- PostGIS point (lon, lat)
    -- TRUE when an admin-defined railway_route runs within
    -- STATION_ROUTE_PROXIMITY_METERS (250m). Derived: refreshed whenever route
    -- geometry moves. Only these stations are served to the user map
    -- (public_stations_tile), the admin map shows all of them.
    near_route BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    -- Added by 02-vector-tiles.sql: coordinates_3857, and name_key and name_words
    -- (the name as the station search compares it, stored)
);

-- Railway parts/segments (original line data from OSM)
CREATE TABLE railway_parts (
    id BIGINT PRIMARY KEY, -- OSM @id
    geometry GEOMETRY(LINESTRING, 4326), -- PostGIS LineString
    usage TEXT, -- OSM usage tag (main, branch, industrial, tourism, etc.)
    highspeed BOOLEAN DEFAULT FALSE, -- OSM highspeed=yes tag
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Railway lines/routes (objective data only)
CREATE TABLE railway_routes (
    track_id SERIAL PRIMARY KEY, -- Auto-generated unique track identifier
    name TEXT, -- Line name, where the region names its lines (Japan). NULL in regions whose routes are identified by their endpoints alone (Europe)
    -- The other lines this stretch belongs to, where two named lines share one
    -- route (the Tokaido and Chuo Main Lines between Nagoya and Kanayama). `name`
    -- stays the line the route is called by; these only make it part of the other
    -- lines too, for the line search and its highlight. Empty unless `name` is set
    other_names TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    CONSTRAINT railway_routes_other_names_need_name CHECK (cardinality(other_names) = 0 OR name IS NOT NULL),
    from_station TEXT NOT NULL, -- Starting station/location
    to_station TEXT NOT NULL, -- Ending station/location
    description TEXT, -- Route description
    -- The AI's note on a route it entered: why it is entered as it is, what is unsure,
    -- the sources. Admin-only, like error_message: never served by a public query or tile
    ai_note TEXT,
    usage_type INTEGER NOT NULL CHECK (usage_type IN (0, 1, 2)), -- Usage type (0=Regular, 1=Heritage, 2=Special; 1 & 2 are non-regular)
    usage_tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], -- Usage tags (Daily, Seasonal, S-Bahn, Regional, Tram-train, Diversion…)
    link TEXT, -- External URL/link for the route
    -- What the link is called where the route shows it (the heritage railway's
    -- name), in place of the default "Website". Only beside a link
    link_name TEXT,
    CONSTRAINT railway_routes_link_name_needs_link CHECK (link_name IS NULL OR link IS NOT NULL),
    line_class VARCHAR(20) NOT NULL DEFAULT 'branch' CHECK (line_class IN ('highspeed', 'main', 'branch')), -- Line classification derived from OSM data
    geometry GEOMETRY(LINESTRING, 4326) NOT NULL, -- PostGIS LineString
    length_km NUMERIC NOT NULL, -- Route length in kilometers (calculated from geometry). NOT NULL: the planner costs a route by it, and a missing one would make the route free
    -- ISO 3166-1 alpha-2 country code of the start/end point. NULL only where
    -- country-coder finds no country (a point out at sea)
    start_country VARCHAR(2) CHECK (start_country ~ '^[A-Z]{2}$'),
    end_country VARCHAR(2) CHECK (end_country ~ '^[A-Z]{2}$'),
    starting_coordinate GEOMETRY(POINT, 4326) NOT NULL, -- Exact start coordinate on route (for verification)
    ending_coordinate GEOMETRY(POINT, 4326) NOT NULL, -- Exact end coordinate on route (for verification)
    is_valid BOOLEAN NOT NULL DEFAULT TRUE, -- Route validity flag (for recalculation errors)
    error_message TEXT, -- Error details if route recalculation fails. Admin-only: never served by a public query or tile
    under_repair BOOLEAN NOT NULL DEFAULT FALSE, -- Admin-set: this route is invalid only because the OSM layout is temporarily broken (bridge works etc.), not because the line really changed
    -- Admin-set, "Inactive" in the app: no train can be ridden here now (the tracks may
    -- be gone, out of use, or waiting for works to end). Kept for the rides logged on it.
    -- A closed route
    -- is left out of progress, drawn only to those who rode it (or who ask for
    -- every closed line), ridden by the planner only on request, and never
    -- recalculated: its geometry is frozen at the last one it had, until it is reopened
    closed BOOLEAN NOT NULL DEFAULT FALSE,
    closed_on DATE, -- The last day of service, where known. Only on a closed route
    CONSTRAINT railway_routes_closed_on_needs_closed CHECK (closed_on IS NULL OR closed),
    -- Under repair waits for OSM to be fixed; closed is frozen as it is
    CONSTRAINT railway_routes_closed_not_under_repair CHECK (NOT (closed AND under_repair)),
    -- "Incomplete track" in the app: part of the line is made up, as its track is
    -- missing in OSM. Left off the map: the admin map alone shows it
    hidden BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT railway_routes_hidden_is_under_repair CHECK (NOT hidden OR under_repair),
    -- Admin-set: this route is invalid because of a mistake in OSM. Its trains run, over
    -- track that OSM lacks (left as construction, say), so users see it as any other
    osm_error BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT railway_routes_osm_error_alone CHECK (NOT (osm_error AND (under_repair OR closed))),
    intended_backtracking BOOLEAN NOT NULL DEFAULT FALSE, -- Flag to indicate backtracking is intentional
    has_backtracking BOOLEAN NOT NULL DEFAULT FALSE, -- Flag set by verification script indicating route uses backtracking path
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Kept by the railway_routes_update_timestamp trigger below, so no write path
    -- has to remember it
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    -- Added by 02-vector-tiles.sql: geometry_3857, ends (the four points the
    -- Journey Planner's network is built from, stored), and is_public (neither
    -- hidden nor an AI entry still waiting for approval)
);

-- The text stays in the row. The geometries have PostGIS's `main` storage, and
-- an overflowing row moves its `extended` values (over ~24 bytes) out of line
-- before any `main` one, so every usage tag list and longer name would sit in
-- TOAST, a lookup per read. As `main`, the geometries, the biggest, go first.
-- Changing it on a table that has rows moves nothing by itself (only new
-- tuples follow it): a VACUUM FULL rewrite brings the old values back inline.
ALTER TABLE railway_routes
    ALTER COLUMN name SET STORAGE MAIN,
    ALTER COLUMN other_names SET STORAGE MAIN,
    ALTER COLUMN from_station SET STORAGE MAIN,
    ALTER COLUMN to_station SET STORAGE MAIN,
    ALTER COLUMN description SET STORAGE MAIN,
    ALTER COLUMN ai_note SET STORAGE MAIN,
    ALTER COLUMN usage_tags SET STORAGE MAIN,
    ALTER COLUMN link SET STORAGE MAIN,
    ALTER COLUMN link_name SET STORAGE MAIN,
    ALTER COLUMN error_message SET STORAGE MAIN;

-- Scenic lines: stretches of track the user map can highlight as scenic.
-- Deliberately not a flag on railway_routes: a scenic stretch is a piece of
-- track, and almost never starts and ends where a route does. Built and
-- recalculated exactly as a route is (two click points, the same pathfinder,
-- the same validity rule), but carries nothing else - it is drawn, never logged.
CREATE TABLE scenic_lines (
    id SERIAL PRIMARY KEY,
    from_station TEXT NOT NULL,
    to_station TEXT NOT NULL,
    geometry GEOMETRY(LINESTRING, 4326) NOT NULL,
    length_km NUMERIC NOT NULL,
    -- As on railway_routes: the user map's country filter shows a line only when
    -- both ends are in a selected country
    start_country VARCHAR(2) CHECK (start_country ~ '^[A-Z]{2}$'),
    end_country VARCHAR(2) CHECK (end_country ~ '^[A-Z]{2}$'),
    starting_coordinate GEOMETRY(POINT, 4326) NOT NULL,
    ending_coordinate GEOMETRY(POINT, 4326) NOT NULL,
    is_valid BOOLEAN NOT NULL DEFAULT TRUE,
    error_message TEXT, -- Admin-only, like railway_routes.error_message
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- As on railway_routes: the text stays in the row, the geometries go out first
ALTER TABLE scenic_lines
    ALTER COLUMN from_station SET STORAGE MAIN,
    ALTER COLUMN to_station SET STORAGE MAIN,
    ALTER COLUMN error_message SET STORAGE MAIN;

-- User trips (groups of journeys, e.g., "Summer Holiday in Austria")
CREATE TABLE user_trips (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (name != ''), -- User-defined trip name (required, non-empty)
    description TEXT, -- Optional trip description
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Target of user_journeys' composite FK, so a journey can only be filed
    -- under a trip of its own user's (id alone is already unique).
    CONSTRAINT user_trips_id_user_id_key UNIQUE (id, user_id)
);

-- User journeys (named, dated collections of routes)
CREATE TABLE user_journeys (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (name != ''), -- User-defined journey name (required, non-empty)
    description TEXT, -- Optional journey description
    date DATE NOT NULL, -- Journey date (required)
    trip_id INTEGER, -- Optional trip grouping (FK below)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Target of user_logged_parts' composite FK (see user_trips).
    CONSTRAINT user_journeys_id_user_id_key UNIQUE (id, user_id),
    -- A journey's trip must belong to the same user. Composite, so the schema
    -- cannot hold a cross-user link whatever a query forgets to check. Deleting
    -- the trip nulls trip_id alone: user_id is NOT NULL and stays.
    CONSTRAINT user_journeys_trip_owner_fkey FOREIGN KEY (trip_id, user_id)
        REFERENCES user_trips (id, user_id) ON DELETE SET NULL (trip_id)
);

-- User logged parts (connects journeys to routes with partial flags)
CREATE TABLE user_logged_parts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    journey_id INTEGER NOT NULL, -- FK below
    track_id INTEGER NOT NULL REFERENCES railway_routes(track_id) ON DELETE CASCADE, -- Deleted when the route is deleted
    partial BOOLEAN NOT NULL DEFAULT FALSE, -- Per-journey partial flag
    -- Which stretch of the route was ridden, as fractions along railway_routes.geometry
    -- (ST_LineLocatePoint space, 0 = the geometry's first point). Set exactly when the
    -- ride is partial (logged_parts_partial_has_stretch): both NULL is the whole route.
    -- Only the Journey Planner knows a stretch, from the station it joins the route at;
    -- every write goes through loggedRide (src/lib/shared/routeCoverage.ts).
    covered_start DOUBLE PRECISION,
    covered_end DOUBLE PRECISION,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT logged_parts_covered_range CHECK (
        (covered_start IS NULL) = (covered_end IS NULL)
        AND (covered_start IS NULL OR (covered_start >= 0 AND covered_end <= 1 AND covered_start < covered_end))
    ),
    CONSTRAINT logged_parts_partial_has_stretch CHECK (partial = (covered_start IS NOT NULL)),
    -- A logged part belongs to the same user as its journey (see user_journeys).
    CONSTRAINT user_logged_parts_journey_owner_fkey FOREIGN KEY (journey_id, user_id)
        REFERENCES user_journeys (id, user_id) ON DELETE CASCADE
);

-- User preferences (for country filtering and other settings)
CREATE TABLE user_preferences (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    -- ISO 3166-1 alpha-2 codes. Mirrors SUPPORTED_COUNTRIES in src/lib/shared/constants.ts
    -- (same order); getUserPreferences() always supplies the list explicitly, so
    -- this default only applies to rows inserted directly via SQL.
    selected_countries TEXT[] NOT NULL DEFAULT ARRAY[
        'AL', 'AT', 'BE', 'BA', 'BG', 'CZ', 'DK', 'EE', 'ES', 'FI', 'FR', 'DE',
        'GR', 'HR', 'HU', 'IE', 'IT', 'XK', 'LV', 'LT', 'LU', 'ME', 'NL', 'MK',
        'NO', 'PL', 'PT', 'RO', 'RS', 'SE', 'SK', 'SI', 'CH', 'GB'
    ]
    -- Every element a two-letter upper-case code, which is what
    -- normalizeCountryCodes lets through. A NULL element is written as '?' so it
    -- fails the pattern instead of vanishing from the joined string.
    CONSTRAINT user_preferences_selected_countries_format
        CHECK (array_to_string(selected_countries, ',', '?') ~ '^([A-Z]{2}(,[A-Z]{2})*)?$'),
    -- Public map sharing. Off by default: a map is private until its owner says
    -- otherwise, and the token alone grants nothing while this is FALSE.
    public_map_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    -- Random URL slug for /shared/<token>. Minted on the first read of the
    -- sharing settings and then kept, so the link a user has copied keeps
    -- working across enable/disable cycles.
    public_map_token TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin notes (admin-only map annotations)
CREATE TABLE admin_notes (
    id SERIAL PRIMARY KEY,
    coordinate GEOMETRY(POINT, 4326) NOT NULL, -- PostGIS point (lon, lat)
    text TEXT NOT NULL, -- Note content
    note_type VARCHAR(20) NOT NULL CHECK (note_type IN ('Usage', 'UsageInternal', 'UsageAI', 'Works', 'Todo')), -- Categorization. Only 'Usage' is public; 'UsageInternal' is an admin-only draft, 'UsageAI' the AI's, read-only in the app.
    source TEXT, -- Optional external link, shown in the note popup
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- OSM's country borders (admin_level=2 relations), clipped to the regions and
-- cut into small pieces (ST_Subdivide) so a point lookup reads a few hundred
-- vertices rather than a whole country. What the countries of a route's ends
-- are looked up in (countriesAt, src/lib/countryBoundaries.ts). Filled and
-- replaced whole by `src/scripts/importCountryBoundaries.ts`, which also
-- creates the table on a database from before it. Neither map data nor route data: in no
-- backup or pull, so each database runs the import itself
CREATE TABLE country_boundaries (
    code VARCHAR(2) NOT NULL CHECK (code ~ '^[A-Z]{2}$'), -- ISO 3166-1 alpha-2
    geometry GEOMETRY(POLYGON, 4326) NOT NULL
);
CREATE INDEX idx_country_boundaries_geometry ON country_boundaries USING GIST (geometry);

-- Data versions: one counter per table, moved by every committed write to it
-- (bump_data_version, below). What the app's in-memory caches of a table are
-- keyed on (routesFingerprint in src/lib/routesFingerprint.ts), read with one
-- primary-key lookup instead of scanning the table. Holds no data of its own, so
-- it is in no backup. A new row starts from the clock, not 1, so a recreated
-- database doesn't reuse a version a browser may still hold in an ETag.
CREATE TABLE data_versions (
    table_name TEXT PRIMARY KEY,
    version BIGINT NOT NULL,
    bumped_in XID8 -- The transaction that last bumped it, so it bumps once per transaction
);

INSERT INTO data_versions (table_name, version)
VALUES ('railway_routes', (extract(epoch FROM clock_timestamp()) * 1000)::bigint);

-- Create indexes for better performance
CREATE INDEX idx_stations_coordinates ON stations USING GIST (coordinates);
CREATE INDEX idx_railway_parts_geometry ON railway_parts USING GIST (geometry);
CREATE INDEX idx_railway_routes_geometry ON railway_routes USING GIST (geometry);
CREATE INDEX idx_railway_routes_starting_coordinate ON railway_routes USING GIST (starting_coordinate);
CREATE INDEX idx_railway_routes_ending_coordinate ON railway_routes USING GIST (ending_coordinate);
CREATE INDEX idx_railway_routes_from_station ON railway_routes (from_station);
CREATE INDEX idx_railway_routes_to_station ON railway_routes (to_station);
CREATE INDEX idx_railway_routes_start_country ON railway_routes (start_country);
CREATE INDEX idx_railway_routes_end_country ON railway_routes (end_country);

-- User trips indexes
CREATE INDEX idx_user_trips_user_id ON user_trips (user_id);

-- User journeys indexes. A plain (user_id) one would be the prefix of user_date.
CREATE INDEX idx_user_journeys_trip_id ON user_journeys (trip_id);
CREATE INDEX idx_user_journeys_user_date ON user_journeys (user_id, date DESC); -- Composite index for common query pattern

-- User logged parts indexes. No plain (user_id) or (journey_id) index: each
-- would be the prefix of one below, which serves the same lookups.
CREATE INDEX idx_logged_parts_track_id ON user_logged_parts (track_id);
CREATE UNIQUE INDEX idx_logged_parts_unique ON user_logged_parts (journey_id, track_id); -- Same route once per journey
CREATE INDEX idx_logged_parts_user_track_partial ON user_logged_parts (user_id, track_id, partial); -- CRITICAL: Progress calculation performance

CREATE INDEX idx_admin_notes_coordinate ON admin_notes USING GIST (coordinate);
CREATE INDEX idx_scenic_lines_geometry ON scenic_lines USING GIST (geometry);

-- Trigger function to auto-update updated_at timestamp (reusable across tables)
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at on railway_routes updates
CREATE TRIGGER railway_routes_update_timestamp
BEFORE UPDATE ON railway_routes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger to auto-update updated_at on user_trips updates
CREATE TRIGGER user_trips_update_timestamp
BEFORE UPDATE ON user_trips
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger to auto-update updated_at on user_journeys updates
CREATE TRIGGER user_journeys_update_timestamp
BEFORE UPDATE ON user_journeys
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER scenic_lines_update_timestamp
BEFORE UPDATE ON scenic_lines
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger to auto-update updated_at on admin_notes updates
CREATE TRIGGER admin_notes_update_timestamp
BEFORE UPDATE ON admin_notes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Bump data_versions for the table written. A plain row in the writer's
-- transaction, not a sequence: it moves exactly when the write becomes visible.
-- A sequence moves before the commit, so a reader could rebuild from the old rows
-- and file them under the new version, stale until the next write.
--
-- Bumped at commit (a deferred constraint trigger), not as the write runs. The
-- row lock is then held only while the transaction commits, by one that waits on
-- nothing else, so no deadlock is possible. Taken mid-transaction, after the row
-- locks (AFTER) it deadlocks an admin transaction that writes a second route
-- against verifyRouteData's autocommitted update of it, and before them (BEFORE)
-- it deadlocks the admin save's SELECT … FOR UPDATE the same way. A constraint
-- trigger fires per row, so bumped_in keeps it to one bump per transaction (an
-- update of every route queues ~7k events, ~70ms at commit), and a statement that
-- touches no row moves nothing. TRUNCATE has no row trigger and takes an
-- exclusive table lock anyway, so it bumps through a plain statement trigger.
-- Triggers don't fire under session_replication_role = replica, so a restore
-- (serverData.ts) bumps it itself. 02-vector-tiles.sql makes them immediate
-- while it applies (the comment at its top).
CREATE OR REPLACE FUNCTION bump_data_version()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE data_versions
    SET version = version + 1, bumped_in = pg_current_xact_id()
    WHERE table_name = TG_TABLE_NAME AND bumped_in IS DISTINCT FROM pg_current_xact_id();
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER railway_routes_bump_version
AFTER INSERT OR UPDATE OR DELETE ON railway_routes
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION bump_data_version();

CREATE TRIGGER railway_routes_bump_version_truncate
AFTER TRUNCATE ON railway_routes
FOR EACH STATEMENT
EXECUTE FUNCTION bump_data_version();
