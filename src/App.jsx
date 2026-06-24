import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Zap, Globe, ShoppingBag, LayoutDashboard, ChevronDown, Menu, X } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

// ─── CountUp ───────────────────────────────────────────────────────────────
function CountUp({ end, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const start = performance.now()
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1)
          const ease = 1 - Math.pow(1 - p, 3)
          setCount(Math.round(ease * end))
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }
    }, { threshold: 0.5 })
    if (el) observer.observe(el)
    return () => observer.disconnect()
  }, [end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

// ─── BackgroundMockup ──────────────────────────────────────────────────────
function BackgroundMockup() {
  const iframeRef = useRef(null)
  const [visible, setVisible] = useState(true)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    let startTime = null
    let raf

    const tick = (ts) => {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / 14000, 1)
      const eased = 1 - Math.pow(1 - progress, 2)
      try { iframeRef.current?.contentWindow?.scrollTo(0, eased * 3400) } catch {}
      if (progress < 1) { raf = requestAnimationFrame(tick); return }

      setVisible(false)
      setTimeout(() => {
        try { iframeRef.current?.contentWindow?.scrollTo(0, 0) } catch {}
        setVisible(true)
        setCycle(c => c + 1)
      }, 1000)
    }

    const delay = setTimeout(() => { raf = requestAnimationFrame(tick) }, 800)
    return () => { clearTimeout(delay); cancelAnimationFrame(raf) }
  }, [cycle])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <iframe
        ref={iframeRef}
        src="/preview/site.html"
        title="preview"
        className="absolute inset-0 border-0 w-full h-full"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.9s ease',
          transform: 'scale(1.02)',
          filter: 'grayscale(1) brightness(0.32) contrast(0.85)',
        }}
      />
    </div>
  )
}

// ─── Particles ─────────────────────────────────────────────────────────────
function Particles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf
    const particles = []

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }

    class Particle {
      reset() {
        this.x = Math.random() * canvas.width
        this.y = canvas.height + Math.random() * 100
        this.size = Math.random() * 1.5 + 0.4
        this.speed = Math.random() * 0.35 + 0.15
        this.opacity = Math.random() * 0.35 + 0.08
        this.drift = (Math.random() - 0.5) * 0.25
      }
      update() {
        this.y -= this.speed
        this.x += this.drift
        if (this.y < -10) this.reset()
      }
      draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(201,168,76,${this.opacity})`
        ctx.fill()
      }
    }

    resize()
    for (let i = 0; i < 70; i++) {
      const p = new Particle()
      p.reset()
      p.y = Math.random() * canvas.height
      particles.push(p)
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => { p.update(); p.draw() })
      raf = requestAnimationFrame(animate)
    }
    animate()

    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

// ─── Navbar ────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  const links = [
    { label: 'שירותים', href: '#services' },
    { label: 'תהליך',   href: '#process'  },
    { label: 'צרו קשר', href: '#contact'  },
  ]

  return (
    <>
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300
        ${scrolled ? 'bg-[#080C14]/90 backdrop-blur-md border-b border-[#1A2336]' : ''}`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="font-jakarta font-bold text-xl text-white tracking-tight">
            orai<span className="text-[#C9A84C]">.</span>
          </a>
          <div className="hidden md:flex items-center gap-8">
            {links.map(l => (
              <a key={l.href} href={l.href}
                className="font-inter text-sm text-[#5A6A7E] hover:text-white transition-colors duration-200">
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a href="#contact"
              className="hidden md:inline-flex px-5 py-2.5 rounded-lg bg-[#C9A84C] text-[#080C14] font-jakarta font-bold text-sm hover:bg-[#E2C46A] transition-colors duration-200">
              התחל פרויקט
            </a>
            <button onClick={() => setOpen(true)} className="md:hidden text-[#5A6A7E] hover:text-white">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-[60] bg-[#080C14] flex flex-col p-6">
          <div className="flex justify-between items-center mb-12">
            <span className="font-jakarta font-bold text-xl text-white">
              orai<span className="text-[#C9A84C]">.</span>
            </span>
            <button onClick={() => setOpen(false)} className="text-[#5A6A7E]"><X size={22} /></button>
          </div>
          <div className="flex flex-col gap-8">
            {links.map(l => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}
                className="font-jakarta text-3xl font-bold text-white">{l.label}</a>
            ))}
          </div>
          <a href="#contact" onClick={() => setOpen(false)}
            className="mt-auto w-full py-4 rounded-2xl bg-[#C9A84C] text-[#080C14] font-jakarta font-bold text-center text-lg">
            התחל פרויקט
          </a>
        </div>
      )}
    </>
  )
}

// ─── Hero ──────────────────────────────────────────────────────────────────
function Hero() {
  const tagRef  = useRef(null)
  const headRef = useRef(null)
  const subRef  = useRef(null)
  const ctaRef  = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(tagRef.current,  { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo(headRef.current.children, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.2 }, '-=0.2')
      .fromTo(subRef.current,  { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
      .fromTo(ctaRef.current.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12 }, '-=0.3')
  }, [])

  return (
    <section className="relative min-h-[100dvh] flex flex-col items-center justify-center text-center overflow-hidden bg-[#080C14]">
      {/* Dot grid */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: 'radial-gradient(circle, #C9A84C 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <Particles />

      <div className="relative z-10 px-6 max-w-4xl mx-auto">
        <div ref={tagRef} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#C9A84C]/20 bg-[#C9A84C]/5 mb-10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] animate-pulse" />
          <span className="font-mono text-[11px] text-[#C9A84C] tracking-[0.14em]">סוכנות בנייה דיגיטלית</span>
        </div>

        <h1 ref={headRef} className="mb-7 leading-[1.05] tracking-tight">
          <span className="block font-jakarta font-bold text-[clamp(2.8rem,7vw,5rem)] text-white">
            אתרים שמביאים
          </span>
          <span className="block font-cormorant italic font-semibold text-[clamp(3rem,7.5vw,5.4rem)] text-[#C9A84C]">
            לקוחות.
          </span>
        </h1>

        <p ref={subRef} className="font-inter text-base sm:text-lg text-[#A8B8CC] max-w-lg mx-auto mb-10 leading-relaxed">
          בונים חוויות דיגיטליות שממירות מבקרים ללקוחות משלמים —
          מדפי נחיתה ועד חנויות מקצועיות.
        </p>

        <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="#contact"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#C9A84C] text-[#080C14] font-jakarta font-bold text-sm hover:bg-[#E2C46A] transition-all duration-200 hover:-translate-y-0.5">
            התחל פרויקט
          </a>
          <a href="#services"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-[#1E2A3A] text-[#6A7A8E] font-jakarta font-semibold text-sm hover:border-[#C9A84C]/30 hover:text-white transition-all duration-200">
            ראה שירותים
          </a>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#1E2A3A] animate-bounce">
        <ChevronDown size={20} />
      </div>
    </section>
  )
}

// ─── Services ──────────────────────────────────────────────────────────────
const SERVICES = [
  { icon: Zap,             title: 'דפי נחיתה',      desc: 'עמוד אחד, ממוקד, שמביא לפעולה. מעוצב למקסם המרות ולהכניס לידים.' },
  { icon: Globe,           title: 'אתרי עסקים',     desc: 'נוכחות דיגיטלית מלאה — מקצועית, מהירה ומותאמת לכל מסך.' },
  { icon: ShoppingBag,     title: 'חנויות אונליין', desc: 'מכירות 24/7 עם ממשק קנייה חלק שמגדיל את הכנסות העסק.' },
  { icon: LayoutDashboard, title: 'ממשקי ניהול',    desc: 'עדכן את האתר שלך לבד, בלי לדעת קוד — פשוט ואינטואיטיבי.' },
]

function Services() {
  const ref = useRef(null)

  useEffect(() => {
    gsap.fromTo(ref.current.querySelectorAll('.s-card'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 75%' } }
    )
  }, [])

  return (
    <section id="services" ref={ref} className="py-28 bg-[#080C14]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="font-mono text-[11px] text-[#C9A84C] tracking-[0.15em] uppercase">שירותים</span>
          <h2 className="font-jakarta font-bold text-3xl sm:text-4xl text-white mt-3">מה אנחנו בונים</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#1A2336] rounded-2xl overflow-hidden border border-[#1A2336]">
          {SERVICES.map(({ icon: Icon, title, desc }) => (
            <div key={title}
              className="s-card group bg-[#080C14] p-8 hover:bg-[#0C1220] transition-colors duration-300 cursor-default">
              <div className="w-10 h-10 rounded-lg bg-[#C9A84C]/10 flex items-center justify-center mb-5 group-hover:bg-[#C9A84C]/16 transition-colors duration-300">
                <Icon size={17} className="text-[#C9A84C]" strokeWidth={1.8} />
              </div>
              <h3 className="font-jakarta font-bold text-lg text-white mb-2">{title}</h3>
              <p className="font-inter text-sm text-[#4A5A6E] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Process ───────────────────────────────────────────────────────────────
const STEPS = [
  { num: '01', title: 'גילוי',         desc: 'מבינים את העסק, הלקוחות והמטרות שלך לעומק.' },
  { num: '02', title: 'עיצוב ובנייה', desc: 'מעצבים ומפתחים חוויה שמתחברת, משכנעת ומביאה לפעולה.' },
  { num: '03', title: 'השקה',          desc: 'בודקים, מייעלים ומפרסמים — האתר שלך חי תוך שבועיים.' },
]

function Process() {
  const ref = useRef(null)

  useEffect(() => {
    gsap.fromTo(ref.current.querySelectorAll('.step-item'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 75%' } }
    )
  }, [])

  return (
    <section id="process" ref={ref} className="py-28 bg-[#0A0F1A]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="font-mono text-[11px] text-[#C9A84C] tracking-[0.15em] uppercase">תהליך</span>
          <h2 className="font-jakarta font-bold text-3xl sm:text-4xl text-white mt-3">איך זה עובד</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {STEPS.map(({ num, title, desc }) => (
            <div key={num} className="step-item">
              <div className="font-mono text-[4rem] font-bold text-[#141E2E] leading-none mb-4 select-none">{num}</div>
              <div className="w-8 h-[2px] bg-[#C9A84C] mb-5" />
              <h3 className="font-jakarta font-bold text-xl text-white mb-3">{title}</h3>
              <p className="font-inter text-sm text-[#4A5A6E] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Stats ─────────────────────────────────────────────────────────────────
const STATS = [
  { end: 50, suffix: '+',  label: 'פרויקטים הושלמו' },
  { end: 7,  suffix: '↓',  label: 'ימים ממוצע להשקה' },
  { end: 99, suffix: '%',  label: 'שביעות רצון לקוחות' },
]

function Stats() {
  return (
    <section className="py-20 bg-[#080C14] border-y border-[#1A2336]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#1A2336]">
          {STATS.map(({ end, suffix, label }) => (
            <div key={label} className="py-8 sm:py-0 sm:px-12 text-center">
              <div className="font-jakarta font-bold text-4xl sm:text-5xl text-[#C9A84C] mb-2">
                <CountUp end={end} suffix={suffix} />
              </div>
              <div className="font-inter text-sm text-[#4A5A6E]">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Contact ───────────────────────────────────────────────────────────────
function Contact() {
  const [state, setState] = useState('idle')
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const submit = async e => {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch('https://formspree.io/f/xjgqgygo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      })
      setState(res.ok ? 'sent' : 'idle')
    } catch {
      setState('idle')
    }
  }

  const cls = "w-full bg-[#0D1320] border border-[#1A2336] rounded-xl px-4 py-3 font-inter text-sm text-white placeholder-[#2A3A4E] focus:outline-none focus:border-[#C9A84C]/40 transition-colors duration-200"

  return (
    <section id="contact" className="py-28 bg-[#0A0F1A]">
      <div className="max-w-lg mx-auto px-6">
        <div className="text-center mb-12">
          <span className="font-mono text-[11px] text-[#C9A84C] tracking-[0.15em] uppercase">צור קשר</span>
          <h2 className="font-jakarta font-bold text-3xl sm:text-4xl text-white mt-3">מוכן להתחיל?</h2>
          <p className="font-inter text-sm text-[#4A5A6E] mt-3 leading-relaxed">ספר לנו על הפרויקט — נחזור אליך תוך 24 שעות.</p>
        </div>

        {state === 'sent' ? (
          <div className="text-center py-16 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#C9A84C]/10 flex items-center justify-center mx-auto text-[#C9A84C] text-2xl font-bold">✓</div>
            <h3 className="font-jakarta font-bold text-xl text-white">קיבלנו!</h3>
            <p className="font-inter text-sm text-[#4A5A6E]">נחזור אליך תוך 24 שעות.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input className={cls} name="name" placeholder="שם מלא" value={form.name} onChange={handle} required />
              <input className={cls} name="phone" type="tel" placeholder="טלפון" value={form.phone} onChange={handle} />
            </div>
            <input className={cls} name="email" type="email" placeholder="מייל" value={form.email} onChange={handle} required />
            <textarea className={`${cls} resize-none h-28`} name="message" placeholder="ספר לנו על הפרויקט..." value={form.message} onChange={handle} />
            <button type="submit" disabled={state === 'sending'}
              className="w-full py-3.5 rounded-xl bg-[#C9A84C] text-[#080C14] font-jakarta font-bold text-sm hover:bg-[#E2C46A] transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 mt-1">
              {state === 'sending' ? 'שולח...' : 'שלח הודעה'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="py-8 bg-[#080C14] border-t border-[#1A2336]">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="font-jakarta font-bold text-white">orai<span className="text-[#C9A84C]">.</span></span>
        <span className="font-mono text-xs text-[#1E2A3A]">© 2025 orai. כל הזכויות שמורות.</span>
        <a href="mailto:scalemindmedia@gmail.com"
          className="font-mono text-xs text-[#2A3A4E] hover:text-[#C9A84C] transition-colors duration-200">
          scalemindmedia@gmail.com
        </a>
      </div>
    </footer>
  )
}

// ─── App ───────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div dir="rtl" lang="he" className="font-inter overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Process />
        <Stats />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
