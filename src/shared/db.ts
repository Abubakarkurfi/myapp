import * as SQLite from "expo-sqlite";

// The database file campusflow.db on the phone (opened once, shared by every
// repository). Same pattern as our lab: each function awaits dbPromise.
export const dbPromise = SQLite.openDatabaseAsync("campusflow.db");
