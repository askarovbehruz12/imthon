import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useOrders } from "./OrdersContext"

const BRANDS = ["Samsung", "Apple", "Huawei", "Poco", "Lenovo"]
const FEATURES = ["Metallic", "Plastic cover", "8GB Ram", "Super power", "Large Memory"]
const CATEGORIES = ["Mobile accessory", "Electronics", "Smartphones", "Modern tech"]
const PER_PAGE_OPTIONS = [10, 20, 50]

const Checkbox = ({ label, checked, onChange }) => (
  <li>
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="h-4 w-4 accent-blue-500"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  </li>
)

const Pagination = ({ page, totalPages, onPageChange, perPage, onPerPageChange }) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="mt-10 flex items-center justify-end gap-3 text-sm text-gray-600">
      <select
        value={perPage}
        onChange={(e) => onPerPageChange(Number(e.target.value))}
        className="h-8 rounded border border-gray-300 bg-white px-3 text-gray-600 outline-none focus:border-blue-400"
      >
        {PER_PAGE_OPTIONS.map((n) => (
          <option key={n} value={n}>
            Show {n}
          </option>
        ))}
      </select>

      <div className="flex h-8 items-center overflow-hidden rounded border border-gray-300 bg-white">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Oldingi sahifa"
          className="h-full w-9 text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          ‹
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`h-full w-9 border-l border-gray-300 ${p === page ? "bg-gray-100 font-medium text-gray-900" : "text-gray-600 hover:bg-gray-50"
              }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Keyingi sahifa"
          className="h-full w-9 border-l border-gray-300 text-gray-500 hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          ›
        </button>
      </div>
    </div>
  )
}

const Home = () => {
  const [searchParams] = useSearchParams()
  const search = searchParams.get("q") ?? ""
  const { isInOrders, toggleOrder } = useOrders()

  const [shops, setShops] = useState([])
  const [category, setCategory] = useState(null)
  const [brands, setBrands] = useState(["Samsung", "Apple", "Poco"])
  const [features, setFeatures] = useState(["Metallic"])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  useEffect(() => {
    const controller = new AbortController()
    const getShops = async () => {
      try {
        const res = await fetch("http://127.0.0.1:3658/m1/1433317-1449705-default/products", {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`Mahsulotlarni yuklab bo‘lmadi (${res.status})`)
        const data = await res.json()
        const products = Array.isArray(data) ? data : data?.products || data?.data || [data]
        setShops(products.map((shop) => ({
          ...shop,
          features: Array.isArray(shop.features)
            ? shop.features
            : String(shop.features ?? shop.specs?.features ?? "").split(",").map((feature) => feature.trim()).filter(Boolean),
          brand: shop.brand ?? shop.specs?.brand,
          category: shop.category ?? shop.specs?.category,
        })))
      } catch (error) {
        if (error.name !== "AbortError") console.error("Apidog mahsulotlarini yuklashda xatolik:", error)
      }
    }
    getShops()
    return () => controller.abort()
  }, [])

  // Qidiruv o'zgarganda 1-sahifaga qaytish
  useEffect(() => {
  }, [search])

  const toggle = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
    setPage(1)
  }

  const selectCategory = (c) => {
    setCategory(category === c ? null : c)
    setPage(1)
  }

  const changePerPage = (n) => {
    setPerPage(n)
    setPage(1)
  }

  const clearAll = () => {
    setCategory(null)
    setBrands([])
    setFeatures([])
    setPage(1)
  }

  const chips = [
    ...brands.map((b) => ({ label: b, remove: () => toggle(brands, setBrands, b) })),
    ...features.map((f) => ({ label: f, remove: () => toggle(features, setFeatures, f) })),
    ...(category ? [{ label: category, remove: () => selectCategory(category) }] : []),
  ]

  const q = search.trim().toLowerCase()

  const filtered = shops.filter((shop) => {
    if (category && shop.category !== undefined && shop.category !== category) return false
    if (brands.length && shop.brand !== undefined && !brands.includes(shop.brand)) return false
    if (features.length && !features.every((f) => shop.features?.includes(f))) return false

    if (q) {
      const text = `${shop.features?.join(" ") ?? ""} ${shop.brand ?? ""} ${shop.category ?? ""}`.toLowerCase()
      if (!text.includes(q)) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const visible = filtered.slice((page - 1) * perPage, page * perPage)

  return (
    <div className="flex min-h-screen bg-white text-sm text-gray-700">
      {/* Yon panel */}
      <aside className="w-56 shrink-0 space-y-6 border-r border-gray-100 p-6">
        <section>
          <h4 className="mb-2 flex justify-between font-semibold text-gray-900">
            Category <span className="text-gray-400">^</span>
          </h4>
          <ul className="space-y-2">
            {CATEGORIES.map((c) => (
              <li
                key={c}
                onClick={() => selectCategory(c)}
                className={`cursor-pointer hover:text-violet-600 ${category === c ? "font-semibold text-violet-600" : ""
                  }`}
              >
                {c}
              </li>
            ))}
          </ul>
          <button className="mt-2 text-xs text-blue-500">See all</button>
        </section>

        <section>
          <h4 className="mb-2 flex justify-between font-semibold text-gray-900">
            Brands <span className="text-gray-400">^</span>
          </h4>
          <ul className="space-y-2">
            {BRANDS.map((b) => (
              <Checkbox
                key={b}
                label={b}
                checked={brands.includes(b)}
                onChange={() => toggle(brands, setBrands, b)}
              />
            ))}
          </ul>
          <button className="mt-2 text-xs text-blue-500">See all</button>
        </section>

        <section>
          <h4 className="mb-2 flex justify-between font-semibold text-gray-900">
            Features <span className="text-gray-400">^</span>
          </h4>
          <ul className="space-y-2">
            {FEATURES.map((f) => (
              <Checkbox
                key={f}
                label={f}
                checked={features.includes(f)}
                onChange={() => toggle(features, setFeatures, f)}
              />
            ))}
          </ul>
          <button className="mt-2 text-xs text-blue-500">See all</button>
        </section>
      </aside>

      {/* Asosiy qism */}
      <main className="flex-1 px-6 pt-6 pb-6">
        {/* Filtr qatori */}
        <div className="mb-6 flex min-h-8 flex-wrap items-center gap-2 border-b border-gray-100 pb-3">
          {chips.length === 0 && <span className="text-xs text-gray-400">Filtr tanlanmagan</span>}

          {chips.map((chip) => (
            <span
              key={chip.label}
              className="flex items-center gap-2 rounded-sm border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-600"
            >
              {chip.label}
              <button
                onClick={chip.remove}
                aria-label={`${chip.label} ni o'chirish`}
                className="text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </span>
          ))}

          {chips.length > 0 && (
            <button onClick={clearAll} className="ml-2 text-xs text-blue-500 hover:underline">
              Clear all filter
            </button>
          )}
        </div>

        {/* Mahsulotlar */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((shop, index) => {
            const inOrders = isInOrders(shop.id)

            return (
              <Link to={`product/${shop.id}`}>
                <div
                  key={shop.id ?? index}
                  className="product-card group flex flex-col rounded-lg border border-gray-200 p-4 shadow-sm transition hover:border-violet-500 hover:shadow-md"
                >

                  <div className=" flex h-44 items-center justify-center">
                    <img
                      src={shop.image}
                      alt={shop.features?.join(" ") || "product"}
                      className="max-h-full object-contain"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-gray-900">${shop.price}</span>
                        {shop.oldPrice && (
                          <span className="text-xs text-gray-400 line-through">${shop.oldPrice}</span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-xs">
                        <span className="text-yellow-400">★★★★</span>
                        <span className="text-gray-400">{shop.rating}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleOrder(shop)}
                      aria-label={inOrders ? "Buyurtmadan olib tashlash" : "Buyurtmaga qo'shish"}
                      aria-pressed={inOrders}
                      className={`rounded-md border border-gray-200 p-2 transition hover:bg-blue-50 ${inOrders ? "text-red-500" : "text-blue-500"
                        }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill={inOrders ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                      </svg>
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-gray-500">{shop.features?.join(", ")}</p>
                </div></Link>
            )
          })}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          perPage={perPage}
          onPerPageChange={changePerPage}
        />
      </main>
    </div>
  )
}

export default Home
