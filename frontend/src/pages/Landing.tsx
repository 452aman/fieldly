import { Bot, ClipboardCheck, MapPinned, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate } from 'react-router-dom'
import Logo from '../components/Logo'
import type { RootState } from '../store'
import { useLoginMutation } from '../store/api'
import { setTokens } from '../store/auth'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

const steps = [['Describe', 'Type or paste a visit note'], ['Preview', 'The AI fills in the log for you'], ['Confirm', 'You approve before anything is saved'], ['Follow up', 'Reminders and next visits are planned']]
const features = [
  { icon: Bot, title: 'Log a visit in seconds', text: 'Write the note the way you would text a colleague. The assistant structures it and you edit the preview.' },
  { icon: MapPinned, title: 'Know who to visit next', text: 'Important doctors that have gone quiet are surfaced with a suggested next step.' },
  { icon: ClipboardCheck, title: 'Follow-ups that stick', text: 'Every promise made in a visit becomes a reminder with a due date.' },
  { icon: ShieldCheck, title: 'Nothing saved without a yes', text: 'Every AI action is a proposal. It only becomes a record after you confirm it.' },
]

export default function Landing() {
  const dispatch = useDispatch()
  const token = useSelector((s: RootState) => s.auth.access)
  const [login, { isLoading }] = useLoginMutation()
  const [error, setError] = useState('')
  if (token) return <Navigate to="/" replace />
  const demo = async () => {
    setError('')
    try {
      const t = await login({ email: DEMO_EMAIL!, password: DEMO_PASSWORD! }).unwrap()
      dispatch(setTokens({ access: t.access_token, refresh: t.refresh_token }))
    } catch { setError('The demo is waking up. Please try again in a few seconds.') }
  }
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-30 px-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-2 font-display text-[15px] font-bold text-ink"><Logo />AI-First CRM</div>
          <div className="flex items-center gap-2"><Link to="/login" className="px-3 text-sm font-medium text-slate-600 hover:text-ink">Sign in</Link><Link to="/signup" className="btn">Get started</Link></div>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-5 pb-16 pt-36 text-center">
        <p className="eyebrow">CRM for field reps</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">Log the visit. Know who to see next.</h1>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-500">A CRM that works at the speed of a field day. Notes become structured records, quiet accounts are flagged, and every AI action waits for your approval.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {DEMO_EMAIL && DEMO_PASSWORD && <button className="btn px-7 py-3" onClick={demo} disabled={isLoading}>{isLoading ? 'Opening demo…' : 'Try the live demo'}</button>}
          <Link to="/login" className="btn-ghost px-7 py-3">Sign in</Link>
        </div>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
        <div className="card mx-auto mt-14 max-w-xl p-5 text-left">
          <div className="eyebrow">Quick log</div>
          <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">Met Dr Rao at City Hospital, interested in the new inhaler, send samples by Friday.</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-700">
            <div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">Doctor</div>Dr Rao, City Hospital</div>
            <div className="rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">Sentiment</div>Positive</div>
            <div className="col-span-2 rounded-xl border border-slate-200 p-3"><div className="text-xs text-slate-400">Follow-up</div>Send samples, due Friday</div>
          </div>
          <p className="mt-3 text-xs text-slate-400">Example. You review and edit before saving.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">From a quick note to a planned follow-up.</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-4">{steps.map(([t, d], i) => (
          <li key={t} className="card p-5"><div className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-white">{i + 1}</div>
            <div className="mt-3 font-display font-semibold text-ink">{t}</div><p className="mt-1 text-sm text-slate-500">{d}</p></li>))}</ol>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <p className="eyebrow">Capabilities</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Built around the field rep's day.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">{features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card flex gap-4 p-6"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Icon size={20} /></div>
            <div><div className="font-display font-semibold text-ink">{title}</div><p className="mt-1 text-sm leading-relaxed text-slate-500">{text}</p></div></div>))}</div>
      </section>
      <footer className="mx-auto max-w-5xl px-5 pb-10 pt-6 text-xs text-slate-400">Demo project with synthetic data.</footer>
    </div>
  )
}
