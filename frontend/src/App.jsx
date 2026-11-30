
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const WIDGET = 'dailyword-authorized-tamil-widget'

const today = () =>
  new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  })

const displayDate = (date) =>
  new Intl.DateTimeFormat('ta-IN', {
    dateStyle: 'full',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(`${date}T12:00:00`))

// OFFICIAL CATHOLIC GALLERY WIDGET
function Widget() {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (document.getElementById(WIDGET)) return

    const script = document.createElement('script')
    script.id = WIDGET
    script.async = true
    script.src =
      'https://cdn1.catholicgallery.org/wp-content/uploads/widgets/rich-card/cg_mrc_widget_tam.js'

    script.onerror = () => setFailed(true)
    document.body.appendChild(script)

    return () => {
      // Keep the official script loaded for the widget.
    }
  }, [])

  return failed ? (
    <p className="notice error">
      அங்கீகரிக்கப்பட்ட வாசக சேவை இப்போது கிடைக்கவில்லை.
      பின்னர் மீண்டும் முயற்சிக்கவும்.
    </p>
  ) : (
    <div className="widget-wrap">
      <div className="cg_mrc_widget_tam" />
    </div>
  )
}

// ANIMATED HOLY BIBLE
function AnimatedBible() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="rays" />
      <div className="cross">✝</div>

      <div className="book">
        <div className="book-pages">
          <span>✝</span>
          <small>THE WORD OF GOD</small>
        </div>

        <div className="book-cover">
          <small>THE HOLY</small>
          <strong>BIBLE</strong>
          <em>✝</em>
          <small>THE WORD OF GOD</small>
        </div>
      </div>

      <span className="bible-star star-one">✦</span>
      <span className="bible-star star-two">✧</span>
      <span className="bible-star star-three">✦</span>

      <div className="bible-caption">
        ✦ WALK IN HIS LIGHT
      </div>
    </div>
  )
}

// MAIN APPLICATION
function App() {
  const [date, setDate] = useState(today())
  const [reading, setReading] = useState(null)
  const [state, setState] = useState('loading')

  const [archive, setArchive] = useState([])
  const [year, setYear] = useState(new Date().getFullYear())

  const [menu, setMenu] = useState(false)

  // FETCH DAILY READINGS
  useEffect(() => {
    const controller = new AbortController()

    setReading(null)
    setState('loading')

    fetch(`${API}/readings/${date}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (response.status === 404) throw 404
        if (!response.ok) throw new Error('Reading API failed')
        return response.json()
      })
      .then((data) => {
        setReading(data)
        setState('ready')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState(error === 404 ? 'unavailable' : 'error')
      })

    return () => controller.abort()
  }, [date])

  // FETCH YEARLY ARCHIVE
  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API}/readings/archive/${year}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) return []
        return response.json()
      })
      .then((data) => setArchive(data))
      .catch((error) => {
        if (error.name !== 'AbortError') setArchive([])
      })

    return () => controller.abort()
  }, [year])

  // GROUP ARCHIVE BY MONTH
  const grouped = useMemo(() => {
    return archive.reduce((all, item) => {
      const month = new Intl.DateTimeFormat('ta-IN', {
        month: 'long',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(`${item.date}T12:00:00`))

      if (!all[month]) all[month] = []
      all[month].push(item)

      return all
    }, {})
  }, [archive])

  // SELECT DATE
  const choose = (selectedDate) => {
    if (!selectedDate || selectedDate > today()) return

    setReading(null)
    setState('loading')
    setDate(selectedDate)
    setMenu(false)

    document
      .querySelector('#readings')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  // PREVIOUS / NEXT DATE
  const shiftDate = (amount) => {
    const next = new Date(`${date}T12:00:00`)
    next.setDate(next.getDate() + amount)

    const iso = next.toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    })

    if (iso <= today()) choose(iso)
  }

  const close = () => setMenu(false)
  const isToday = date === today()

  const navigation = [
    ['Home', 'home'],
    ['Daily Verse', 'verse'],
    ['Mass Readings', 'readings'],
    ['Archive', 'archive'],
    ['About', 'about'],
    ['Developer', 'developer'],
    ['Contact', 'contact'],
  ]

  return (
    <div className="app">

      {/* PREMIUM HEADER */}
      <header className="dw-header">
        <a className="dw-brand" href="#home" onClick={close}>
          <span className="dw-brand-icon">✝</span>

          <span className="dw-brand-text">
            <strong>DailyWord</strong>
            <small>GOD'S WORD EVERY DAY</small>
          </span>
        </a>

        <button
          type="button"
          className="dw-menu-toggle"
          onClick={() => setMenu((open) => !open)}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
        >
          {menu ? '✕' : '☰'}
        </button>

        <nav className={menu ? 'dw-nav dw-nav-open' : 'dw-nav'}>
          {navigation.map(([label, id]) => (
            <a href={`#${id}`} onClick={close} key={id}>
              {label}
            </a>
          ))}

          <a
            className="dw-mobile-cta"
            href="#readings"
            onClick={close}
          >
            Today's Readings →
          </a>
        </nav>

        <a className="dw-header-cta" href="#readings">
          Today's Readings <span>→</span>
        </a>
      </header>

      <main id="home">

        {/* HERO SECTION */}
        <section className="hero">
          <div>
            <p className="eyebrow">
              ✦ TAMIL CATHOLIC DAILY COMPANION
            </p>

            <h1>
              GOD'S WORD
              <br />
              <i>EVERY DAY</i>
            </h1>

            <h2>
              இறைவார்த்தையோடு உங்கள் நாளைத் தொடங்குங்கள்
            </h2>

            <p>
              தமிழ் கத்தோலிக்க திருப்பலி வாசகங்களையும்
              இறைச்சிந்தனையையும் ஒவ்வொரு நாளும்
              அமைதியாக வாசிக்க ஒரு இடம்.
            </p>

            <time>{displayDate(today())}</time>

            <a className="gold" href="#readings">
              Read Today's Readings
              <span>→</span>
            </a>
          </div>

          <AnimatedBible />
        </section>

        {/* TRUST STRIP */}
        <section className="trust">
          <span>✝ Official-source-first</span>
          <span>✦ Tamil typography</span>
          <span>◷ Daily liturgical rhythm</span>
        </section>

        {/* MASS READINGS */}
        <section id="readings" className="readings">
          <p className="eyebrow">MASS READINGS</p>
          <h2>{displayDate(date)}</h2>

          <div className="picker">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="Previous day"
            >
              ←
            </button>

            <label>
              தேதியைத் தேர்ந்தெடுக்கவும்
              <input
                type="date"
                max={today()}
                value={date}
                onChange={(e) => choose(e.target.value)}
              />
            </label>

            <button
              type="button"
              disabled={isToday}
              onClick={() => shiftDate(1)}
              aria-label="Next day"
            >
              →
            </button>

            <button type="button" onClick={() => choose(today())}>
              இன்றைக்கு திரும்புக
            </button>
          </div>

          {state === 'loading' && (
            <p className="notice">வாசகங்கள் ஏற்றப்படுகின்றன…</p>
          )}

          {state === 'ready' && reading && (
            <article className="licensed">
              <p className="source">
                அங்கீகரிக்கப்பட்ட உள்ளடக்கம் · {reading.sourceName}
              </p>

              <h3>{reading.title || 'திருப்பலி வாசகங்கள்'}</h3>

              {reading.sections?.map((section) => (
                <section
                  className="reading"
                  key={`${section.type}-${section.reference}`}
                >
                  <p>{section.type}</p>
                  <h4>{section.reference}</h4>
                  <div>{section.content}</div>
                </section>
              ))}

              <small>உரிமம்/மூலம்: {reading.sourceUrl}</small>
            </article>
          )}

          {state === 'unavailable' && (
            <div className="notice">
              <strong>
                இந்தத் தேதிக்கான உரிமம் பெற்ற முழு உரை
                இன்னும் DailyWord சேமிப்பகத்தில் இல்லை.
              </strong>
              <br />
              அங்கீகரிக்கப்பட்ட வழங்குநரிடம் இருந்து
              உரிமம் கிடைக்கும் வரை உள்ளடக்கம் காட்டப்படாது.
            </div>
          )}

          {state === 'error' && (
            <p className="notice error">
              சேவையகத்தை அணுக முடியவில்லை.
              பின்னர் மீண்டும் முயற்சிக்கவும்.
            </p>
          )}

          <div className="official">
            <p className="eyebrow">OFFICIAL LIVE GUIDE</p>

            <h3>
              Catholic Gallery திருப்பலி வாசக வழிகாட்டி
            </h3>

            <p>
              இந்த அதிகாரப்பூர்வ widget தனக்குள்ள
              முந்தைய/அடுத்த நாள் வழிசெலுத்தலையும்
              மூலக் குறிப்பையும் காப்பாற்றுகிறது.
            </p>

            <Widget />
          </div>
        </section>

        {/* DAILY VERSE */}
        <section id="verse" className="verse">
          <p className="eyebrow">DAILY BIBLE VERSE</p>
          <h2>இன்றைய இறைவசனம்</h2>

          <p>
            தினசரி வசனம் மற்றும் சிந்தனை,
            உரிமம் பெற்ற தமிழ் வேதாகம வழங்குநர்
            இணைக்கப்பட்ட பிறகு இங்கு தோன்றும்.
          </p>

          <a className="outline" href="#about">
            எங்கள் உள்ளடக்கக் கொள்கை
          </a>
        </section>

        {/* READING ARCHIVE */}
        <section id="archive" className="archive">
          <p className="eyebrow">READING ARCHIVE</p>
          <h2>வாசகக் காப்பகம்</h2>

          <div className="years">
            {[2026, 2027, new Date().getFullYear()]
              .filter((value, index, array) =>
                array.indexOf(value) === index
              )
              .map((selectedYear) => (
                <button
                  className={year === selectedYear ? 'active' : ''}
                  onClick={() => setYear(selectedYear)}
                  key={selectedYear}
                >
                  {selectedYear}
                </button>
              ))}
          </div>

          {Object.keys(grouped).length > 0 ? (
            <div className="months">
              {Object.entries(grouped).map(([month, days]) => (
                <div key={month}>
                  <h3>{month}</h3>

                  {days.map((item) => (
                    <button
                      onClick={() => choose(item.date)}
                      key={item.date}
                    >
                      {new Date(`${item.date}T12:00:00`).getDate()}
                      <small>{item.title || 'வாசகங்கள்'}</small>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <p className="notice">
              இந்த ஆண்டிற்கான உரிமம் பெற்ற
              சேமிக்கப்பட்ட தேதிகள் இன்னும் இல்லை.
            </p>
          )}
        </section>

        {/* ABOUT */}
        <section id="about" className="about">
          <p className="eyebrow">OUR MISSION</p>

          <h2>இறைவார்த்தைக்கு தினசரி இடம்</h2>

          <p>
            DailyWord தமிழ் கத்தோலிக்கர்களுக்காக
            உருவாக்கப்பட்ட அமைதியான வாசிப்பு இடம்.
            வேதாகம உரிமைகளையும் மூலங்களையும் மதித்து,
            அனுமதிக்கப்பட்ட வாசகங்களை மட்டும்
            வழங்குவதே எங்கள் உறுதி.
          </p>
        </section>

        {/* DEVELOPER */}
        <section id="developer" className="verse">
          <p className="eyebrow">THE PERSON BEHIND DAILYWORD</p>

          <h2>About the Developer</h2>

          <p>
            Raja Manickam R · Java Full Stack Developer
            · Chennai, Tamil Nadu
          </p>

          <a
            className="outline"
            href="mailto:rajamanickam4607@gmail.com"
          >
            Contact the developer
          </a>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact">
        <div className="brand">
          <b>✝</b>
          <span>
            DailyWord
            <small>GOD'S WORD EVERY DAY</small>
          </span>
        </div>

        <p>
          © {new Date().getFullYear()} DailyWord ·
          Content is displayed only from authorized sources.
        </p>

        <a href="mailto:hello@dailyword.app">
          hello@dailyword.app
        </a>
      </footer>
    </div>
  )
}

export default App
