import { ArrowRight, BadgeCheck, Search, Sparkles } from 'lucide-react';
import { scrollToSection } from '../lib/router';

const steps = [
  {
    number: '01',
    icon: Search,
    title: 'Tell us what matters',
    description: 'Choose your state and the support you are looking for.',
  },
  {
    number: '02',
    icon: BadgeCheck,
    title: 'Add a few details',
    description: 'Age, income and category help us check the right criteria.',
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'See your matches',
    description: 'Get a clear starting point for schemes to explore next.',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works" aria-labelledby="how-title">
      <div className="container how-section__inner">
        <div className="how-section__intro">
          <div className="section-kicker"><span className="kicker-dot" />A SIMPLE WAY THROUGH</div>
          <h2 id="how-title">From question<br />to <span>next step.</span></h2>
          <p>Finding a scheme should feel clear, not like another form to figure out.</p>
          <a className="quiet-link" href="#explore" onClick={(event) => { event.preventDefault(); scrollToSection('explore'); }}>Explore the hub <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
        <div className="how-steps">
          {steps.map(({ number, icon: Icon, title, description }, index) => (
            <article className="how-step" key={number}>
              <div className="how-step__top">
                <span className="how-step__number">{number}</span>
                <span className="how-step__icon" aria-hidden="true"><Icon size={19} strokeWidth={1.7} /></span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              {index < steps.length - 1 && <span className="how-step__connector" aria-hidden="true"><ArrowRight size={14} /></span>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
