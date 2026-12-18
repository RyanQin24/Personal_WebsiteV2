import fs from "fs";
import matter from "gray-matter";
import { join } from "path";
import { Book } from "./types";

const booksDirectory = join(process.cwd(), "books");

export function getLeoAndCate(): Book {
  const slug = "Leo&Cate";
  const source = fs.readFileSync(join(booksDirectory, slug + ".md"), "utf8");
  const { data, content } = matter(source);
  return { ...data, slug, content } as Book;
}
