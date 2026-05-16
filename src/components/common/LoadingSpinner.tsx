// src/components/common/LoadingSpinner.tsx
const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-gray-200"></div>
        <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin absolute top-0 left-0"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl">🚚</span>
        </div>
      </div>
    </div>
  )
}

export default LoadingSpinner