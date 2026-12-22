import { Link } from "react-router-dom"
import { useTheme } from "./ThemeContext"

const Settings = () => {
  const { theme, setTheme, compact, setCompact } = useTheme()

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div><p className="text-sm text-gray-500">New Shop</p><h1 className="text-2xl font-semibold text-gray-900">Sozlamalar</h1></div>
        <Link to="/profile" className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-blue-500 hover:text-blue-600">Profilga qaytish</Link>
      </div>

      <section className="space-y-7 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-semibold text-gray-900">Ko‘rinish mavzusi</h2>
          <p className="mt-1 text-sm text-gray-500">Saytning yorug‘ yoki qorong‘i ko‘rinishini tanlang.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[{ value: "light", title: "Light", desc: "Yorug‘ fon" }, { value: "dark", title: "Dark", desc: "Qorong‘i fon" }].map((option) => (
              <button key={option.value} type="button" onClick={() => setTheme(option.value)} aria-pressed={theme === option.value} className={`rounded-xl border p-4 text-left transition ${theme === option.value ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500" : "border-gray-200 hover:border-gray-400"}`}>
                <span className="flex items-center justify-between"><strong className="text-sm text-gray-900">{option.title}</strong><span className={`h-4 w-4 rounded-full border ${theme === option.value ? "border-blue-600 bg-blue-600 ring-2 ring-blue-200" : "border-gray-300"}`} /></span>
                <span className="mt-1 block text-xs text-gray-500">{option.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span><strong className="block text-sm text-gray-900">Ixcham mahsulot kartalari</strong><span className="mt-1 block text-xs text-gray-500">Ro‘yxatda kartalar orasidagi joyni kamaytiradi.</span></span>
            <input type="checkbox" checked={compact} onChange={(event) => setCompact(event.target.checked)} className="h-5 w-5 accent-blue-600" />
          </label>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h2 className="font-semibold text-gray-900">Hisob</h2>
          <p className="mt-1 text-sm text-gray-500">Email va hisob tafsilotlarini profilingizda ko‘ring.</p>
          <Link to="/profile" className="mt-3 inline-flex rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:border-blue-500 hover:text-blue-600">Profilni ochish</Link>
        </div>
      </section>
    </main>
  )
}

export default Settings
