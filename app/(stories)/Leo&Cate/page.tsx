import CateSplash from "@/components/stories/CateSplash";
import CateTerminal from "@/components/stories/CateTerminal";
import { getLeoAndCate } from "@/lib/books/api";
import { BASE_URL, PATH_LEO_AND_CATE } from "@/lib/constants";
import { getOGData } from "@/lib/utils";
import { Metadata } from "next/types";
import { existsSync } from "node:fs";

function chatbotPreview(size: "mobile" | "desktop") {
  const path = `/images/stories/Chatbot-${size}`;
  return existsSync(`public${path}.gif`) ? `${path}.gif` : `${path}.png`;
}

// Set either duration to 0 to skip that screen.
const BIOS_SECONDS = 8;
const OS_SECONDS = 8;

export function generateMetadata(): Metadata {
  const story = getLeoAndCate();

  return {
    title: story.title,
    description: story.preview,
    keywords: story.tags,
    alternates: { canonical: PATH_LEO_AND_CATE },
    openGraph: getOGData({
      title: story.title,
      description: story.preview,
      url: `${BASE_URL}${PATH_LEO_AND_CATE}`,
    }),
  };
}

export default function LeoAndCate() {
  const story = getLeoAndCate();

  return (
    <>
      <CateSplash biosSeconds={BIOS_SECONDS} osSeconds={OS_SECONDS} />
      <CateTerminal
        mobile={chatbotPreview("mobile")}
        desktop={chatbotPreview("desktop")}
        title={story.subtitle || story.title}
        output={story.content.trim()}
      />
    </>
  );
}
