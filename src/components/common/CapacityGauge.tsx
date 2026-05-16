// src/components/common/CapacityGauge.tsx
import { Package, Weight } from 'lucide-react'

interface CapacityGaugeProps {
  usedWeight: number
  maxWeight: number
  usedVolume: number
  maxVolume: number
}

const CapacityGauge = ({ usedWeight, maxWeight, usedVolume, maxVolume }: CapacityGaugeProps) => {
  const weightPercentage = (usedWeight / maxWeight) * 100
  const volumePercentage = (usedVolume / maxVolume) * 100

  const getColorClass = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span className="flex items-center">
            <Weight className="h-4 w-4 mr-1 text-gray-500" />
            Вес
          </span>
          <span className="font-medium">{usedWeight} / {maxWeight} кг</span>
        </div>
        <div className="progress-bar">
          <div 
            className={`progress-bar-fill ${getColorClass(weightPercentage)}`}
            style={{ width: `${Math.min(weightPercentage, 100)}%` }}
          />
        </div>
      </div>
      
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span className="flex items-center">
            <Package className="h-4 w-4 mr-1 text-gray-500" />
            Объем
          </span>
          <span className="font-medium">{usedVolume.toFixed(1)} / {maxVolume} м³</span>
        </div>
        <div className="progress-bar">
          <div 
            className={`progress-bar-fill ${getColorClass(volumePercentage)}`}
            style={{ width: `${Math.min(volumePercentage, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default CapacityGauge