import { Bot, ClipboardList, LayoutDashboard, LogOut, Users, UsersRound } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api } from '../store/api'
import { clear } from '../store/auth'
import type { User } from '../types'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-[#e4f6f2] text-teal-800' : 'text-slate-600 hover:text-navy-900'}`

export default function Layout({ user }: { user: User }) {
  const dispatch = useDispatch()
  const logout = () => { dispatch(clear()); dispatch(api.util.resetApiState()) }
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full bg-white px-5 py-2.5 shadow-[0_10px_40px_-18px_rgba(25,25,112,0.35)]">
          <Link to="/" aria-label="Fieldly home" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-display text-xl font-bold text-ink">Fieldly</span></Link>
          <nav className="flex gap-1 overflow-x-auto">
            <NavLink to="/" end className={cls}><LayoutDashboard size={15} />Today</NavLink>
            <NavLink to="/hcps" className={cls}><Users size={15} />Doctors</NavLink>
            <NavLink to="/interactions" className={cls}><ClipboardList size={15} />Visits</NavLink>
            <NavLink to="/assistant" className={cls}><Bot size={15} />Assistant</NavLink>
            {user.role === 'manager' && <NavLink to="/team" className={cls}><UsersRound size={15} />Team</NavLink>}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-2 text-sm text-slate-600 md:flex"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#e4f6f2] text-xs font-bold text-teal-800">{user.name.slice(0, 1).toUpperCase()}</span>{user.name}</span>
            <button onClick={logout} className="btn !py-2"><LogOut size={15} />Sign out</button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28"><Outlet /></main>
    </div>
  )
}
