import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"

const Header = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const urlSearch = searchParams.get("q") ?? ""

  // Input o'z qiymatini saqlaydi, bo'sh joy ham o'chib ketmaydi
  const [value, setValue] = useState(urlSearch)

  // URL o'zgarsa (orqaga tugmasi va h.k.) inputni yangilaydi
  useEffect(() => {
  }, [urlSearch])

  const handleChange = (e) => {
    const next = e.target.value
    setValue(next)
    const to = next ? `/?q=${encodeURIComponent(next)}` : "/"
    // Orders sahifasida yozilsa, asosiy sahifaga o'tadi
    navigate(to, { replace: pathname === "/" })
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white">
      <div className="flex h-16 items-center justify-between gap-6 px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M6 7h12l1 13H5L6 7z" strokeLinejoin="round" />
              <path d="M9 7V5a3 3 0 016 0v2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-lg font-bold text-blue-600">New Shop</span>
        </Link>

        <form onSubmit={(e) => e.preventDefault()} className="flex w-full max-w-md items-center">
          <input
            type="text"
            value={value}
            onChange={handleChange}
            placeholder="Search"
            className="h-9 w-full rounded-l-md border border-blue-300 px-3 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="h-9 rounded-r-md bg-blue-600 px-5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        <nav className="flex shrink-0 items-center gap-3 sm:gap-5" aria-label="Hisob menyusi">
          <Link to="/orders" className="flex flex-col items-center text-gray-400 transition hover:text-red-500" aria-label="Buyurtmalarim">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" /></svg>
            <span className="hidden text-[10px] sm:block">Buyurtma</span>
          </Link>
          <Link to="/profile" className="flex flex-col items-center text-gray-500 transition hover:text-blue-600" aria-label="Profil">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0115 0" strokeLinecap="round" /></svg>
            <span className="hidden text-[10px] sm:block">Profil</span>
          </Link>
          <Link to="/settings" className="flex flex-col items-center text-gray-500 transition hover:text-blue-600" aria-label="Sozlamalar">
            <span className="text-xl leading-5" aria-hidden="true">⚙</span>
            <span className="hidden text-[10px] sm:block">Sozlama</span>
          </Link>
          <button type="button" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); navigate("/login", { replace: true }) }} className="shrink-0 text-[10px] text-gray-500 hover:text-blue-600">Chiqish</button>
        </nav>
      </div>
    </header>
  )
}

export default Header
