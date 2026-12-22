import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useOrders } from "./OrdersContext";

const Product = () => {
  const { id } = useParams();
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeImage, setActiveImage] = useState("")
  const [tilt, setTilt] = useState(0)
  const [rotation, setRotation] = useState(0)
  const [viewMode, setViewMode] = useState("3d")
  const dragStart = useRef(null)
  const { isInOrders, toggleOrder } = useOrders()

  useEffect(() => {
    const controller = new AbortController()
    const getDetali = async () => {
      setLoading(true)
      setError("")
      try {
        const res = await fetch(`http://127.0.0.1:3658/m1/1433317-1449705-default/products/${id}`, {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`Mahsulot topilmadi (${res.status})`)
        const data = await res.json()
        const products = Array.isArray(data) ? data : [data]
        const product = products.find((item) => String(item?.id) === String(id))
        setDetail(product || null)
        setActiveImage(product?.image || product?.gallery?.[0] || "")
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Mahsulotni yuklab bo‘lmadi")
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    getDetali()
    return () => controller.abort()
  }, [id])
  if (loading) return <h2>Yuklanmoqda...</h2>
  if (error) return <h2>{error}</h2>
  if (!detail) return <h2>Mahsulot topilmadi</h2>

  const images = detail.gallery?.length ? detail.gallery : [detail.image || detail.thumbnail].filter(Boolean)
  const title = String(detail.title || "")
  const category = String(detail.specs?.category || "").toLowerCase()
  const isIphone = /iphone/i.test(title)
  const model = isIphone
    ? "/models/iphone-15.glb"
    : category.includes("smartphone") ? "/models/smartphone.glb"
      : category.includes("laptop") ? "/models/laptop.glb"
        : category.includes("smart watch") ? "/models/smartwatch.glb"
          : /airpods max|wh-1000|headphones/i.test(title) ? "/models/headphones.glb"
            : /airpods|earpods/i.test(title) ? "/models/earbuds.glb"
              : category.includes("ipod") ? "/models/mp3-player.glb"
                : /camera|gopro/i.test(title) || category.includes("electronics") ? "/models/camera.glb"
                : /pad|tablet/i.test(title) ? "/models/tablet.glb"
                  : /ssd/i.test(title) ? "/models/ssd.glb"
                    : /power.?bank/i.test(title) ? "/models/power-bank.glb"
                      : /mouse/i.test(title) ? "/models/mouse.glb"
                        : "/models/smartphone.glb"
  const specs = detail.specs || {}
  const ordered = isInOrders(detail.id)

  return (
    <main className="mx-auto mt-5 grid max-w-6xl gap-6 rounded border border-gray-200 bg-white p-3 sm:p-5 md:grid-cols-[minmax(280px,360px)_1fr]">
      <section>
        <div className="mb-2 flex gap-2">
          <button onClick={() => setViewMode("3d")} className={`rounded px-3 py-1 text-xs ${viewMode === "3d" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>3D model</button>
          <button onClick={() => setViewMode("photos")} className={`rounded px-3 py-1 text-xs ${viewMode === "photos" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>Rasmlar</button>
        </div>
        {viewMode === "3d" ? (
          <div className="h-[300px] overflow-hidden border border-blue-500 bg-white sm:h-[360px]">
            <model-viewer
              src={model}
              alt={`${title} uchun 3D model`}
              camera-controls
              auto-rotate
              rotation-per-second="18deg"
              touch-action="pan-y"
              shadow-intensity="1"
              exposure="1"
              style={{ width: "100%", height: "100%", backgroundColor: "#fff" }}
            />
          </div>
        ) : <div
          className="flex h-[300px] touch-none cursor-grab items-center justify-center overflow-hidden border border-blue-500 bg-white p-5 active:cursor-grabbing sm:h-[360px]"
          onPointerDown={(event) => { dragStart.current = { x: event.clientX, y: event.clientY, tilt, rotation }; event.currentTarget.setPointerCapture(event.pointerId) }}
          onPointerMove={(event) => {
            if (!dragStart.current) return
            setRotation(Math.max(-45, Math.min(45, dragStart.current.rotation + (event.clientX - dragStart.current.x) * 0.45)))
            setTilt(Math.max(-24, Math.min(24, dragStart.current.tilt - (event.clientY - dragStart.current.y) * 0.35)))
          }}
          onPointerUp={(event) => {
            if (!dragStart.current) return
            const dx = event.clientX - dragStart.current.x
            if (Math.abs(dx) > 25 && images.length > 1) {
              const current = Math.max(0, images.indexOf(activeImage))
              const next = (current + (dx < 0 ? 1 : images.length - 1)) % images.length
              setActiveImage(images[next])
            }
            dragStart.current = null
          }}
          onPointerCancel={() => { dragStart.current = null }}
        >
          <img className="max-h-full max-w-full select-none object-contain transition-transform duration-100" style={{ transform: `perspective(700px) rotateX(${tilt}deg) rotateY(${rotation}deg)`, filter: `drop-shadow(${rotation * -0.08}px 14px 12px rgb(15 23 42 / 18%))` }} draggable="false" src={activeImage || detail.image || detail.thumbnail} alt={detail.title || "Mahsulot rasmi"} />
        </div>}
        <p className="mt-1 text-center text-xs text-gray-400">{viewMode === "3d" ? "Mahsulotni 360° ko‘rish uchun sudrang yoki g‘ildirak bilan yaqinlashtiring" : "Rasmlarni chap-o‘ngga yoki tepaga-pastga sudrang"}</p>
        {viewMode === "photos" && images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((image, index) => <button key={`${image}-${index}`} onClick={() => setActiveImage(image)} className={`h-16 w-16 shrink-0 rounded border p-1 ${activeImage === image ? "border-blue-500" : "border-gray-200"}`} aria-label={`Rasm ${index + 1}`}>
            <img className="h-full w-full object-contain" src={image} alt="" />
          </button>)}
        </div>}
      </section>

      <section className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className={`font-medium ${detail.inStock ? "text-green-600" : "text-red-600"}`}>{detail.inStock ? "✓ Omborda bor" : "Omborda yo‘q"}</span>
          <button onClick={() => toggleOrder(detail)} className="text-blue-600 hover:underline">♡ {ordered ? "Buyurtmada" : "Saqlash uchun"}</button>
        </div>
        <h1 className="font-semibold text-gray-900">{detail.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
          {detail.rating != null && <span className="text-amber-600">★★★★☆ {detail.rating}</span>}
          {detail.reviews != null && <span>▤ {detail.reviews} ta sharh</span>}
          {detail.sold != null && <span>♧ {detail.sold} ta sotilgan</span>}
        </div>

        {detail.priceTiers?.length > 0 && <div>
          <ul className="grid grid-cols-3 bg-orange-50">{detail.priceTiers.map((tier) => <li key={tier.label} className="border-r border-orange-200 px-3 py-2 last:border-r-0"><strong className="block">${Number(tier.price).toFixed(2)}</strong><span className="text-[10px] text-gray-500">{tier.label}</span></li>)}</ul>
        </div>}
        {detail.price != null && <p className="flex justify-between border-b py-2 text-gray-500"><span>Narx</span><span className="text-gray-700">${detail.price}{detail.oldPrice != null && <span className="ml-2 text-gray-400 line-through">${detail.oldPrice}</span>}</span></p>}
        <div>
          <dl className="space-y-1">
            {Object.entries(specs).map(([key, value]) => <div key={key} className="grid grid-cols-[110px_1fr] gap-3 border-b py-2"><dt className="capitalize text-gray-400">{key}</dt><dd className="text-gray-700">{value}</dd></div>)}
          </dl>
        </div>
        <button onClick={() => toggleOrder(detail)} className={`rounded px-5 py-2 font-medium text-white ${ordered ? "bg-gray-600" : "bg-blue-600 hover:bg-blue-700"}`}>
          {ordered ? "Buyurtmadan olib tashlash" : "Buyurtmaga qo‘shish"}
        </button>
      </section>
    </main>
  )
}

export default Product;
