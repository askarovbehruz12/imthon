import { Link } from "react-router-dom"
import { useOrders } from "./OrdersContext"

const QTY_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1)

const Orders = () => {
  const { items, saved, updateQty, removeItem, saveForLater, removeAll } = useOrders()

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8 text-sm text-gray-700">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-lg font-semibold text-gray-900">Orders ({items.length})</h1>

        <div className="rounded-lg border border-gray-200 bg-white">
          {items.length === 0 && (
            <p className="p-6 text-center text-gray-400">
              Buyurtmalar yo'q. Mahsulotdagi yurakchani bosing.
            </p>
          )}

          <ul className="divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-100">
                  {item.image ? (
                    <img src={item.image} alt={item.title} className="h-full w-full object-contain" />
                  ) : (
                    <span className="text-xs text-gray-400">No image</span>
                  )}
                </div>

                <div className="flex flex-1 flex-col">
                  <h3 className="text-gray-900">{item.title}</h3>
                  <p className="mt-1 text-xs text-gray-400">Rating: {item.rating}</p>

                  <div className="mt-2 flex gap-2 text-xs">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="rounded border border-gray-200 px-3 py-1 text-red-500 hover:bg-red-50"
                    >
                      Remove
                    </button>
                    <button
                      onClick={() => saveForLater(item)}
                      className="rounded border border-gray-200 px-3 py-1 text-blue-500 hover:bg-blue-50"
                    >
                      Save for later
                    </button>
                  </div>
                </div>

                <div className="flex w-36 shrink-0 flex-col items-end gap-2">
                  <span className="font-semibold text-gray-900">${item.price}</span>
                  {item.oldPrice && (
                    <span className="text-xs text-gray-400 line-through">${item.oldPrice}</span>
                  )}
                  <select
                    value={item.qty}
                    onChange={(e) => updateQty(item.id, Number(e.target.value))}
                    className="h-8 w-full rounded border border-gray-300 bg-white px-2 text-xs text-gray-600 outline-none focus:border-blue-400"
                  >
                    {QTY_OPTIONS.map((n) => (
                      <option key={n} value={n}>
                        Qty: {n}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>

          {items.length > 0 && (
            <div className="flex justify-end border-t border-gray-200 p-4">
              <button onClick={removeAll} className="text-xs text-blue-500 hover:underline">
                Remove all
              </button>
            </div>
          )}
        </div>

        <div className="mt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded bg-blue-500 px-4 py-2 text-xs font-medium text-white hover:bg-blue-600"
          >
            ← Back to shop
          </Link>
        </div>

        {saved.length > 0 && (
          <div className="mt-8 rounded-lg border border-gray-200 bg-white p-4">
            <h2 className="mb-3 font-semibold text-gray-900">Saved for later ({saved.length})</h2>
            <ul className="space-y-2 text-xs text-gray-500">
              {saved.map((item, index) => (
                <li key={`${item.id}-${index}`}>
                  {item.title} — ${item.price}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders;