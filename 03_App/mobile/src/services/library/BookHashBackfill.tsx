import { useEffect } from "react";

import { backfillBookHashes } from "./backfillBookHashes";

/** Starts hash backfill after migrations; does not block render. */
export function BookHashBackfill() {
  useEffect(() => {
    void backfillBookHashes();
  }, []);
  return null;
}