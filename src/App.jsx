import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import NotError from "./layout/NotError";
import Home from "./layout/Home";
import Leyouts from "./layout/leyouts";
import Orders from "./layout/order";
import { OrdersProvider } from "./layout/OrdersContext";
import Product from "./layout/Product";
import Login from "./layout/Login";
import Profile from "./layout/Profile";
import Settings from "./layout/Settings";
import { ThemeProvider } from "./layout/ThemeContext";

function AuthGate() {
  const [status, setStatus] = useState("loading")
  const location = useLocation()

  useEffect(() => {
    let active = true
    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((data) => { if (active) setStatus(data.authenticated ? "ready" : "signed-out") })
      .catch(() => { if (active) setStatus("signed-out") })
    return () => { active = false }
  }, [])

  if (status === "loading") return <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">Yuklanmoqda...</div>
  if (status === "signed-out") return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}

function App() {
  return (
    <OrdersProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<AuthGate />}>
              <Route path="/" element={<Leyouts />}>
                <Route index element={<Home />} />
                <Route path="orders" element={<Orders />} />
                <Route path="product/:id" element={<Product />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<NotError />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </OrdersProvider>
  );
}

export default App;
