// src/components/layout/Layout.tsx
import { Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useOfflineStore } from '@/store/offlineStore'
import Navbar from './Navbar'
import BottomNav from './BottomNav'

const Layout = () => {
  const { user } = useAuthStore()
  const { isOnline } = useOfflineStore()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {!isOnline && (
        <div className="bg-yellow-50 border-b border-yellow-200 text-yellow-800 text-center py-2 text-sm sticky top-0 z-10">
          <div className="container mx-auto px-4">
            📴 Офлайн-режим · изменения сохранятся локально
          </div>
        </div>
      )}
      
      <main className="container mx-auto px-4 py-6 pb-24 md:pb-6 max-w-7xl">
        <Outlet />
      </main>

      {user?.role === 'driver' && <BottomNav />}
    </div>
  )
}

export default Layout