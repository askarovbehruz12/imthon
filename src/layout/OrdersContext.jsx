
import { createContext, useContext, useEffect, useState } from "react"

const STORAGE_KEY = "shop-orders"
const SAVED_KEY = "shop-saved"

// localStorage'dan xavfsiz o'qish (buzilgan yoki yo'q bo'lsa bo'sh massiv)
const readStorage = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const OrdersContext = createContext({
  items: [],
  saved: [],
  isInOrders: () => false,
  toggleOrder: () => {},
  updateQty: () => {},
  removeItem: () => {},
  saveForLater: () => {},
  removeAll: () => {},
})

export const OrdersProvider = ({ children }) => {
  // Boshlang'ich qiymat localStorage'dan olinadi
  const [items, setItems] = useState(() => readStorage(STORAGE_KEY))
  const [saved, setSaved] = useState(() => readStorage(SAVED_KEY))

  // Har o'zgarishda localStorage'ga yozish
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved))
  }, [saved])

  const isInOrders = (id) => items.some((i) => i.id === id)

  // Yurakcha bosilganda qo'shadi, qayta bosilganda o'chiradi
  const toggleOrder = (product) => {
    setItems((prev) =>
      prev.some((i) => i.id === product.id)
        ? prev.filter((i) => i.id !== product.id)
        : [
            ...prev,
            {
              ...product,
              qty: 1,
              title: product.features?.join(", ") || "Mahsulot",
            },
          ]
    )
  }

  const updateQty = (id, qty) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)))
  }

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const saveForLater = (item) => {
    setSaved((prev) => [...prev, item])
    removeItem(item.id)
  }

  const removeAll = () => setItems([])

  return (
    <OrdersContext.Provider
      value={{
        items,
        saved,
        isInOrders,
        toggleOrder,
        updateQty,
        removeItem,
        saveForLater,
        removeAll,
      }}
    >
      {children}
    </OrdersContext.Provider>
  )
}

export const useOrders = () => useContext(OrdersContext)