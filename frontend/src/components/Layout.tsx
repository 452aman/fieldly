import { Bot, ClipboardList, LayoutDashboard, LogOut, Users, UsersRound } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api } from '../store/api'
import { clear } from '../store/auth'
import type { User } from '../types'
import Logo from './Logo'

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm transition ${isActive ? 'bg-ink text-white shadow-md' : 'glass text-ink hover:bg-white/90'}`

export default function Layout({ user }: { user: User }) {
  const dispatch = useDispatch()
  const logout = () => { dispatch(clear()); dispatch(api.util.resetApiState()) }
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/50 bg-white/40 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link to="/" aria-label="Fieldly home" className="flex items-center gap-2.5"><Logo className="h-9 w-9" /><span className="font-display text-2xl text-ink">Fieldly</span></Link>
          <nav className="flex gap-2 overflow-x-auto">
            <NavLink to="/" end className={cls}><LayoutDashboard size={15} />Today</NavLink>
            <NavLink to="/hcps" className={cls}><Users size={15} />Doctors</NavLink>
            <NavLink to="/interactions" className={cls}><ClipboardList size={15} />Visits</NavLink>
            <NavLink to="/assistant" className={cls}><Bot size={15} />Assistant</NavLink>
            {user.role === 'manager' && <NavLink to="/team" className={cls}><UsersRound size={15} />Team</NavLink>}
          </nav>
          <div className="glass flex shrink-0 items-center gap-1 rounded-xl py-1 pl-4 pr-1 text-sm text-ink"><span className="hidden sm:inline">{user.name}</span>
            <button onClick={logout} className="rounded-lg p-2 hover:bg-white/80" aria-label="Log out"><LogOut size={16} /></button></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28"><Outlet /></main>
    </div>
  )
}
