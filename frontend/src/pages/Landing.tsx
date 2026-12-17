import { ArrowRight, Bell, Check, ClipboardList, Mail, MessageSquareText, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate } from 'react-router-dom'
import Logo from '../components/Logo'
import type { RootState } from '../store'
import { useLoginMutation } from '../store/api'
import { setTokens } from '../store/auth'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const flow = [
  { icon: MessageSquareText, title: 'Describe' },
  { icon: Sparkles, title: 'Preview' },
  { icon: Check, title: 'Confirm' },
  { icon: Bell, title: 'Follow up' },
]

/** A window-framed screenshot, the building block of the 3D scene. */
function Frame({ src, alt, className = '', style }: { src: string; alt: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white shadow-[0_50px_80px_-30px_rgba(13,21,51,.5)] ring-1 ring-slate-900/10 ${className}`} style={style}>
      <div className="flex gap-1.5 border-b border-slate-100 bg-slate-50 px-3 py-2"><i className="h-2 w-2 rounded-full bg-slate-300" /><i className="h-2 w-2 rounded-full bg-slate-300" /><i className="h-2 w-2 rounded-full bg-slate-300" /></div>
      <img src={src} alt={alt} className="block w-full" loading="lazy" />
    </div>
  )
}

/** Floating cards at different depths. Moving the mouse tilts the whole scene, so depth reads as real. */
function HeroScene() {
  const [t, setT] = useState({ x: 0, y: 0 })
  const move = (e: React.MouseEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    setT({ x: ((e.clientX - b.left) / b.width - 0.5) * 2, y: ((e.clientY - b.top) / b.height - 0.5) * 2 })
  }
  return (
    <div className="relative mx-auto mt-14 hidden h-[600px] w-full max-w-[1120px] md:block" style={{ perspective: 1700 }} onMouseMove={move} onMouseLeave={() => setT({ x: 0, y: 0 })}>
      <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: `rotateX(${5 - t.y * 4}deg) rotateY(${-11 + t.x * 7}deg)`, transition: 'transform .18s ease-out' }}>
        <div className="absolute bottom-6 left-[12%] right-[12%] h-24 rounded-[50%] bg-teal-300/60 blur-3xl" style={{ transform: 'translateZ(-140px)' }} />
        <Frame src="/shots/today.webp" alt="Fieldly Today view with doctors to visit next and follow-ups" className="absolute left-[13%] top-14 w-[62%]" />
        <div className="absolute -left-[2%] bottom-0 w-[31%]" style={{ transform: 'translateZ(120px) rotateY(10deg)' }}><div className="floaty" style={{ animationDelay: '-2s' }}><Frame src="/shots/assistant.webp" alt="Fieldly assistant proposing a visit log for confirmation" /></div></div>
        <div className="absolute -right-[5%] -top-[3%] w-[33%]" style={{ transform: 'translateZ(170px) rotateY(-12deg)' }}><div className="floaty" style={{ animationDelay: '-4s' }}><Frame src="/shots/doctors.webp" alt="Fieldly doctor list with tiers" /></div></div>
        <div className="absolute left-[10%] top-[34%]" style={{ transform: 'translateZ(230px)' }}><div className="floaty glass flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-ink"><span className="grid h-7 w-7 place-items-center rounded-full bg-teal-500 text-white"><Check size={15} /></span>Visit logged</div></div>
        <div className="absolute bottom-[26%] right-[8%]" style={{ transform: 'translateZ(240px)' }}><div className="floaty glass flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-ink" style={{ animationDelay: '-3s' }}><span className="grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-white"><Bell size={14} /></span>4 follow-ups due</div></div>
        <div className="absolute right-[30%] top-[-1%]" style={{ transform: 'translateZ(200px)' }}><div className="floaty glass grid h-12 w-12 place-items-center rounded-2xl text-base font-extrabold text-violet-600" style={{ animationDelay: '-1s' }}>A</div></div>
      </div>
    </div>
  )
}

/** Accounts as a tilted network: tier A in violet, quiet accounts in amber, visited in teal. */
const NODES: [number, number, number, string][] = [
  [400, 210, 26, '#7c3aed'], [210, 110, 18, '#7c3aed'], [600, 100, 18, '#7c3aed'], [180, 290, 15, '#f59e0b'], [330, 340, 14, '#14b8a6'],
  [520, 330, 16, '#f59e0b'], [680, 250, 15, '#14b8a6'], [110, 200, 10, '#14b8a6'], [720, 130, 11, '#14b8a6'], [470, 60, 11, '#14b8a6'], [300, 40, 10, '#f59e0b'], [740, 340, 10, '#14b8a6'],
]
const LINKS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 10], [2, 8], [2, 9], [5, 11], [6, 11], [1, 9], [3, 4]]

function Network() {
  const path = (a: number, b: number) => `M${NODES[a][0]} ${NODES[a][1]} L${NODES[b][0]} ${NODES[b][1]}`
  return (
    <div className="relative mx-auto mt-10 h-[430px] w-full max-w-[920px]" style={{ perspective: 1300 }} aria-hidden="true">
      <div className="absolute inset-0" style={{ transform: 'rotateX(52deg) rotateZ(-16deg) scale(.96)', transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-[3%] rounded-[36px] border border-teal-200/70 bg-gradient-to-br from-white/80 via-teal-50/60 to-indigo-50/60 shadow-[0_60px_80px_-40px_rgba(25,25,112,.35)]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 820 400" fill="none">
          <defs><linearGradient id="lk" x1="0" x2="1"><stop stopColor="#6366f1" /><stop offset="1" stopColor="#14b8a6" /></linearGradient></defs>
          {LINKS.map(([a, b], i) => <path key={i} d={path(a, b)} stroke="url(#lk)" strokeWidth="2" strokeOpacity=".7" />)}
          {NODES.map(([x, y, r, c], i) => (<g key={i}><circle cx={x} cy={y} r={r * 2.1} fill={c} opacity=".12" /><circle cx={x} cy={y} r={r} fill="#fff" stroke={c} strokeWidth="4" /><circle cx={x} cy={y} r={r * 0.35} fill={c} /></g>))}
          {LINKS.slice(0, 8).map(([a, b], i) => <circle key={`p${i}`} r="4" fill="#0f766e"><animateMotion dur={`${3 + (i % 4) * 0.7}s`} repeatCount="indefinite" path={path(a, b)} /></circle>)}
        </svg>
      </div>
      <div className="absolute left-[8%] top-[10%] hidden sm:block"><div className="floaty glass rounded-2xl px-4 py-3 text-sm"><div className="font-semibold text-ink">Dr. Meera Nair</div><div className="text-xs text-amber-600">94 days since last visit</div></div></div>
      <div className="absolute bottom-[8%] right-[6%] hidden sm:block"><div className="floaty glass rounded-2xl px-4 py-3 text-sm" style={{ animationDelay: '-3s' }}><div className="font-semibold text-ink">Follow-up due</div><div className="text-xs text-teal-700">Send samples, Friday</div></div></div>
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-5 text-xs font-semibold text-slate-600">
        {[['#7c3aed', 'Tier A'], ['#f59e0b', 'Gone quiet'], ['#14b8a6', 'Visited']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{l}</span>)}
      </div>
    </div>
  )
}

export default function Landing() {
  const dispatch = useDispatch()
  const token = useSelector((s: RootState) => s.auth.access)
  const [login, { isLoading }] = useLoginMutation()
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [asked, setAsked] = useState('')
  if (token) return asked ? <Navigate to="/assistant" replace state={{ q: asked }} /> : <Navigate to="/" replace />

  const go = async (question?: string) => {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return
    setError(''); setAsked(question ?? '')
    try {
      const t = await login({ email: DEMO_EMAIL, password: DEMO_PASSWORD }).unwrap()
      dispatch(setTokens({ access: t.access_token, refresh: t.refresh_token }))
    } catch { setError('The demo is waking up. Please try again in a few seconds.'); setAsked('') }
  }

  return (
    <div className="overflow-x-clip">
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-white px-5 py-2.5 shadow-[0_10px_40px_-18px_rgba(25,25,112,0.35)]">
          <Link to="/welcome" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-xl font-bold text-ink">Fieldly</span></Link>
          <nav className="hidden gap-8 text-sm font-medium text-slate-600 md:flex"><a href="#network" className="hover:text-navy-900">Accounts</a><a href="#flow" className="hover:text-navy-900">How it works</a></nav>
          <div className="flex items-center gap-2"><Link to="/login" className="hidden px-3 text-sm font-medium text-slate-600 hover:text-navy-900 sm:block">Sign in</Link>{DEMO_EMAIL && <button className="btn !py-2" onClick={() => go()} disabled={isLoading}>Try the demo</button>}</div>
        </div>
      </header>

      {/* hero: one line of copy, then the product in 3D */}
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-36 text-center">
        <p className="eyebrow">Fieldly</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl leading-[1.1] sm:text-6xl">Log the visit.<br />Know who to see next.</h1>
        <form className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pl-5 shadow-[0_20px_40px_-26px_rgba(25,25,112,.4)]" onSubmit={(e) => { e.preventDefault(); void go(q.trim() || undefined) }}>
          <ClipboardList size={17} className="shrink-0 text-teal-600" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Met Dr. Rao, keen on CardioMax, follow up in a week" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400" />
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-900 text-white transition hover:scale-105 disabled:opacity-50" disabled={isLoading} aria-label="Send"><ArrowRight size={17} /></button>
        </form>
        <p className="mt-3 text-xs text-slate-500">{isLoading ? 'Opening the demo workspace, this can take a few seconds…' : 'Opens a demo workspace. Nothing is saved until you confirm.'}</p>
        {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        <HeroScene />
        <div className="mx-auto mt-10 max-w-sm md:hidden"><Frame src="/shots/today.webp" alt="Fieldly Today view" /></div>
      </section>

      {/* accounts as a 3D network */}
      <section id="network" className="mx-auto max-w-6xl px-5 py-20 text-center">
        <p className="eyebrow">Your accounts</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-3xl sm:text-5xl">Every doctor, one connected view.</h2>
        <Network />
      </section>

      {/* flow */}
      <section id="flow" className="mx-auto max-w-5xl px-5 py-20 text-center">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 text-3xl sm:text-5xl">Four steps. You approve each one.</h2>
        <div className="mt-14 flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-0">
          {flow.map(({ icon: Icon, title }, i) => (
            <div key={title} className="flex flex-1 items-start">
              <div className="flex flex-col items-center md:w-auto md:flex-none">
                <div className="grid h-28 w-28 place-items-center rounded-full" style={{ background: `radial-gradient(circle, ${['#e4e8ff', '#d9f2fb', '#d8f4ec', '#d8f4ec'][i]} 40%, transparent 72%)` }}>
                  <span className={`grid h-16 w-16 place-items-center rounded-full border bg-white ${['border-indigo-200 text-indigo-600', 'border-cyan-200 text-cyan-600', 'border-teal-200 text-teal-600', 'border-teal-200 text-teal-600'][i]}`}><Icon size={26} /></span>
                </div>
                <span className="mt-1 h-3 w-px border-l border-dashed border-teal-400" /><span className="h-2 w-2 rounded-full bg-teal-500" />
                <div className="mt-3 font-display text-lg font-bold text-ink">{title}</div>
              </div>
              {i < flow.length - 1 && <div className="mt-14 hidden h-px flex-1 md:block" style={{ background: 'linear-gradient(90deg,#6366f1,#14b8a6)' }} />}
            </div>))}
        </div>
      </section>

      {/* closing: glass stack + call to action + footer */}
      <section className="relative overflow-hidden px-5 pb-10 pt-24">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-8" style={{ background: 'radial-gradient(70% 70% at 80% 40%, rgba(94,200,170,.38), transparent 70%), radial-gradient(60% 60% at 10% 80%, rgba(94,200,170,.25), transparent 70%)', WebkitMaskImage: 'linear-gradient(transparent, #000 30%)', maskImage: 'linear-gradient(transparent, #000 30%)' }} />
        <div className="relative mx-auto max-w-6xl">
          <div className="mx-auto hidden h-[240px] w-[260px] md:block" style={{ perspective: 900 }} aria-hidden="true">
            {[{ y: 120, c: 'from-teal-500 to-indigo-600' }, { y: 80, c: 'from-cyan-300 to-teal-400' }, { y: 40, c: 'from-white to-teal-100' }].map((s, i) => (
              <div key={i} className="absolute left-[35px] h-[110px] w-[190px]" style={{ top: s.y, transform: 'rotateX(58deg) rotateZ(-38deg)' }}>
                <div className={`floaty h-full w-full rounded-2xl border border-white/80 bg-gradient-to-br ${s.c} shadow-[0_30px_40px_-24px_rgba(25,25,112,.55)]`} style={{ animationDelay: `${-i * 1.3}s` }} />
              </div>))}
          </div>
          <div className="text-center">
            <h2 className="mx-auto max-w-2xl text-3xl sm:text-5xl">Spend the day with doctors, not forms.</h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">{DEMO_EMAIL && <button className="btn px-8 py-3 text-base" onClick={() => go()} disabled={isLoading}>Try the demo</button>}<Link to="/signup" className="btn-ghost px-8 py-3 text-base">Create an account</Link></div>
          </div>
          <footer className="mt-24 grid gap-8 border-b border-slate-200/80 pb-8 sm:grid-cols-[1fr_auto]">
            <div><div className="flex items-center gap-2.5"><Logo className="h-9 w-9" /><span className="font-display text-2xl font-bold text-ink">Fieldly</span></div>
              <a href="mailto:grind.aman452@gmail.com" className="mt-5 flex items-center gap-2 text-sm text-slate-700 hover:text-navy-900"><Mail size={16} />grind.aman452@gmail.com</a></div>
            <div className="flex gap-16 text-sm text-slate-600">
              <div className="space-y-3"><div className="font-bold text-ink">Product</div><a href="#network" className="block hover:text-navy-900">Accounts</a><a href="#flow" className="block hover:text-navy-900">How it works</a></div>
              <div className="space-y-3"><div className="font-bold text-ink">Project</div><a href="https://github.com/452aman/fieldly" target="_blank" rel="noopener" className="block hover:text-navy-900">Source code</a><Link to="/login" className="block hover:text-navy-900">Sign in</Link></div>
            </div>
          </footer>
          <p className="pt-6 text-xs text-slate-500">© 2026 Fieldly. A demo project with synthetic data.</p>
        </div>
      </section>
    </div>
  )
}

