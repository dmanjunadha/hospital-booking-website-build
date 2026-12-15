import { CalendarDays, ClipboardCheck, Search, UserRound } from 'lucide-react'

const STEPS = [
  { icon: Search, title: 'Choose a department', text: 'Browse departments or search by condition or doctor name.' },
  { icon: UserRound, title: 'Pick your doctor', text: 'Compare experience, fees, and patient ratings.' },
  { icon: CalendarDays, title: 'Select a time', text: 'See live availability and choose an open slot.' },
  { icon: ClipboardCheck, title: 'Confirm', text: 'Describe your symptoms and track status from your dashboard.' },
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <div className="mb-10 flex max-w-xl flex-col gap-2">
        <h2 className="font-display text-3xl font-bold tracking-tight">How booking works</h2>
        <p className="text-muted-foreground">Four steps from search to a confirmed visit.</p>
      </div>
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <step.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
            </div>
            <h3 className="font-display text-lg font-semibold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
