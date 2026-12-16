import { Bot, ClipboardList, LayoutDashboard, LogOut, Users, UsersRound } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api } from '../store/api'
import { clear } from '../store/auth'
import type { User } from '../types'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`

export default function Layout({ user }: { user: User }) {
  const dispatch = useDispatch()
  const logout = () => { dispatch(clear()); dispatch(api.util.resetApiState()) }
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-30 px-3">
        <div className="mx-auto flex max-w-5xl items-center gap-3 rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 shadow-[0_8px_30px_-12px_rgba(25,25,112,0.25)] backdrop-blur-xl">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-[15px] font-bold text-ink"><Logo /><span className="hidden lg:inline">AI-First CRM</span></Link>
          <nav className="mx-auto flex gap-1 overflow-x-auto">
            <NavLink to="/" end className={cls}><LayoutDashboard size={15} />Today</NavLink>
            <NavLink to="/hcps" className={cls}><Users size={15} />Doctors</NavLink>
            <NavLink to="/interactions" className={cls}><ClipboardList size={15} />Visits</NavLink>
            <NavLink to="/assistant" className={cls}><Bot size={15} />Assistant</NavLink>
            {user.role === 'manager' && <NavLink to="/team" className={cls}><UsersRound size={15} />Team</NavLink>}
          </nav>
          <div className="flex shrink-0 items-center gap-1 text-sm text-slate-600"><span className="hidden md:inline">{user.name}</span>
            <button onClick={logout} className="rounded-full p-2 hover:bg-slate-100" aria-label="Log out"><LogOut size={16} /></button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24"><Outlet /></main>
    </div>
  )
}
