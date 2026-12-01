/**
 * One-time migration from booleans in candidate event attendance to four-state strings (requested feature).
 *
 * Map:
 *   true       -> "yes"
 *   false      -> "no"
 *   null       -> "unknown"
 *   missing    -> "unset"
 *
 * Usage:
 *   CONFIRM_EVENT_MIGRATION=true npm run migrate:events [-- --dry-run]
 */
import dotenv from "dotenv";
import pkg from "mongodb";

const { MongoClient } = pkg;

dotenv.config({ path: ".env.local" });
dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is required.");
}

if (process.env.CONFIRM_EVENT_MIGRATION !== "true") {
  throw new Error(
    "Refusing to migrate without CONFIRM_EVENT_MIGRATION=true."
  );
}

const EVENT_NAMES = [
  "Welcome Meeting",
  "Welcome Days",
  "Integration Weekend",
  "Plataforma Local"
];

const dryRun = process.argv.includes("--dry-run");

const normalize = (value) => {
  if (value === true || value === "yes" || value === "true") return "yes";
  if (value === false || value === "no" || value === "false") return "no";
  if (value === null || value === "unknown" || value === "null") return "unknown";
  return "unset";
};

let safeTarget = "configured MongoDB";
try {
  const parsed = new URL(uri);
  safeTarget = `${parsed.hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`;
} catch {
  // Keep the generic label if the connection string is not a standard URL.
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db();
  const collection = db.collection("candidates");

  console.log(
    `${dryRun ? "Dry run against" : "Migrating"} ${db.databaseName} at ${safeTarget}`
  );

  const cursor = collection.find({}, { projection: { events: 1 } });
  let scanned = 0;
  let changed = 0;

  for await (const doc of cursor) {
    scanned += 1;

    const current =
      doc.events && typeof doc.events === "object" ? doc.events : {};
    const next = {};
    let isChanged = false;

    for (const name of EVENT_NAMES) {
      next[name] = normalize(current[name]);
      if (current[name] !== next[name]) {
        isChanged = true;
      }
    }

    if (!isChanged) continue;

    changed += 1;
    if (!dryRun) {
      await collection.updateOne({ _id: doc._id }, { $set: { events: next } });
    }
  }

  console.log(
    `${dryRun ? "Would update" : "Updated"} ${changed} of ${scanned} candidates.`
  );
} finally {
  await client.close();
}
