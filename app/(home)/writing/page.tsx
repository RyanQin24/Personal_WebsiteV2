import BookPreview from "@/components/books/BookPreview";
import H1 from "@/components/ui/typography";
import { getLeoAndCate } from "@/lib/books/api";
import { BASE_URL, PATH_WRITING } from "@/lib/constants";
import { getOGData } from "@/lib/utils";
import { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Leo & Cate, an interactive terminal story.",
  openGraph: getOGData({
    title: "Writing",
    description:
      "Leo & Cate, an interactive terminal story.",
    url: `${BASE_URL}${PATH_WRITING}`,
  }),
};

export default function Writing() {
  const book = getLeoAndCate();

  return (
    <section className="flex flex-col gap-4">
      <H1>Stories</H1>
      <div className="flex justify-center border-t pt-4">
        <div className="w-[16%] min-w-12">
          <h2 className="font-semibold text-muted-foreground">
            {new Date(book.date).getUTCFullYear()}
          </h2>
        </div>
        <div className="w-[84%]">
          <BookPreview book={book} />
        </div>
      </div>
    </section>
  );
}
