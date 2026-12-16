import { ArrowRight, Bell, ClipboardCheck, ClipboardList, History, MapPinned, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate } from 'react-router-dom'
import Logo from '../components/Logo'
import type { RootState } from '../store'
import { useLoginMutation } from '../store/api'
import { setTokens } from '../store/auth'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const TABS = {
  Log: { placeholder: 'Describe the visit, e.g. met Dr. Rao at Greenfield, keen on CardioMax, follow up in a week.',
    chips: [[ClipboardList, 'Log a visit', 'I met Dr. Rao today at Greenfield. He was keen on CardioMax. Follow up in a week.'], [Bell, 'Add a follow-up', 'Remind me to drop off samples to Dr. Verma in 5 days.'],
      [ClipboardCheck, 'Quick note', 'Visited Dr. Nair at City Care today, discussed the new inhaler, neutral response.']] },
  Ask: { placeholder: 'Ask about your accounts, e.g. which important doctors have I not seen in a while?',
    chips: [[MapPinned, 'Who to visit next', "Which important doctors haven't I seen in a while?"], [Bell, 'Overdue follow-ups', 'What follow-ups are overdue?'],
      [History, 'Doctor history', 'Show my history with Dr. Verma']] },
} as const

const features = [
  { icon: Sparkles, title: 'Log in seconds', text: 'Write the note the way you would text a colleague. The assistant fills in the record and you edit the preview.' },
  { icon: MapPinned, title: 'Know who to see next', text: 'Important doctors who have gone quiet are surfaced with a suggested next step.' },
  { icon: ShieldCheck, title: 'Nothing saved without a yes', text: 'Every AI action is a proposal. It becomes a record only after you confirm it.' },
  { icon: Stethoscope, title: 'Built for the field', text: 'Doctors, tiers, products and follow-ups in one place, for reps and the managers who coach them.' },
]

export default function Landing() {
  const dispatch = useDispatch()
  const token = useSelector((s: RootState) => s.auth.access)
  const [login, { isLoading }] = useLoginMutation()
  const [tab, setTab] = useState<keyof typeof TABS>('Log')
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
    <div>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/50 bg-white/40 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/welcome" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-2xl text-ink">Fieldly</span></Link>
          <nav className="hidden gap-2 sm:flex"><a href="#how" className="btn-ghost !rounded-xl !py-2">How it works</a><a href="#features" className="btn-ghost !rounded-xl !py-2">Features</a></nav>
          <div className="flex items-center gap-2"><Link to="/login" className="btn-ghost !py-2">Sign in</Link>{DEMO_EMAIL && <button className="btn !py-2" onClick={() => go()} disabled={isLoading}>Try the demo</button>}</div>
        </div>
      </header>

      <section className="mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-5 pb-16 pt-36 text-center">
        <h1 className="text-5xl leading-[1.05] sm:text-6xl">Log the visit.<br />Know who to see next.</h1>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-stone-600">A CRM that moves at the speed of a field day. Notes become records, quiet accounts get flagged, and every AI action waits for your approval.</p>

        <div className="mt-12 w-full max-w-xl text-left">
          <div className="inline-flex rounded-t-2xl border border-b-0 border-white/80 bg-white/55 p-1 backdrop-blur-xl">
            {(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-5 py-1.5 text-sm transition ${tab === t ? 'bg-white text-ink shadow-sm' : 'text-stone-500 hover:text-ink'}`}>{t}</button>))}
          </div>
          <form className="glass relative rounded-b-3xl rounded-tr-3xl p-4" onSubmit={(e) => { e.preventDefault(); void go(q.trim() || undefined) }}>
            <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} placeholder={TABS[tab].placeholder}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void go(q.trim() || undefined) } }}
              className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink outline-none placeholder:text-stone-400" />
            <button className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition hover:scale-105" disabled={isLoading} aria-label="Send"><ArrowRight size={18} /></button>
          </form>
          {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
          <p className="mt-2 text-center text-xs text-stone-500">{isLoading ? 'Opening the demo workspace, this can take a few seconds…' : 'Opens a demo workspace with sample doctors. Nothing is saved until you confirm.'}</p>
        </div>

        <div className="mt-6 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
          {TABS[tab].chips.map(([Icon, label, prompt]) => (
            <button key={label} onClick={() => setQ(prompt)} className="chip flex items-center justify-center gap-2 px-3 py-3 text-sm text-ink"><Icon size={16} className="shrink-0 text-stone-600" /><span className="truncate">{label}</span></button>))}
        </div>
      </section>

      <section id="how" className="relative bg-cream px-5 py-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">From a quick note to a planned follow-up.</h2>
          <p className="mt-3 text-stone-500">You stay in control at every step.</p>
        </div>
        <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
          <article className="rounded-3xl border border-lime-900/10 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Log</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">Write the note. The record fills itself in.</h3>
            <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div className="rounded-xl bg-stone-50 px-3 py-2 text-stone-600">Met Dr. Rao, keen on CardioMax. Follow up in a week.</div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div className="rounded-lg border border-stone-200 p-2"><div className="text-stone-400">Doctor</div>Dr. Rao</div><div className="rounded-lg border border-stone-200 p-2"><div className="text-stone-400">Sentiment</div>Positive</div>
                <div className="col-span-2 rounded-lg border border-stone-200 p-2"><div className="text-stone-400">Follow-up</div>In 7 days</div></div>
            </div>
          </article>
          <article className="rounded-3xl border border-lime-900/10 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Plan</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">See which important doctors are going quiet.</h3>
            <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              {[['Dr. Meera Nair', 'Tier A', '93 days'], ['Dr. Neha Kapoor', 'Tier A', '93 days'], ['Dr. Priya Sharma', 'Tier A', '47 days']].map(([n, t, d]) => (
                <div key={n} className="flex items-center gap-2 border-b border-stone-100 py-2.5 last:border-0"><span className="rounded bg-violet-100 px-1.5 text-xs font-bold text-violet-700">{t.slice(-1)}</span><span className="flex-1 truncate text-stone-700">{n}</span><span className="text-xs text-stone-400">{d}</span></div>))}
            </div>
          </article>
          <article className="rounded-3xl border border-lime-900/10 bg-sand p-7">
            <span className="rounded-lg bg-white/80 px-3 py-1 text-sm">Confirm</span>
            <h3 className="mt-5 min-h-[7.5rem] text-3xl leading-tight">Every AI action waits for your yes.</h3>
            <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div className="text-xs text-stone-400">Create follow-up</div>
              <div className="mt-1 text-stone-800">Share clinical trial summary, Dr. Verma</div>
              <div className="mt-3 flex gap-2"><span className="rounded-full bg-ink px-3.5 py-1.5 text-xs text-white">Confirm and save</span><span className="rounded-full border border-stone-200 px-3.5 py-1.5 text-xs text-stone-600">Discard</span></div>
            </div>
          </article>
        </div>
      </section>

      <section id="features" className="relative bg-cream px-5 pb-24">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4 rounded-3xl border border-stone-200/80 bg-white/70 p-7">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sand text-ink"><Icon size={20} /></div>
              <div><h3 className="text-2xl">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-stone-500">{text}</p></div></div>))}
        </div>
      </section>

      <section className="px-5 py-24 text-center">
        <h2 className="mx-auto max-w-xl text-4xl sm:text-5xl">Spend the day with doctors, not with forms.</h2>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">{DEMO_EMAIL && <button className="btn px-8 py-3 text-base" onClick={() => go()} disabled={isLoading}>Try the live demo</button>}<Link to="/signup" className="btn-ghost px-8 py-3 text-base">Create an account</Link></div>
        <p className="mx-auto mt-16 max-w-md text-xs text-stone-500">Demo project with synthetic data.</p>
      </section>
    </div>
  )
}
