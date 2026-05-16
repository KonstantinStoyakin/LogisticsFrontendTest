// src/components/common/CostEstimator.tsx
import { Fuel, DollarSign, MapPin } from 'lucide-react'

interface CostEstimatorProps {
  distance: number
  fuelConsumption: number
  fuelPrice?: number
  tollCost?: number
}

const CostEstimator = ({ 
  distance, 
  fuelConsumption, 
  fuelPrice = 55,
  tollCost = 0
}: CostEstimatorProps) => {
  const fuelConsumed = (distance / 100) * fuelConsumption
  const fuelCost = fuelConsumed * fuelPrice
  const totalCost = fuelCost + tollCost

  return (
    <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4">
      <h3 className="font-semibold mb-3 flex items-center">
        <DollarSign className="h-5 w-5 mr-2 text-primary" />
        Расчет стоимости
      </h3>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="flex items-center">
            <MapPin className="h-4 w-4 mr-1 text-gray-500" />
            Расстояние:
          </span>
          <span className="font-medium">{distance.toFixed(1)} км</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="flex items-center">
            <Fuel className="h-4 w-4 mr-1 text-gray-500" />
            Расход топлива:
          </span>
          <span className="font-medium">{fuelConsumption} л/100км</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span>Потребуется топлива:</span>
          <span className="font-medium">{fuelConsumed.toFixed(1)} л</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span>Топливо (по {fuelPrice} ₽/л):</span>
          <span className="font-medium">{Math.round(fuelCost)} ₽</span>
        </div>
        
        {tollCost > 0 && (
          <div className="flex justify-between text-sm">
            <span>Платные дороги:</span>
            <span className="font-medium">{Math.round(tollCost)} ₽</span>
          </div>
        )}
        
        <div className="border-t border-gray-200 pt-2 mt-2">
          <div className="flex justify-between font-bold">
            <span>Итого:</span>
            <span className="text-primary">{Math.round(totalCost)} ₽</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Стоимость за км: {(totalCost / distance).toFixed(2)} ₽/км
          </div>
        </div>
      </div>
    </div>
  )
}

export default CostEstimator