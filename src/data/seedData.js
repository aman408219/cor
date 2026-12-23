/**
 * seedData.js - Starts the app with EMPTY data collections.
 *
 * The demo previously shipped 6 sample clients, sample duplicate attempts,
 * searches, a dispute, and notifications so every screen had content. That
 * made stats, graphs and "My Registrations" look static/fake. We now start
 * with empty collections so every number, chart and list is driven purely by
 * real user-generated data. The sample data is kept below (commented out) in
 * case a demo dataset is ever wanted again.
 */

// SAMPLE demo data (kept for reference, intentionally NOT seeded):
// const ago = (hours) => new Date(Date.now() - hours * 3600e3).toISOString();
// const SAMPLE = [
//   ["Rohan Mehta", "9876501001", "Greenfield Plots - Phase 2", "Interested in corner plots", 200],
//   ["Ananya Iyer", "9876501002", "Skyline Heights 3BHK", "Wants a site visit on a weekend", 120],
//   ["Vikram Singh", "9876501003", "Lakeview Villas", "", 70],
//   ["Sneha Kapoor", "9876501004", "Orchid Residency", "Budget around 90 lakh", 30],
//   ["Arjun Nair", "9876501005", "Sector 21 Commercial", "Looking for a ground-floor shop", 8],
//   ["Pooja Desai", "9876501006", "Palm Meadows", "Referred by a family friend", 2],
// ];

/** Returns a clean slate: no clients, attempts, searches, disputes or notifications. */
export function buildSeedData(_users) {
  return {
    clients: [],
    attempts: [],
    searches: [],
    audit: [],
    disputes: [],
    nextSeq: 1,
    notifications: [],
    savedSearches: [],
  };
}

