import { Quote } from "lucide-react";
import type { PhilosophyQuote } from "@/content/types";

interface QuoteBlockProps {
  quote: PhilosophyQuote;
}

export function QuoteBlock({ quote }: QuoteBlockProps) {
  return (
    <figure data-reveal data-dinosaur-obstacle="box" className="flex gap-5">
      <div
        aria-hidden="true"
        className="flex w-4 shrink-0 flex-col items-center gap-2"
      >
        <Quote className="size-4 text-species" />
        <span className="w-px flex-1 bg-border-strong" />
      </div>
      <div>
        <blockquote className="text-xl font-medium leading-relaxed lg:text-lg lg:leading-snug">
          {quote.text}
        </blockquote>
        <figcaption className="mt-2 text-sm leading-relaxed text-muted">
          {quote.note}
        </figcaption>
      </div>
    </figure>
  );
}
