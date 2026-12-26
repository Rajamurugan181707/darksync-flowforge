import { darkSyncStore } from "@/lib/darksync-engine";
import { DarkSyncApp } from "@/components/DarkSyncApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const snapshot = darkSyncStore.getSnapshot();
  const storageMode = process.env.DATABASE_URL ? "postgresql" : "operational-memory";
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);

  return (
    <DarkSyncApp
      initialSnapshot={snapshot}
      initialStorageMode={storageMode}
      initialGeminiConfigured={geminiConfigured}
    />
  );
}
