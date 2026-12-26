import Link from "next/link";

const covers = ["bg-[var(--cover-blue)] text-white", "bg-[var(--cover-teal)] text-white", "bg-[var(--cover-wine)] text-white", "bg-[var(--cover-plum)] text-white", "bg-[var(--cover-amber)] text-brand-deep"];
const subjects = ["Use of English", "Mathematics", "Physics", "Chemistry", "Biology", "Economics", "Government", "Literature", "Geography", "Commerce", "Accounts", "CRS"];

export function Bookshelf() {
  return (
    <section aria-labelledby="shelf" className="bg-surface">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 text-center sm:py-28">
        <h2 id="shelf" className="rise text-[2rem] leading-[1.08] sm:text-[2.75rem]">Pull a subject off the shelf.</h2>
        <p className="mx-auto mt-4 max-w-xl text-ink-muted">Tap a book to see the subject guide.</p>
        <ul className="scene rise mx-auto mt-10 flex max-w-3xl flex-wrap items-end justify-center gap-x-1.5 gap-y-6">
          {subjects.map((name, index) => (
            <li key={name} className="border-b-8 border-brand-deep pb-0">
              <Link
                href="/subjects"
                className={"spine-book flex w-12 items-center justify-center rounded-t-md py-3 text-sm font-semibold shadow-[var(--shadow-soft)] " + covers[index % covers.length]}
                style={{ height: `${11 + (index % 3) * 1.1}rem` }}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
