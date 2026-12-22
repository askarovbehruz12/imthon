import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"

const Login = () => {
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [pageCode, setPageCode] = useState("")
  const [step, setStep] = useState("email")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [wait, setWait] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!wait) return undefined
    const timer = window.setTimeout(() => setWait((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  const sendCode = async (event) => {
    event?.preventDefault?.()
    setError("")
    setNotice("")
    setBusy(true)
    try {
      const response = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Kod yuborilmadi")
      setPageCode(data.code)
      setStep("code")
      setWait(60)
      setNotice("Kod emailga yuborilmaydi; uni pastdagi maydonga kiriting.")
    } catch (err) {
      setError(err.message || "Serverga ulanib bo‘lmadi")
    } finally {
      setBusy(false)
    }
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setError("")
    setBusy(true)
    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Kod tasdiqlanmadi")
      navigate(location.state?.from?.pathname || "/", { replace: true })
    } catch (err) {
      setError(err.message || "Serverga ulanib bo‘lmadi")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 shadow-lg sm:p-9">
        <a href="/" className="mb-8 inline-flex items-center gap-3 text-2xl font-bold text-blue-600">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white" aria-hidden="true">N</span>
          New Shop
        </a>
        <h1 className="text-2xl font-semibold text-gray-900">Kirish yoki ro‘yxatdan o‘tish</h1>
        <p className="mt-2 text-sm text-gray-500">Gmail manzilingizni tasdiqlang. Birinchi kirishda hisobingiz avtomatik yaratiladi.</p>

        {step === "email" ? (
          <form className="mt-7 space-y-4" onSubmit={sendCode}>
            <label className="block text-sm font-medium text-gray-700" htmlFor="login-email">Gmail yoki email manzilingiz</label>
            <input id="login-email" autoComplete="email" autoFocus required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@gmail.com" className="h-12 w-full rounded-lg border border-gray-300 px-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            <button disabled={busy} className="h-12 w-full rounded-lg bg-blue-600 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{busy ? "Kod tayyorlanmoqda..." : "Kodni ko‘rsatish"}</button>
          </form>
        ) : (
          <form className="mt-7 space-y-4" onSubmit={verifyCode}>
            <p className="text-sm text-gray-600">{email} uchun tasdiqlash kodi:</p>
            <div className="rounded-lg bg-blue-50 px-4 py-3 text-center">
              <span className="block text-xs text-blue-700">Sahifadagi kodingiz</span>
              <strong className="mt-1 block text-3xl tracking-[0.45em] text-blue-700">{pageCode}</strong>
            </div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="login-code">Tasdiqlash kodi</label>
            <input id="login-code" autoComplete="one-time-code" autoFocus required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" className="h-14 w-full rounded-lg border border-gray-300 px-4 text-center text-2xl tracking-[0.5em] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            <button disabled={busy || code.length !== 6} className="h-12 w-full rounded-lg bg-blue-600 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{busy ? "Tekshirilmoqda..." : "Tasdiqlash va kirish"}</button>
            <button type="button" disabled={wait > 0 || busy} onClick={sendCode} className="w-full py-2 text-sm font-medium text-blue-600 disabled:text-gray-400">{wait ? `Kodni qayta yuborish (${wait}s)` : "Kodni qayta yuborish"}</button>
            <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); setNotice("") }} className="w-full text-sm text-gray-500 hover:text-gray-700">Emailni o‘zgartirish</button>
          </form>
        )}

        {notice && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <p className="mt-7 text-center text-xs leading-5 text-gray-400">Kod emailga yuborilmaydi, shu oynada ko‘rsatiladi.</p>
      </section>
    </main>
  )
}

export default Login
