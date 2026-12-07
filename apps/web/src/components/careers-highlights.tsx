const highlights = [
  {
    title: "Sync from your ATS",
    body: "Postings stay aligned with Greenhouse (and more providers soon) — no duplicate job boards to maintain.",
  },
  {
    title: "On-brand experience",
    body: "Tenant styling, search, and filters on a fast careers site your candidates actually enjoy using.",
  },
  {
    title: "Apply without leaving",
    body: "Host application forms on your domain; submissions are proxied securely to your ATS.",
  },
];

export function CareersHighlights() {
  return (
    <section className="border-t-2 border-black px-4 py-20 md:px-8">
      <div className="container mx-auto">
        <h2 className="mb-12 text-4xl font-bold tracking-tighter uppercase md:text-5xl">
          Why busy little jobsite
        </h2>
        <div className="border-b-2 border-black">
          {highlights.map((item, i) => (
            <div
              key={item.title}
              className="grid grid-cols-1 gap-4 border-t-2 border-black py-8 md:grid-cols-[6rem_1fr]"
            >
              <p className="text-sm font-bold tracking-widest text-red-600 uppercase tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </p>
              <div>
                <h3 className="text-xl font-bold tracking-tight md:text-2xl">{item.title}</h3>
                <p className="mt-2 max-w-2xl text-black/70">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}