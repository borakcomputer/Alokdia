import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, CheckCircle2, Clock3, Search } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { fallbackBooks } from "@/data/schoolData";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

type BookCatalogueItem = {
  id: string;
  bookId: string;
  title: string;
  author: string;
  category: string;
  publisher?: string;
  shelf?: string;
  totalCopies: number;
  availableCopies: number;
};

export const Route = createFileRoute("/library")({
  head: () => ({ meta: [{ title: "পাঠাগার | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: LibraryPage,
});

function LibraryPage() {
  const { localized } = useLanguage();
  const [books, setBooks] = useState<BookCatalogueItem[]>(fallbackBooks);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    fetch(`${DATABASE_API}/public/books`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setBooks(data.items);
      })
      .catch(() => {});
  }, []);

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(books.map((b) => b.category).filter(Boolean)))],
    [books],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      if (category !== "all" && b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.bookId.toLowerCase().includes(q)
      );
    });
  }, [books, search, category]);

  return (
    <ContentPage
      title="বিদ্যালয় পাঠাগার"
      titleEn="School Library"
      intro="শিক্ষার্থীদের পাঠাভ্যাস গড়ে তোলা ও পাঠ্যবইয়ের বাইরে জ্ঞান অর্জনের জন্য সমৃদ্ধ পাঠাগার ও বইয়ের তালিকা।"
      introEn="Reading resources, library rules, and book catalogue for students."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="dashboard-panel p-6">
              <BookOpen className="h-8 w-8 text-primary" />
              <h2 className="mt-4 text-xl font-bold">{localized("পাঠ-সহায়ক সুবিধা", "Reading Facilities")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {localized(
                  "বাংলা ও ইংরেজি সাহিত্য, মুক্তিযুদ্ধের ইতিহাস, সাধারণ জ্ঞান, বিজ্ঞান সহায়িকা এবং দৈনিক পত্রিকা পড়ার সুযোগ রয়েছে।",
                  "Offers Bangla and English literature, Liberation War history, science references, and periodicals.",
                )}
              </p>
            </article>
            <article className="dashboard-panel p-6">
              <Clock3 className="h-8 w-8 text-secondary" />
              <h2 className="mt-4 text-xl font-bold">{localized("ব্যবহারের সময় ও নিয়ম", "Hours & Rules")}</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {localized("বিদ্যালয় চলাকালীন টিফিন ও নির্ধারিত লাইব্রেরি পিরিয়ডে খোলা থাকে।", "Open during school hours and scheduled library periods.")}
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {localized("শিক্ষার্থী আইডি কার্ড দেখিয়ে ৭ দিনের জন্য বই নেওয়া যায়।", "Books can be borrowed for 7 days with a valid Student ID.")}
                </li>
              </ul>
            </article>
            <article className="dashboard-panel dashboard-panel-accent p-6">
              <BookMarked className="h-8 w-8 text-primary" />
              <h2 className="mt-4 text-xl font-bold">{localized("বই সংগ্রহ ও লেনদেন", "Borrowing Policy")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {localized(
                  "পাঠাগারে নীরবতা বজায় রাখা বাধ্যতামূলক। বই হারিয়ে বা নষ্ট হলে বিদ্যালয়ের নিয়ম অনুযায়ী তা প্রতিস্থাপন করতে হবে।",
                  "Silence must be observed inside the library. Lost or damaged books must be replaced per school policy.",
                )}
              </p>
            </article>
          </div>

          <div className="dashboard-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="text-2xl font-bold text-primary">{localized("বইয়ের তালিকা (Catalogue)", "Public Book Catalogue")}</h2>
                <p className="text-sm text-muted-foreground">
                  {localized("বইয়ের প্রাপ্যতা ও তাকের অবস্থান দেখুন।", "Search available books and shelf locations.")}
                </p>
              </div>
              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
                <label className="relative w-full sm:w-auto">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={localized("বই বা লেখকের নাম...", "Search title or author...")}
                    className="w-full rounded-xl border bg-background py-2 pl-9 pr-3 text-sm sm:w-56"
                  />
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm sm:w-auto"
                >
                  <option value="all">{localized("সকল বিষয়", "All Categories")}</option>
                  {categories.slice(1).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/60 text-xs uppercase text-muted-foreground">
                    <th className="p-3">ID</th>
                    <th className="p-3">{localized("বইয়ের নাম", "Book Title")}</th>
                    <th className="p-3">{localized("লেখক", "Author")}</th>
                    <th className="p-3">{localized("বিষয়", "Category")}</th>
                    <th className="p-3">{localized("তাক", "Shelf")}</th>
                    <th className="p-3">{localized("অবস্থা", "Availability")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((book) => (
                    <tr key={book.id} className="hover:bg-muted/30">
                      <td className="p-3 font-mono text-xs text-muted-foreground">{book.bookId}</td>
                      <td className="p-3 font-semibold text-foreground">{book.title}</td>
                      <td className="p-3 text-muted-foreground">{book.author}</td>
                      <td className="p-3">{book.category}</td>
                      <td className="p-3 font-mono text-xs">{book.shelf || "—"}</td>
                      <td className="p-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            book.availableCopies > 0
                              ? "bg-primary/10 text-primary"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {book.availableCopies}/{book.totalCopies}{" "}
                          {localized("কপি আছে", "available")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
