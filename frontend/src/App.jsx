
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
            `à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà¯†à®± à®®à¯à®Ÿà®¿à®¯à®µà®¿à®²à¯à®²à¯ˆ. (${response.status})`
          )
        }

        const data = await response.json()
        setReading(data)

      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Reading API error:', err)
          setError(err.message || 'à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà¯†à®±à¯à®µà®¤à®¿à®²à¯ à®ªà®¿à®´à¯ˆ à®à®±à¯à®ªà®Ÿà¯à®Ÿà®¤à¯.')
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
        AW01: 'à®®à¯à®¤à®²à¯',
        AW02: 'à®‡à®°à®£à¯à®Ÿà®¾à®®à¯',
        AW03: 'à®®à¯‚à®©à¯à®±à®¾à®®à¯',
        AW04: 'à®¨à®¾à®©à¯à®•à®¾à®®à¯',
      }

      const days = {
        Sun: 'à®žà®¾à®¯à®¿à®±à¯',
        Mon: 'à®¤à®¿à®™à¯à®•à®³à¯',
        Tue: 'à®šà¯†à®µà¯à®µà®¾à®¯à¯',
        Wed: 'à®ªà¯à®¤à®©à¯',
        Thu: 'à®µà®¿à®¯à®¾à®´à®©à¯',
        Fri: 'à®µà¯†à®³à¯à®³à®¿',
        Sat: 'à®šà®©à®¿',
      }

      return `à®¤à®¿à®°à¯à®µà®°à¯à®•à¯ˆà®•à¯ à®•à®¾à®²à®®à¯ â€“ ${weeks[adventMatch[1]]} à®µà®¾à®°à®®à¯, ${days[adventMatch[3]]}`
    }

    const specialMatch = /^AW05-Dec(\d{2})$/.exec(value)

    if (specialMatch) {
      return `à®¤à®¿à®°à¯à®µà®°à¯à®•à¯ˆà®•à¯ à®•à®¾à®²à®®à¯ â€“ à®Ÿà®¿à®šà®®à¯à®ªà®°à¯ ${Number(specialMatch[1])}`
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
      title: 'à®®à¯à®¤à®²à¯ à®µà®¾à®šà®•à®®à¯',
      subtitle: 'FIRST READING',
      reference: firstReading,
      text: firstReadingText,
      icon: 'ðŸ“–',
    },
    {
      number: '02',
      title: 'à®ªà®¤à®¿à®²à¯à®°à¯ˆà®ªà¯ à®ªà®¾à®Ÿà®²à¯',
      subtitle: 'RESPONSORIAL PSALM',
      reference: psalm,
      text: psalmText,
      icon: 'ðŸŽµ',
    },
    {
      number: '03',
      title: 'à®¨à®±à¯à®šà¯†à®¯à¯à®¤à®¿à®•à¯à®•à¯ à®®à¯à®©à¯ à®µà®¾à®´à¯à®¤à¯à®¤à¯Šà®²à®¿',
      subtitle: 'GOSPEL ACCLAMATION',
      reference: null,
      text: preGospelText,
      icon: 'âœ¨',
    },
    {
      number: '04',
      title: 'à®¨à®±à¯à®šà¯†à®¯à¯à®¤à®¿ à®µà®¾à®šà®•à®®à¯',
      subtitle: 'GOSPEL',
      reference: gospel,
      text: gospelText,
      icon: 'âœï¸',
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
          <span className="logo-icon">âœ</span>
          <span>
            <strong>DailyWord</strong>
            <small>à®¤à®¿à®©à®šà®°à®¿ à®¤à®¿à®°à¯à®ªà¯à®ªà®²à®¿ à®µà®¾à®šà®•à®™à¯à®•à®³à¯</small>
          </span>
        </a>

        <nav className="main-nav">
          <a href="#home">à®®à¯à®•à®ªà¯à®ªà¯</a>
          <a href="#readings">à®¤à®¿à®°à¯à®ªà¯à®ªà®²à®¿ à®µà®¾à®šà®•à®™à¯à®•à®³à¯</a>
          <a href="#archive">à®•à®¾à®ªà¯à®ªà®•à®®à¯</a>
          <a href="#about">à®Žà®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®±à¯à®±à®¿</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">GOD'S WORD Â· EVERY DAY</span>

          <h1>
            à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆ
            <br />
            <span>à®¨à®®à¯ à®µà®¾à®´à¯à®µà®¿à®©à¯ à®’à®³à®¿</span>
          </h1>

          <p>
            à®’à®µà¯à®µà¯Šà®°à¯ à®¨à®¾à®³à¯à®®à¯ à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆà®¯à¯ˆ à®µà®¾à®šà®¿à®¤à¯à®¤à¯,
            à®‡à®±à¯ˆà®µà®©à®¿à®©à¯ à®…à®©à¯à®ªà®¿à®²à¯ à®µà®³à®°à¯à®µà¯‹à®®à¯.
          </p>

          <div className="hero-date">
            <span>à®‡à®©à¯à®±à¯ˆà®¯ à®¤à¯‡à®¤à®¿</span>
            <strong>{formatTamilDate(today)}</strong>
          </div>

          <a href="#readings" className="primary-button">
            à®‡à®©à¯à®±à¯ˆà®¯ à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®Ÿà®¿à®•à¯à®•
            <span> â†’</span>
          </a>
        </div>
        <div className="hero-bible-art" aria-hidden="true">
          <div className="bible-glow"></div>
          <div className="open-bible">
            <div className="bible-page bible-left">
              <span className="bible-page-cross">âœ</span>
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
        <h2>à®‡à®©à¯à®±à¯ˆà®¯ à®¤à®¿à®°à¯à®ªà¯à®ªà®²à®¿ à®µà®¾à®šà®•à®™à¯à®•à®³à¯</h2>
        <p>
          à®¤à®¿à®°à¯à®µà®¿à®µà®¿à®²à®¿à®¯à®¤à¯à®¤à®¿à®©à¯ à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆà®•à®³à¯ à®¨à®®à®¤à¯ à®…à®©à¯à®±à®¾à®Ÿ
          à®µà®¾à®´à¯à®µà®¿à®±à¯à®•à¯ à®µà®´à®¿à®•à®¾à®Ÿà¯à®Ÿà®¿à®¯à®¾à®• à®‡à®°à¯à®•à¯à®•à®Ÿà¯à®Ÿà¯à®®à¯.
        </p>
      </section>

      <main className="readings-section" id="readings">

        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {isToday ? "TODAY'S LITURGY" : "SELECTED DAY'S LITURGY"}
            </span>

            <h2>
              {isToday ? 'à®‡à®©à¯à®±à¯ˆà®¯ à®µà®¾à®šà®•à®™à¯à®•à®³à¯' : 'à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®¤à¯à®¤ à®¨à®¾à®³à¯ à®µà®¾à®šà®•à®™à¯à®•à®³à¯'}
            </h2>

            <p>{formatTamilDate(selectedDate)}</p>
          </div>

          <span className="cross-decoration">âœ</span>
        </div>

        {loading && (
          <div className="loading-message">
            <div className="loader"></div>
            <p>à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆà®•à®³à¯ˆà®ªà¯ à®ªà¯†à®±à¯à®•à®¿à®±à¯‹à®®à¯...</p>
          </div>
        )}

        {!loading && error && (
          <div className="error-message">
            <h3>à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà¯†à®± à®®à¯à®Ÿà®¿à®¯à®µà®¿à®²à¯à®²à¯ˆ</h3>
            <p>{error}</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => setReloadKey(value => value + 1)}
            >
              à®®à¯€à®£à¯à®Ÿà¯à®®à¯ à®®à¯à®¯à®±à¯à®šà®¿à®•à¯à®•à®µà¯à®®à¯
            </button>
          </div>
        )}

        {!loading && !error && reading && (
          <>
            {liturgicalDay && (
              <div className="liturgical-day">
                <span>âœ</span>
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
                à®‡à®¨à¯à®¤ à®¨à®¾à®³à¯à®•à¯à®•à®¾à®© à®µà®¾à®šà®•à®™à¯à®•à®³à¯ à®•à®¿à®Ÿà¯ˆà®•à¯à®•à®µà®¿à®²à¯à®²à¯ˆ.
              </div>
            )}

            {sourceUrl && (
              <div className="source-link">
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  à®®à¯‚à®² à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®¾à®°à¯à®•à¯à®• â†—
                </a>
              </div>
            )}

            <div className="reading-day-navigation">
              <button
                type="button"
                disabled={selectedDate <= '1900-01-01'}
                onClick={() => selectDate(changeDate(selectedDate, -1))}
              >
                â† à®®à¯à®¨à¯à®¤à¯ˆà®¯ à®¨à®¾à®³à¯
              </button>

              <button
                type="button"
                disabled={isToday}
                onClick={() => selectDate(changeDate(selectedDate, 1))}
              >
                à®…à®Ÿà¯à®¤à¯à®¤ à®¨à®¾à®³à¯ â†’
              </button>

              {!isToday && (
                <button
                  type="button"
                  onClick={() => selectDate(today)}
                >
                  à®‡à®©à¯à®±à¯
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <section className="reflection-section">
        <span className="section-eyebrow">A WORD TO REMEMBER</span>
        <h2>à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆ à®¨à®®à¯ à®µà®¾à®´à¯à®µà¯ˆ à®®à®¾à®±à¯à®±à®Ÿà¯à®Ÿà¯à®®à¯</h2>
        <p>
          à®‰à®®à®¤à¯ à®µà®¾à®°à¯à®¤à¯à®¤à¯ˆ à®Žà®©à¯ à®•à®¾à®²à®Ÿà®¿à®•à¯à®•à¯ à®µà®¿à®³à®•à¯à®•à¯à®®à¯,
          à®Žà®©à¯ à®ªà®¾à®¤à¯ˆà®•à¯à®•à¯ à®’à®³à®¿à®¯à¯à®®à®¾à®¯à®¿à®°à¯à®•à¯à®•à®¿à®±à®¤à¯.
        </p>
        <span className="bible-reference">à®¤à®¿à®°à¯à®ªà¯à®ªà®¾à®Ÿà®²à¯à®•à®³à¯ 119:105</span>
      </section>

      <section className="archive-section" id="archive">
        <span className="section-eyebrow">READING ARCHIVE</span>
        <h2>à®¤à®¿à®°à¯à®ªà¯à®ªà®²à®¿ à®µà®¾à®šà®•à®™à¯à®•à®³à¯ à®•à®¾à®ªà¯à®ªà®•à®®à¯</h2>
        <p>à®¤à¯‡à®¤à®¿à®¯à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®¤à¯à®¤à¯ à®…à®¨à¯à®¤ à®¨à®¾à®³à®¿à®©à¯ à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®Ÿà®¿à®•à¯à®•à®²à®¾à®®à¯.</p>

        <div className="archive-date-picker">
          <label htmlFor="archive-date">à®¤à¯‡à®¤à®¿à®¯à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®•à¯à®•à®µà¯à®®à¯</label>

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
          à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®¾à®°à¯à®•à¯à®• â†’
        </button>
      </section>

      <section className="about-section" id="about">
        <span className="section-eyebrow">ABOUT DAILYWORD</span>
        <h2>à®Žà®™à¯à®•à®³à¯ˆà®ªà¯ à®ªà®±à¯à®±à®¿</h2>
        <p>
          DailyWord à®Žà®©à¯à®ªà®¤à¯ à®¤à®¿à®©à®šà®°à®¿ à®•à®¤à¯à®¤à¯‹à®²à®¿à®•à¯à®• à®¤à®¿à®°à¯à®ªà¯à®ªà®²à®¿
          à®µà®¾à®šà®•à®™à¯à®•à®³à¯ˆà®¤à¯ à®¤à®®à®¿à®´à®¿à®²à¯ à®Žà®³à®¿à®¤à®¾à®• à®…à®£à¯à®• à®‰à®¤à®µà¯à®®à¯ à®’à®°à¯ à®¤à®³à®®à¯.
          à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆà®¯à¯ˆ à®¤à®¿à®©à®®à¯à®®à¯ à®µà®¾à®šà®¿à®¤à¯à®¤à¯ à®µà®¾à®´à¯à®µà®¿à®²à¯ à®•à®Ÿà¯ˆà®ªà¯à®ªà®¿à®Ÿà®¿à®ªà¯à®ªà¯‹à®®à¯.
        </p>
      </section>

      <footer className="site-footer">
        <div className="footer-logo">âœ DailyWord</div>
        <p>à®¤à®¿à®©à®®à¯à®®à¯ à®‡à®±à¯ˆà®µà®¾à®°à¯à®¤à¯à®¤à¯ˆà®¯à®¿à®²à¯ à®µà®³à®°à¯à®µà¯‹à®®à¯</p>
        <small>Â© {new Date().getFullYear()} DailyWord. All rights reserved.</small>
      </footer>

    </div>
  )
}

export default App





