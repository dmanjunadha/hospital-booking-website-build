export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <section className="border-b bg-secondary/50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-10 md:px-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-balance font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          {description && <p className="max-w-2xl text-pretty text-muted-foreground">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}
