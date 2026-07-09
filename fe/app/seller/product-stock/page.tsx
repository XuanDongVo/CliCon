import { Card } from '@/components/ui/card'

const stockItems = [
  { id: 1, image: 'Monitor', name: 'Apple Watch Series 4', category: 'Digital Product', price: '$690.00', piece: 63, available: ['Black', 'Gray', 'White'] },
  { id: 2, image: 'Headphones', name: 'Microsoft Headquare', category: 'Digital Product', price: '$190.00', piece: 13, available: ['Black', 'White'] },
]

export default function ProductStock() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Product Stock</h1>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Image</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Product Name</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Category</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Price</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Piece</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Available Color</th>
            </tr>
          </thead>
          <tbody>
            {stockItems.map((item, i) => (
              <tr key={i} className="border-b border-border hover:bg-muted/50">
                <td className="px-6 py-4">
                  <div className="w-12 h-12 bg-accent rounded flex items-center justify-center text-xs text-muted-foreground">
                    {item.image}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{item.name}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{item.category}</td>
                <td className="px-6 py-4 text-sm font-semibold text-foreground">{item.price}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{item.piece}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {item.available.map((color) => (
                      <div
                        key={color}
                        className={`w-6 h-6 rounded-full border-2 border-border ${
                          color === 'Black' ? 'bg-black' : color === 'Gray' ? 'bg-gray-400' : 'bg-background'
                        }`}
                        title={color}
                      />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
