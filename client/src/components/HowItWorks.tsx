import { ArrowDown, BadgeCheck, Search } from 'lucide-react';

const steps = [
  {
    number: '1',
    icon: Search,
    title: 'Pick your state',
    local: 'अपना राज्य चुनें',
    description: 'Tap the state where you live.',
  },
  {
    number: '2',
    icon: BadgeCheck,
    title: 'Answer the other three required questions',
    local: 'बाकी तीन ज़रूरी सवाल',
    description: 'Who it is for, your age, yearly income — and what you do and your gender if you wish to share them.',
  },
  {
    number: '3',
    icon: ArrowDown,
    title: 'See your schemes',
    local: 'अपनी योजनाएँ देखें',
    description: 'A simple list with a link to apply.',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">How it works</h2>
        <p className="section-sub">कैसे काम करता है — तीन आसान कदम, चार ज़रूरी जवाब।</p>

        <div className="how-steps">
          {steps.map(({ number, icon: Icon, title, local, description }) => (
            <article className="how-step" key={number}>
              <span className="how-step__number" aria-hidden="true">{number}</span>
              <span className="how-step__icon" aria-hidden="true"><Icon size={30} strokeWidth={2} /></span>
              <h3>{title}</h3>
              <p className="how-step__local">{local}</p>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
