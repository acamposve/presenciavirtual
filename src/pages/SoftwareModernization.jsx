import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import PageHero from '../components/PageHero'
import FeatureCard from '../components/FeatureCard'
import './SoftwareModernization.css'

function SoftwareModernization() {
  const { t } = useLanguage()
  const content = t.softwareModernization
  const cases = content.cases

  return (
    <div className="service-page software-modernization-page">
      <PageHero title={content.title} subtitle={content.subtitle} />

      {/* Pain points: independent signals, so it is an unordered grid. */}
      <section className="section">
        <div className="container">
          <h2 className="text-center">{content.painPointsTitle}</h2>
          <div className="grid grid-2">
            {content.painPoints.map((item) => (
              <FeatureCard key={item.title} icon={item.icon} title={item.title} desc={item.desc} />
            ))}
          </div>
        </div>
      </section>

      {/* Methodology: order is the meaning, so it is a numbered list. */}
      <section className="section section-light">
        <div className="container">
          <h2 className="text-center">{content.methodologyTitle}</h2>
          <ol className="software-modernization-steps" role="list">
            {content.methodology.map((step, index) => (
              <li className="software-modernization-step" key={step.title}>
                <span className="software-modernization-step-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Case studies: the cards only exist once a real case is confirmed. */}
      <section className="section">
        <div className="container">
          <h2 className="text-center">{cases.title}</h2>
          {cases.subtitle && <p className="text-center section-subtitle">{cases.subtitle}</p>}
          {cases.items.length > 0 ? (
            <div className="grid grid-3">
              {cases.items.map((item) => (
                <FeatureCard key={item.title} title={item.title} desc={item.desc} />
              ))}
            </div>
          ) : (
            <p className="software-modernization-empty">{content.casesPending}</p>
          )}
        </div>
      </section>

      {/* Engagement models: scope and pricing are not confirmed yet, so the
          section states the options without promising either. */}
      <section className="section section-light">
        <div className="container">
          <h2 className="text-center">{content.engagementTitle}</h2>
          <p className="text-center section-subtitle">{content.engagementText}</p>
        </div>
      </section>

      {/* Call to action */}
      <section className="section">
        <div className="container text-center">
          <h2>{content.ctaTitle}</h2>
          <p>{content.ctaText}</p>
          <Link to="/contact?topic=modernization" className="btn btn-primary mt-3">
            {content.ctaButton}
          </Link>
        </div>
      </section>
    </div>
  )
}

export default SoftwareModernization
