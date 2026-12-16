
import { useEffect, useState } from 'react'
import './App.css'

const API = 'https://dailyword-api.onrender.com/api/readings/source'

const getToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const year = parts.find(p => p.type === 'year').value
  const month = parts.find(p => p.type === 'month').value
  const day = parts.find(p => p.type === 'day').value

  return `${year}-${month}-${day}`
}

const formatTamilDate = date => {
  if (!date) return ''

  return new Intl.DateTimeFormat('ta-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00+05:30`))
}

const changeDate = (date, amount) => {
  const [year, month, day] = date.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + amount))

  return [
    next.getUTCFullYear(),
    String(next.getUTCMonth() + 1).padStart(2, '0'),
    String(next.getUTCDate()).padStart(2, '0'),
  ].join('-')
}

const getValue = (data, keys) => {
  for (const key of keys) {
    const value = data?.[key]

    if (value !== undefined && value !== null && value !== '') {
      return value
    }
  }

  return null
}

function App() {
  const today = getToday()

  const [selectedDate, setSelectedDate] = useState(today)
  const [reading, setReading] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const fetchReadings = async () => {
      setLoading(true)
      setError('')
      setReading(null)

      try {
        const response = await fetch(
          `${API}/${selectedDate}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error(
            `வாசகங்களைப் பெற முடியவில்லை. (${response.status})`
          )
        }

        const data = await response.json()
        setReading(data)

      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Reading API error:', err)
          setError(err.message || 'வாசகங்களைப் பெறுவதில் பிழை ஏற்பட்டது.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchReadings()

    return () => controller.abort()
  }, [selectedDate, reloadKey])

  const firstReading = getValue(reading, [
    'firstReading',
    'firstReadingReference',
  ])

  const secondReading = getValue(reading, [
    'secondReading',
    'secondReadingReference',
  ])

  const psalm = getValue(reading, [
    'psalm',
    'psalmReference',
  ])

  const preGospel = getValue(reading, [
    'preGospel',
    'preGospelReference',
  ])

  const gospel = getValue(reading, [
    'gospel',
    'gospelReference',
  ])

  const firstReadingText = getValue(reading, [
    'firstReadingText',
  ])

  const secondReadingText = getValue(reading, [
    'secondReadingText',
  ])

  const psalmText = getValue(reading, [
    'psalmText',
  ])

  const preGospelText = getValue(reading, [
    'preGospelText',
  ])

  const gospelText = getValue(reading, [
    'gospelText',
  ])

  const liturgicalDay = getValue(reading, [
    'liturgicalDay',
    'title',
    'dayName',
  ])

  const getTamilLiturgicalDay = (code) => {
    const value = String(code || '')

    const adventMatch =
      /^(AW0[1-4])-([0-6])(Sun|Mon|Tue|Wed|Thu|Fri|Sat)/.exec(value)

    if (adventMatch) {
      const weeks = {
        AW01: 'முதல்',
        AW02: 'இரண்டாம்',
        AW03: 'மூன்றாம்',
        AW04: 'நான்காம்',
      }

      const days = {
        Sun: 'ஞாயிறு',
        Mon: 'திங்கள்',
        Tue: 'செவ்வாய்',
        Wed: 'புதன்',
        Thu: 'வியாழன்',
        Fri: 'வெள்ளி',
        Sat: 'சனி',
      }

      return `திருவருகைக் காலம் – ${weeks[adventMatch[1]]} வாரம், ${days[adventMatch[3]]}`
    }

    const specialMatch = /^AW05-Dec(\d{2})$/.exec(value)

    if (specialMatch) {
      return `திருவருகைக் காலம் – டிசம்பர் ${Number(specialMatch[1])}`
    }

    return code
  }

  const liturgicalTitle = getValue(reading, [
    'liturgicalTitle',
  ])

  const displayLiturgicalDay =
    liturgicalTitle || getTamilLiturgicalDay(liturgicalDay)
  const sourceUrl = getValue(reading, [
    'sourceUrl',
    'url',
    'readingUrl',
  ])

  const readings = [
    {
      number: '01',
      title: 'முதல் வாசகம்',
      subtitle: 'FIRST READING',
      reference: firstReading,
      text: firstReadingText,
      icon: '📖',
    },
    {
      number: '02',
      title: 'பதிலுரைப் பாடல்',
      subtitle: 'RESPONSORIAL PSALM',
      reference: psalm,
      text: psalmText,
      icon: '🎵',
    },
    {
      number: '03',
      title: 'நற்செய்திக்கு முன் வாழ்த்தொலி',
      subtitle: 'GOSPEL ACCLAMATION',
      reference: null,
      text: preGospelText,
      icon: '✨',
    },
    {
      number: '04',
      title: 'நற்செய்தி வாசகம்',
      subtitle: 'GOSPEL',
      reference: gospel,
      text: gospelText,
      icon: '✝️',
    },
  ]

  if (secondReading || secondReadingText) {
    readings.splice(1, 0, {
      number: '02',
      title: 'இரண்டாம் வாசகம்',
      subtitle: 'SECOND READING',
      reference: secondReading,
      text: secondReadingText,
      icon: '📖',
    })
  }

  readings.forEach((item, index) => {
    item.number = String(index + 1).padStart(2, '0')
  })

  const visibleReadings = readings.filter(item => item.reference || item.text)

  const isToday = selectedDate === today

  const goToReadings = () => {
    document.getElementById('readings')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  const selectDate = date => {
    if (!date || date > today) return

    setSelectedDate(date)
    goToReadings()
  }
return (
  <div className="app" id="home">
      <header className="site-header">
        <a href="#home" className="logo">
          <span className="logo-icon">✝</span>
          <span>
            <strong>DailyWord</strong>
            <small>தினசரி திருப்பலி வாசகங்கள்</small>
          </span>
        </a>

        <nav className="main-nav">
          <a href="#home">முகப்பு</a>
          <a href="#readings">திருப்பலி வாசகங்கள்</a>
          <a href="#archive">காப்பகம்</a>
          <a href="#about">எங்களைப் பற்றி</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">GOD'S WORD · EVERY DAY</span>

          <h1>
            இறைவார்த்தை
            <br />
            <span>நம் வாழ்வின் ஒளி</span>
          </h1>

          <p>
            ஒவ்வொரு நாளும் இறைவார்த்தையை வாசித்து,
            இறைவனின் அன்பில் வளர்வோம்.
          </p>

          <div className="hero-date">
            <span>இன்றைய தேதி</span>
            <strong>{formatTamilDate(today)}</strong>
          </div>

          <a href="#readings" className="primary-button">
            இன்றைய வாசகங்களைப் படிக்க
            <span> →</span>
          </a>
        </div>
        <div className="hero-bible-art" aria-hidden="true">
          <div className="bible-glow"></div>
          <div className="open-bible">
            <div className="bible-page bible-left">
              <span className="bible-page-cross">✝</span>
              <span className="bible-lines"></span>
              <span className="bible-lines"></span>
              <span className="bible-lines short"></span>
            </div>
            <div className="bible-page bible-right">
              <span className="bible-page-heading">HOLY BIBLE</span>
              <span className="bible-lines"></span>
              <span className="bible-lines"></span>
              <span className="bible-lines short"></span>
            </div>
            <div className="bible-spine"></div>
          </div>
          <div className="bible-art-shadow"></div>
        </div>
      </section>

      <section className="intro-section">
        <span className="section-eyebrow">DAILY MASS READINGS</span>
        <h2>இன்றைய திருப்பலி வாசகங்கள்</h2>
        <p>
          திருவிவிலியத்தின் இறைவார்த்தைகள் நமது அன்றாட
          வாழ்விற்கு வழிகாட்டியாக இருக்கட்டும்.
        </p>
      </section>

      <main className="readings-section" id="readings">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {isToday ? "TODAY'S LITURGY" : "SELECTED DAY'S LITURGY"}
            </span>

            <h2>
              {isToday ? 'இன்றைய வாசகங்கள்' : 'தேர்ந்தெடுத்த நாள் வாசகங்கள்'}
            </h2>

            <p>{formatTamilDate(selectedDate)}</p>
          </div>

          <span className="cross-decoration">✝</span>
        </div>

        {loading && (
          <div className="loading-message">
            <div className="loader"></div>
            <p>இறைவார்த்தைகளைப் பெறுகிறோம்...</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-message">
            <h3>வாசகங்களைப் பெற முடியவில்லை</h3>
            <p>{error}</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => setReloadKey(value => value + 1)}
            >
              மீண்டும் முயற்சிக்கவும்
            </button>
          </div>
        )}

        {!loading && !error && reading && (
          <>
            {liturgicalDay && (
              <div className="liturgical-day">
                <span>✝</span>
                {displayLiturgicalDay}
              </div>
            )}

            <div className="readings-grid">
              {visibleReadings.map((item, index) => (
                <article className="reading-card" key={item.title}>
                  <div className="reading-card-top">
                    <span className="reading-icon">{item.icon}</span>
                    <span className="reading-number">{String(index + 1).padStart(2, '0')}</span>
                  </div>

                  <span className="reading-subtitle">
                    {item.subtitle}
                  </span>

                  <h3>{item.title}</h3>

                  {item.reference && (
                    <p className="reading-reference">
                      {item.reference}
                    </p>
                  )}

                  {item.text && (
                    <div className="reading-full-text">
                      {item.text}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {readings.length === 0 && (
              <div className="empty-message">
                இந்த நாளுக்கான வாசகங்கள் கிடைக்கவில்லை.
              </div>
            )}

            {sourceUrl && (
              <div className="source-link">
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  மூல வாசகங்களைப் பார்க்க ↗
                </a>
              </div>
            )}

            <div className="reading-day-navigation">
              <button
                type="button"
                disabled={selectedDate <= '1900-01-01'}
                onClick={() => selectDate(changeDate(selectedDate, -1))}
              >
                ← முந்தைய நாள்
              </button>

              <button
                type="button"
                disabled={isToday}
                onClick={() => selectDate(changeDate(selectedDate, 1))}
              >
                அடுத்த நாள் →
              </button>

              {!isToday && (
                <button
                  type="button"
                  onClick={() => selectDate(today)}
                >
                  இன்று
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <section className="reflection-section">
        <span className="section-eyebrow">A WORD TO REMEMBER</span>
        <h2>இறைவார்த்தை நம் வாழ்வை மாற்றட்டும்</h2>
        <p>
          உமது வார்த்தை என் காலடிக்கு விளக்கும்,
          என் பாதைக்கு ஒளியுமாயிருக்கிறது.
        </p>
        <span className="bible-reference">திருப்பாடல்கள் 119:105</span>
      </section>

      <section className="archive-section" id="archive">
        <span className="section-eyebrow">READING ARCHIVE</span>
        <h2>திருப்பலி வாசகங்கள் காப்பகம்</h2>
        <p>தேதியைத் தேர்ந்தெடுத்து அந்த நாளின் வாசகங்களைப் படிக்கலாம்.</p>

        <div className="archive-date-picker">
          <label htmlFor="archive-date">தேதியைத் தேர்ந்தெடுக்கவும்</label>

          <input
            id="archive-date"
            type="date"
            value={selectedDate}
            max={today}
            onChange={event => selectDate(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={goToReadings}
        >
          வாசகங்களைப் பார்க்க →
        </button>
      </section>

      <section className="about-section" id="about">
        <span className="section-eyebrow">ABOUT DAILYWORD</span>
        <h2>எங்களைப் பற்றி</h2>
        <p>
          DailyWord என்பது தினசரி கத்தோலிக்க திருப்பலி
          வாசகங்களைத் தமிழில் எளிதாக அணுக உதவும் ஒரு தளம்.
          இறைவார்த்தையை தினமும் வாசித்து வாழ்வில் கடைப்பிடிப்போம்.
        </p>
      </section>

      <footer className="site-footer">
        <div className="footer-logo">✝ DailyWord</div>
        <p>தினமும் இறைவார்த்தையில் வளர்வோம்</p>
        <small>© {new Date().getFullYear()} DailyWord. All rights reserved.</small>
      </footer>

    </div>
  )
}

export default App





