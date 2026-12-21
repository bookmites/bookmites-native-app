import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { DbProvider } from "@/db";
import { BookHashBackfill } from "@/services/library/BookHashBackfill";

export default function RootLayout() {
  return (
    <DbProvider>
      <BookHashBackfill />
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </DbProvider>
  );
}