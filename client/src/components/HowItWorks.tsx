const steps = [
  { number: '1', title: 'State + who it’s for', local: 'राज्य + किसके लिए' },
  { number: '2', title: 'Age + yearly income', local: 'उम्र + सालाना आय' },
  { number: '3', title: 'Matches + next step', local: 'योजनाएँ + अगला कदम' },
];

export function HowItWorks() {
  return (
    <section className="how-section how-section--quick" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">Four answers. Clear next steps.</h2>
        <p className="section-sub">चार जवाब। आवेदन का साफ़ अगला कदम।</p>
        <ol className="how-steps how-steps--quick">
          {steps.map((step) => (
            <li className="how-step how-step--quick" key={step.number}>
              <span className="how-step__number" aria-hidden="true">{step.number}</span>
              <strong>{step.title}</strong>
              <small lang="hi">{step.local}</small>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
