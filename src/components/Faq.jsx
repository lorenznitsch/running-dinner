/** Häufige Fragen zum Aufklappen, nach Themen gruppiert */
export default function Faq({ title, groups, children }) {
  return (
    <section className="py-14 md:py-20 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-display text-gray-900 mb-8 text-center">{title}</h2>
        <div className="space-y-10">
          {groups.map(group => (
            <div key={group.title}>
              <h3 className="text-xl font-display text-gray-900 mb-3">{group.title}</h3>
              <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-200">
                {group.items.map(({ q, a }) => (
                  <details key={q} className="group">
                    <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-4 px-5 sm:px-6 py-4 font-semibold text-gray-900 hover:bg-gray-50 transition-colors focus-visible:-outline-offset-2">
                      {q}
                      <span aria-hidden="true" className="text-xl leading-none text-accent flex-shrink-0 transition-transform duration-200 group-open:rotate-45">+</span>
                    </summary>
                    <p className="px-5 sm:px-6 pb-5 text-gray-500 leading-relaxed">{a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
        {children && <p className="text-gray-500 text-center mt-8">{children}</p>}
      </div>
    </section>
  )
}
