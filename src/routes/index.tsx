import { createFileRoute } from "@tanstack/react-router";
import { QuranExperience } from "@/components/QuranExperience";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "The Holy Quran — Arabic, English & AI Study" },
      {
        name: "description",
        content: "Read all 114 surahs with Arabic and English side by side, then explore each verse with AI explanations and practice questions.",
      },
      { property: "og:title", content: "The Holy Quran — Arabic, English & AI Study" },
      {
        property: "og:description",
        content: "A complete bilingual Quran reader with an interactive 3D library and verse-grounded AI study companion.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuranExperience,
});
