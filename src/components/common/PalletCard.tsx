// src/components/common/PalletCard.tsx
import { useState } from 'react'
import { Weight, Ruler, ChevronDown, ChevronUp, MapPin } from 'lucide-react'
import { PalletPlace } from '@/types'

interface PalletCardProps {
  pallet: PalletPlace
  onLoad?: (id: string) => void
  onUnload?: (id: string) => void
  showActions?: boolean
  isLoaded?: boolean
}

const PalletCard = ({ pallet, onLoad, onUnload, showActions = true, isLoaded }: PalletCardProps) => {
  const [expanded, setExpanded] = useState(false)
  const loaded = isLoaded !== undefined ? isLoaded : pallet.isLoaded

  const getTypeIcon = () => {
    switch (pallet.type) {
      case 'pallet': return '📦'
      case 'box': return '📭'
      default: return '📄'
    }
  }

  return (
    <div className={`bg-white rounded-lg border-2 transition-all ${
      loaded 
        ? 'border-green-300 bg-green-50/30' 
        : 'border-gray-200 hover:border-primary/50'
    }`}>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{getTypeIcon()}</span>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold">
                  {pallet.type === 'pallet' ? 'Паллет' : pallet.type === 'box' ? 'Коробка' : 'Тюк'}
                  {pallet.baleNumber && ` #${pallet.baleNumber}`}
                </h3>
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-500 mt-1">
                <span className="flex items-center">
                  <Weight className="h-3 w-3 mr-1" />
                  {pallet.weight} кг
                </span>
                <span className="flex items-center">
                  <Ruler className="h-3 w-3 mr-1" />
                  {pallet.volume.toFixed(2)} м³
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 flex items-center">
              <MapPin className="h-3 w-3 mr-1" />
              {pallet.destinationLocationId}
            </span>
            {showActions && (
              <>
                {!loaded && onLoad && (
                  <button
                    onClick={() => onLoad(pallet.id)}
                    className="bg-primary text-white px-3 py-1 rounded text-sm hover:bg-primary-dark"
                  >
                    Загрузить
                  </button>
                )}
                {loaded && onUnload && (
                  <button
                    onClick={() => onUnload(pallet.id)}
                    className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700"
                  >
                    Выгрузить
                  </button>
                )}
              </>
            )}
            {loaded && !showActions && (
              <span className="text-green-600 text-sm font-medium">✓ Загружен</span>
            )}
          </div>
        </div>

        {expanded && pallet.items && pallet.items.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <h4 className="text-sm font-medium mb-2">Содержимое:</h4>
            <div className="space-y-1">
              {pallet.items.map((item, idx) => (
                <div key={idx} className="text-sm text-gray-600 flex justify-between">
                  <span>{item.name}</span>
                  <span>{item.quantity} {item.unit}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PalletCard
