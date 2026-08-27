import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { CalendarDays, PlusCircle, Users, List, LogOut } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { usePendingCount } from '../context/PendingCountContext'

const tabs = [
  { label: "Today's", icon: CalendarDays, path: '/admin',         disabled: false, showBadge: false },
  { label: 'Add',     icon: PlusCircle,  path: '/admin/add',      disabled: false, showBadge: false },
  { label: 'All',     icon: List,        path: '/admin/all',      disabled: false, showBadge: true  },
  { label: 'Patients',icon: Users,       path: '/admin/patients', disabled: false, showBadge: false },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pendingCount } = usePendingCount()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/admin/login')
  }

  const isActive = (path: string) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path)

  return (
    <div className="flex flex-col h-[100dvh] bg-[#F0F4F8]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0D5C63] shadow-md shrink-0">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo"
              className="w-8 h-8 object-contain brightness-0 invert"
            />
            <div className="leading-tight">
              <p className="text-white font-heading font-extrabold text-sm">
                Dr. Shadiya's
              </p>
              <p className="text-[#17A2A8] text-[10px] font-bold uppercase tracking-wider">
                Admin Panel
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs font-semibold transition-colors px-3 py-2 rounded-lg hover:bg-white/10 active:scale-95 cursor-pointer min-h-[44px]"
            aria-label="Logout"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom Tab Bar */}
      <nav className="sticky bottom-0 z-40 bg-white border-t border-gray-200 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] shrink-0">
        <div className="grid grid-cols-4">
          {tabs.map(({ label, icon: Icon, path, disabled, showBadge }) => {
            const active = !disabled && isActive(path)
            return (
              <button
                key={path}
                onClick={() => !disabled && navigate(path)}
                disabled={disabled}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[56px] transition-colors cursor-pointer
                  ${disabled
                    ? 'opacity-35 cursor-not-allowed'
                    : active
                    ? 'text-[#0D5C63]'
                    : 'text-gray-400 hover:text-[#17A2A8] active:scale-95'
                  }`}
              >
                <div className="relative">
                  <Icon
                    size={22}
                    strokeWidth={active ? 2.5 : 1.8}
                    className={active ? 'text-[#17A2A8]' : ''}
                  />
                  {showBadge && pendingCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 min-w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-sm border border-white">
                      {pendingCount > 99 ? '99+' : pendingCount}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-bold ${active ? 'text-[#0D5C63]' : ''}`}>
                  {label}
                </span>
                {active && (
                  <span className="absolute bottom-0 w-8 h-0.5 bg-[#17A2A8] rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
