/** Nummerierte Schritte, auf dem Handy untereinander */
export default function Steps({ steps }) {
  return (
    <ol className="grid md:grid-cols-3 gap-8">
      {steps.map((step, i) => (
        <li key={step.title} className="flex md:block gap-4">
          <div className="font-display text-3xl leading-none w-8 flex-shrink-0 md:mb-3 text-accent" aria-hidden="true">{i + 1}</div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{step.title}</h3>
            <p className="text-gray-500 leading-relaxed">{step.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
