import { Stars } from '@/components/rating'

const TESTIMONIALS = [
  {
    quote: 'I booked a cardiology follow-up on my lunch break. The reminder and clear status made the whole visit stress-free.',
    name: 'Laura M.',
    detail: 'Cardiology patient',
  },
  {
    quote: 'Finding a pediatrician who could see my daughter the same week used to be impossible. This took two minutes.',
    name: 'Ahmed K.',
    detail: 'Parent, Pediatrics',
  },
  {
    quote: 'Being able to reschedule without calling anyone is exactly what I needed with my work schedule.',
    name: 'Rina T.',
    detail: 'Dermatology patient',
  },
]

export function Testimonials() {
  return (
    <section className="border-t bg-secondary/50">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <h2 className="mb-8 font-display text-3xl font-bold tracking-tight">What patients say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
              <Stars value={5} />
              <blockquote className="text-pretty leading-relaxed">{`"${t.quote}"`}</blockquote>
              <figcaption className="mt-auto text-sm">
                <span className="font-semibold">{t.name}</span>
                <span className="text-muted-foreground"> · {t.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
