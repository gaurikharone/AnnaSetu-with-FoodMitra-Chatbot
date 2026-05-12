import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

const defaultStats = { mealsSaved: 1474133, activeNgos: 47, donationsCompleted: 3420 }

export default function Home() {
  const [stats, setStats] = useState(defaultStats)
  const [openFaq, setOpenFaq] = useState(null)

  useEffect(() => {
    api('/api/stats/public')
      .then((d) => {
        setStats({
          mealsSaved: d.mealsSaved > 0 ? d.mealsSaved : defaultStats.mealsSaved,
          activeNgos: d.activeNgos > 0 ? d.activeNgos : defaultStats.activeNgos,
          donationsCompleted:
            d.donationsCompleted > 0 ? d.donationsCompleted : defaultStats.donationsCompleted,
        })
      })
      .catch(() => {})
  }, [])

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const faqs = [
    {
      question: 'What is AnnaSetu?',
      answer: 'AnnaSetu is a food recovery and food waste management network that helps connect individuals and businesses with excess food to people in need. We approach the issue of hunger with a sharing-economy model: the donation of excess food enables a vital, yet often wasted, resource to be used to its full capacity.'
    },
    {
      question: 'Where and when was it started?',
      answer: 'AnnaSetu started as a student project to address food waste and hunger in our local community. We connect wedding halls, restaurants, and individuals with surplus food to verified NGOs who distribute it to those in need.'
    },
    {
      question: 'How is AnnaSetu different from others?',
      answer: 'Our use of technology makes AnnaSetu unique in three ways: we provide on-demand food matching, deliver data analytics on donations, and we are highly scalable. Our platform allows real-time tracking from donation to delivery.'
    },
    {
      question: 'Who can donate food?',
      answer: 'Anyone can donate! We work with wedding halls, restaurants, caterers, educational institutions, and individuals who have excess food. Our platform makes it easy to list surplus food and connect with nearby NGOs.'
    },
    {
      question: 'Do you have a question that was not answered here?',
      answer: 'Shoot us an email at contact@annasetu.org or reach us through our Contact page. We are always happy to help!'}
  ]

  const partners = [
    { name: 'Akshaya Patra', img: '/partners/Akshaya-Patra.png' },
    { name: 'World Food Programme', img: '/partners/wfp.png' },
    { name: 'Food Bank', img: '/partners/food-bank.png' },
    { name: 'Goonj', img: '/partners/goonj.png' },
    { name: 'Sewa International', img: '/partners/sewa.png' }
  ]

  return (
    <div className="page home-page">
      {/* Hero Stats Banner */}
      <section className="stats-banner">
        <div className="stats-banner-inner">
          <span className="stats-label">Served</span>
          <span className="stats-number">{stats.mealsSaved.toLocaleString()} +</span>
          <span className="stats-unit">Plates</span>
        </div>
      </section>

      {/* Latest Updates - News Ticker */}
      <section className="latest-updates">
        <div className="updates-label">
          <i className="fa-solid fa-bullhorn" />
          <span>Latest Updates:</span>
        </div>
        <div className="updates-marquee">
          <a href="#" className="update-item">
            Over 20000 childrens below the age of five from 200 schools have been served with 1474133 plates of freshly cooked nutritious meals as a part of the State Nutrition Program
          </a>
        </div>
      </section>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Bridge the Gap Between Food and Hunger</h1>
          <p className="lead">Donate surplus food and help those in need. Together, we can make a difference.</p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              <i className="fa-solid fa-hand-holding-heart" /> Donate Food
            </Link>
            <Link to="/register" className="btn btn-accent btn-lg">
              <i className="fa-solid fa-box-open" /> Request Food
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <i className="fa-solid fa-seedling" aria-hidden />
          <p style={{ marginTop: '1rem', color: '#33691e', fontWeight: 600 }}>Eco + Social Impact</p>
          <p className="muted" style={{ fontSize: '0.95rem' }}>
            Weddings, caterers &amp; restaurants meet verified NGOs and volunteers.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding">
        <h2 className="section-title">How It Works</h2>
        <div className="grid-3">
          <div className="card step-card shadow">
            <div className="step-icon">
              <i className="fa-solid fa-bowl-food" />
            </div>
            <h3>Donor adds food</h3>
            <p className="muted">List surplus meals with pickup details and safety checks.</p>
          </div>
          <div className="card step-card shadow">
            <div className="step-icon">
              <i className="fa-solid fa-hands-holding-child" />
            </div>
            <h3>NGO requests food</h3>
            <p className="muted">Verified NGOs browse listings and request what they need.</p>
          </div>
          <div className="card step-card shadow">
            <div className="step-icon">
              <i className="fa-solid fa-truck-fast" />
            </div>
            <h3>Food delivered</h3>
            <p className="muted">Track pickup and delivery until it reaches communities.</p>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="impact-section">
        <h2 className="section-title">Our Impact</h2>
        <div className="stats-bar modern">
          <div className="stat-pill">
            <strong>{stats.mealsSaved.toLocaleString()}</strong>
            <span className="muted">Meals Saved</span>
          </div>
          <div className="stat-pill">
            <strong>{stats.activeNgos}</strong>
            <span className="muted">Active NGOs</span>
          </div>
          <div className="stat-pill">
            <strong>{stats.donationsCompleted.toLocaleString()}</strong>
            <span className="muted">Donations Completed</span>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="partners-section">
        <div className="partners-header">
          <h2 className="section-title">Our Partners</h2>
          <p className="partners-desc">
            Close to a billion people – one-eighth of the world's population – still live in hunger. Our trusted supporters help us to fight against hunger.
          </p>
        </div>
        <div className="partners-carousel-wrapper">
          <button className="carousel-nav prev" onClick={() => document.querySelector('.partners-track').scrollBy({ left: -200, behavior: 'smooth' })}>
            <i className="fa-solid fa-chevron-left" />
          </button>
          <div className="partners-track">
            {partners.map((partner, idx) => (
              <div key={idx} className="partner-logo-slide">
                <div className="partner-logo-box">
                  <img src={partner.img} alt={partner.name} className="partner-img" />
                </div>
              </div>
            ))}
          </div>
          <button className="carousel-nav next" onClick={() => document.querySelector('.partners-track').scrollBy({ left: 200, behavior: 'smooth' })}>
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      </section>

      {/* Our Latest Events Section */}
      <section className="events-section">
        <div className="events-header">
          <h2 className="section-title">Our Latest Events</h2>
          <p className="events-desc">
            We exist for non-profits, social enterprises, community groups, activists, politicians and individual citizens that are making a difference.
          </p>
        </div>
        <div className="events-grid">
          <div className="event-card">
            <div className="event-image">
              <img src="/events/event1.jpg" alt="Food Distribution Drive" />
            </div>
            <div className="event-content">
              <span className="event-date">March 15, 2024</span>
              <h3>Food Distribution Drive</h3>
              <p>Served over 5000 meals to underprivileged communities in rural areas.</p>
            </div>
          </div>
          <div className="event-card">
            <div className="event-image">
              <img src="/events/event2.jpg" alt="Community Kitchen" />
            </div>
            <div className="event-content">
              <span className="event-date">February 28, 2024</span>
              <h3>Community Kitchen Setup</h3>
              <p>Established 3 new community kitchens to serve daily meals to homeless individuals.</p>
            </div>
          </div>
          <div className="event-card">
            <div className="event-image">
              <img src="/events/event3.jpg" alt="School Nutrition Program" />
            </div>
            <div className="event-content">
              <span className="event-date">January 20, 2024</span>
              <h3>School Nutrition Program</h3>
              <p>Partnered with 50 schools to provide nutritious mid-day meals to students.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="faq-wrapper">
          <div className="faq-image">
            <img 
              src="https://img.freepik.com/free-vector/faq-concept-illustration_114360-5245.jpg" 
              alt="FAQ Illustration" 
              className="faq-img"
            />
          </div>
          <div className="faq-content">
            <h2 className="section-title">FAQ</h2>
            <div className="faq-container">
              {faqs.map((faq, idx) => (
                <div key={idx} className={`faq-item ${openFaq === idx ? 'open' : ''}`}>
                  <button className="faq-question" onClick={() => toggleFaq(idx)}>
                    <span>{faq.question}</span>
                    <i className={`fa-solid fa-chevron-${openFaq === idx ? 'up' : 'down'}`} />
                  </button>
                  {openFaq === idx && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
