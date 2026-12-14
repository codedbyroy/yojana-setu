import { ArrowDown, BadgeCheck, Search } from 'lucide-react';
import { PageContainer } from './PageContainer';

const steps = [
  {
    number: '1',
    icon: Search,
    title: 'Pick your state',
    local: 'अपना राज्य चुनें',
    description: 'Tap the state where you live.',
    descriptionLocal: 'जहाँ आप रहते हैं, वह राज्य चुनें।',
  },
  {
    number: '2',
    icon: BadgeCheck,
    title: 'Share a few details',
    local: 'कुछ जानकारी दें',
    description: 'Your age, yearly income, and what you do.',
    descriptionLocal: 'आपकी उम्र, सालाना आय और आपका काम।',
  },
  {
    number: '3',
    icon: ArrowDown,
    title: 'See your schemes',
    local: 'अपनी योजनाएँ देखें',
    description: 'Review schemes and available application links.',
    descriptionLocal: 'योजनाएँ और उपलब्ध आवेदन लिंक देखें।',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section page-section scroll-mt-24" id="how-it-works" aria-labelledby="how-title">
      <PageContainer>
        <h2 id="how-title" className="section-title section-heading">How it works</h2>
        <p className="section-sub">कैसे काम करता है — बस तीन आसान कदम।</p>

        <div className="how-steps">
          {steps.map(({ number, icon: Icon, title, local, description, descriptionLocal }) => (
            <article className="how-step" key={number}>
              <span className="how-step__number" aria-hidden="true">{number}</span>
              <span className="how-step__icon" aria-hidden="true"><Icon size={30} strokeWidth={2} /></span>
              <h3>{title}</h3>
              <p className="how-step__local">{local}</p>
              <p>{description}</p>
              <p className="how-step__description-local">{descriptionLocal}</p>
            </article>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
