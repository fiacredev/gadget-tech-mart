import { StarIcon } from "./Icons";

const testimonials = [
  {
    name: "Aline Uwase",
    role: "Product designer",
    quote:
      "My TechFit smartwatch arrived the same day and the store pickup was effortless. Devicetechmart is now my go-to for every new gadget.",
    initials: "AU",
    color: "from-brand to-brand-dark",
  },
  {
    name: "Jean Claude",
    role: "Music lover",
    quote:
      "The JBL speaker is genuine and sounds incredible. I could compare options in one place and check out in a single step.",
    initials: "JC",
    color: "from-[#5fc3f3] to-[#2b8fc9]",
  },
  {
    name: "Uwimpuhwe Fiacre",
    role: "Student and software engineer",
    quote:
      "I picked up my laptop and charger in one simple order at Store G-01. Fast, transparent and great prices.",
    initials: "UF",
    color: "from-[#2d6f96] to-[#123b55]",
  },
];

export default function Testimonials() {
  return (
    <section className="wrapper py-12 md:py-16">
      <div className="mx-auto mb-9 max-w-xl text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Real reviews</span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">Our Customers Says</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          Thousands of gadget lovers trust Devicetechmart for smart devices, honest advice and smooth delivery.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {testimonials.map((item, index) => (
          <figure
            key={item.name}
            className={`rounded-[24px] border border-black/5 bg-surface p-6 transition-transform hover:-translate-y-1 ${
              index === 1 ? "md:-translate-y-3 md:shadow-[0_28px_50px_-36px_rgba(13,42,62,0.55)]" : ""
            }`}
          >
            <div className="flex text-brand" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, i) => (
                <StarIcon key={i} className="size-3.5" />
              ))}
            </div>
            <blockquote className="mt-4 text-[12px] leading-relaxed text-ink/80">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br ${item.color} text-[11px] font-bold text-white`}
              >
                {item.initials}
              </span>
              <span>
                <span className="block text-[12px] font-bold text-ink">{item.name}</span>
                <span className="block text-[10px] text-muted">{item.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
