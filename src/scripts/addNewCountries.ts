#!/usr/bin/env tsx
/**
 * One-off: tick Ireland, Moldova and Portugal for the users who had every country ticked.
 *
 * The country filter is stored as a list, so a country added to
 * SUPPORTED_COUNTRIES starts unticked for every existing account. A user who had
 * all the others ticked wants all of them; a narrower selection is left alone.
 * Safe to run twice, and to delete once it has run on the server.
 */

import pool from "../lib/db";
import { SUPPORTED_COUNTRIES } from "../lib/shared/constants";

const NEW_COUNTRIES = ["IE", "MD", "PT"];

async function addNewCountries() {
  const all = SUPPORTED_COUNTRIES.map((country) => country.code as string);
  const previous = all.filter((code) => !NEW_COUNTRIES.includes(code));

  const result = await pool.query(
    `UPDATE user_preferences
     SET selected_countries = $1::text[]
     WHERE selected_countries @> $2::text[]
       AND NOT selected_countries @> $1::text[]`,
    [all, previous],
  );
  console.log(`✓ Ticked ${NEW_COUNTRIES.join(", ")} for ${result.rowCount} users`);
}

addNewCountries()
  .catch((error) => {
    console.error("Script error:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
