import type { Metadata } from "next";
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export const metadata: Metadata = {
  title: "iosarchive Studio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return (
      <main style={{ margin: "4rem auto", padding: "0 1rem", maxWidth: "36rem", fontFamily: "system-ui" }}>
        <h1>Set up iosarchive Studio</h1>
        <p>Set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local and restart the app. See PROJECT.md for setup.</p>
      </main>
    );
  }

  return <NextStudio config={config} />;
}
