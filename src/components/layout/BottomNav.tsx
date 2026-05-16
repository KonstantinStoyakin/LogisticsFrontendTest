// src/components/layout/BottomNav.tsx
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, User } from 'lucide-react'

const BottomNav = () => {
  const location = useLocation()

  const navItems = [
    { to: '/driver/dashboard', label: 'Рейсы', icon: LayoutDashboard },
    { to: '/driver/profile', label: 'Профиль', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.to

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive ? 'text-primary' : 'text-gray-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav
