import { AlertTriangle, CheckCircle2, Lightbulb, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import LogModal from '../components/LogModal'
import { Tile, TierBadge, fmtDate, pct } from '../components/ui'
import { useAtRiskQuery, useDoneFollowupMutation, useFollowupsQuery, useMeQuery, useOverviewQuery } from '../store/api'

const SENT = { positive: '#10b981', neutral: '#94a3b8', negative: '#f43f5e' }
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

export default function Dashboard() {
  const [days, setDays] = useState(90)
  const [logFor, setLogFor] = useState<number | null | undefined>(undefined) // undefined = closed, null = open without a doctor
  const { data: me } = useMeQuery()
  const { data: o } = useOverviewQuery({ days })
  const { data: riskData } = useAtRiskQuery()
  const { data: fuData } = useFollowupsQuery()
  const risk = riskData ?? []
  const fu = fuData ?? []
  const [done] = useDoneFollowupMutation()
  if (!o) return <p className="text-slate-500">Loading…</p>
  const sent = Object.entries(o.by_sentiment).map(([name, value]) => ({ name, value }))
  const due = fu.filter((f) => f.overdue).length
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Today</p><h1 className="mt-1 text-5xl">{greeting()}{me ? `, ${me.name.split(' ')[0]}` : ''}</h1>
          <p className="mt-1 text-sm text-slate-500">{!riskData ? 'Checking your accounts…' : risk.length ? `${Math.min(risk.length, 4)} doctors worth a visit` : 'All important doctors are up to date'}{due ? ` · ${due} overdue follow-up${due > 1 ? 's' : ''}` : ''}</p></div>
        <button className="btn" onClick={() => setLogFor(null)}><Plus size={16} />Log a visit</button>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="card p-6 lg:col-span-3">
          <h2 className="mb-1 flex items-center gap-2 text-2xl"><AlertTriangle size={17} className="text-amber-500" />Visit next</h2>
          <p className="mb-3 text-sm text-slate-500">Important doctors that have gone quiet.</p>
          {!riskData && <p className="py-6 text-center text-sm text-slate-500">Loading…</p>}
          {riskData && risk.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Nothing urgent. Nice work.</p>}
          <ul className="divide-y divide-slate-100">{risk.slice(0, 4).map((r) => (
            <li key={r.hcp_id} className="flex items-start gap-3 py-3.5"><TierBadge t={r.tier} />
              <div className="min-w-0 flex-1"><Link to={`/hcps/${r.hcp_id}`} className="font-medium text-ink hover:underline">{r.name}</Link>
                <div className="text-xs text-slate-500">{r.specialty} · {r.hospital} · {r.days_since == null ? 'never contacted' : `${r.days_since} days since last visit`}</div>
                <div className="mt-1.5 flex gap-1.5 text-xs text-amber-700"><Lightbulb size={12} className="mt-0.5 shrink-0" />{r.suggestion}</div></div>
              <button className="btn-ghost shrink-0 !py-1.5" onClick={() => setLogFor(r.hcp_id)}>Log visit</button></li>))}</ul>
        </section>
        <section className="card p-6 lg:col-span-2">
          <h2 className="mb-1 text-2xl">Follow-ups</h2>
          <p className="mb-3 text-sm text-slate-500">Promises made in visits.</p>
          {!fuData && <p className="py-6 text-center text-sm text-slate-500">Loading…</p>}
          {fuData && fu.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Nothing pending.</p>}
          <ul className="space-y-3">{fu.slice(0, 6).map((f) => (
            <li key={f.id} className="flex items-start gap-2.5 text-sm"><button onClick={() => done({ id: f.id, done: true })} className="mt-0.5 text-slate-300 hover:text-emerald-600" aria-label="Mark done"><CheckCircle2 size={18} /></button>
              <div className="min-w-0 flex-1"><div className="truncate font-medium text-ink">{f.title}</div><div className="text-xs text-slate-500">{f.hcp.name}</div></div>
              <span className={`whitespace-nowrap text-xs ${f.overdue ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{fmtDate(f.due_on)}</span></li>))}</ul>
        </section>
      </div>

      <div className="flex items-center justify-between"><h2 className="text-2xl">Your activity</h2>
        <div className="inline-flex rounded-full bg-slate-100 p-1 text-sm">{[7, 30, 90].map((d) => <button key={d} onClick={() => setDays(d)} className={`rounded-full px-3.5 py-1 font-medium ${days === d ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}>{d}d</button>)}</div></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="Visits logged" value={o.interactions} hint={`last ${days} days`} />
        <Tile label="Doctors reached" value={o.unique_hcps} />
        <Tile label="Tier A coverage" value={pct(o.tier_a_coverage)} hint="contacted in period" />
        <Tile label="Positive visits" value={pct(o.positive_rate)} tone="text-emerald-600" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2"><ResponsiveContainer width="100%" height={220}><AreaChart data={o.series}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f766e" stopOpacity={0.3} /><stop offset="100%" stopColor="#0f766e" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="label" fontSize={11} interval="preserveStartEnd" /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Area dataKey="count" stroke="#0f766e" strokeWidth={2} fill="url(#g)" /></AreaChart></ResponsiveContainer></div>
        <div className="card p-6"><div className="mb-1 text-sm font-semibold">Sentiment</div>
          <ResponsiveContainer width="100%" height={190}><PieChart><Pie data={sent} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80}>{sent.map((s) => <Cell key={s.name} fill={SENT[s.name as keyof typeof SENT]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
      </div>
      {logFor !== undefined && <LogModal hcpId={logFor ?? undefined} onClose={() => setLogFor(undefined)} />}
    </div>
  )
}
