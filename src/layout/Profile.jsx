import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useOrders } from "./OrdersContext"

const Profile = () => {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState("")
  const { items, saved } = useOrders()

  useEffect(() => {
    let active = true
    fetch("/api/account/profile")
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || "Profil yuklanmadi")
        if (active) setProfile(data)
      })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  if (error) return <main className="mx-auto max-w-4xl p-6 text-red-600">{error}</main>
  if (!profile) return <main className="mx-auto max-w-4xl p-6 text-gray-500">Profil yuklanmoqda...</main>

  const initial = profile.email?.[0]?.toUpperCase() || "N"
  const registered = profile.registeredAt
    ? new Date(profile.registeredAt).toLocaleDateString("uz-UZ", { year: "numeric", month: "long", day: "numeric" })
    : "—"

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div><p className="text-sm text-gray-500">New Shop</p><h1 className="text-2xl font-semibold text-gray-900">Profil</h1></div>
        <Link to="/settings" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-blue-500 hover:text-blue-600">Sozlamalar</Link>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 border-b border-gray-200 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-semibold text-white">{initial}</div>
          <div className="min-w-0"><h2 className="text-lg font-semibold text-gray-900">New Shop foydalanuvchisi</h2><p className="break-all text-sm text-gray-500">{profile.email}</p></div>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4"><dt className="text-xs text-gray-500">Ro‘yxatdan o‘tgan sana</dt><dd className="mt-1 font-medium text-gray-900">{registered}</dd></div>
          <div className="rounded-lg bg-gray-50 p-4"><dt className="text-xs text-gray-500">Buyurtmadagi mahsulotlar</dt><dd className="mt-1 font-medium text-gray-900">{items.length} ta</dd></div>
          <div className="rounded-lg bg-gray-50 p-4"><dt className="text-xs text-gray-500">Keyinroq ko‘rish uchun saqlangan</dt><dd className="mt-1 font-medium text-gray-900">{saved.length} ta</dd></div>
          <div className="rounded-lg bg-gray-50 p-4"><dt className="text-xs text-gray-500">Oxirgi kirish</dt><dd className="mt-1 font-medium text-gray-900">{profile.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleString("uz-UZ") : "Hozir"}</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/orders" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Buyurtmalarim</Link>
          <Link to="/" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-blue-500 hover:text-blue-600">Xaridni davom ettirish</Link>
        </div>
      </section>
    </main>
  )
}

export default Profile
