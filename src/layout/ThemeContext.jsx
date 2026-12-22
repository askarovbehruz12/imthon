import { createContext, useContext, useEffect, useMemo, useState } from "react"

const ThemeContext = createContext(null)

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem("new-shop-theme") || "light")
  const [compact, setCompact] = useState(() => localStorage.getItem("new-shop-compact") === "true")

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem("new-shop-theme", theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.density = compact ? "compact" : "comfortable"
    localStorage.setItem("new-shop-compact", String(compact))
  }, [compact])

  const value = useMemo(() => ({ theme, setTheme, compact, setCompact }), [theme, compact])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const value = useContext(ThemeContext)
  if (!value) throw new Error("useTheme ThemeProvider ichida ishlatilishi kerak")
  return value
}
