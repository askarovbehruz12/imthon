import { createServer } from "node:http"
import { createHmac, randomInt, timingSafeEqual } from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"

const port = Number(process.env.API_PORT || 4000)
const secret = process.env.SESSION_SECRET || "local-dev-only-change-this-session-secret"
const codes = new Map()
const sendAttempts = new Map()
const dataDirectory = new URL("./data/", import.meta.url)
const usersFile = new URL("./data/users.json", import.meta.url)
const codeHash = (email, code) => createHmac("sha256", secret).update(`${email}:${code}`).digest("hex")
const sign = (value) => createHmac("sha256", secret).update(value).digest("base64url")

function readJson(request) {
  return new Promise((resolve, reject) => {
    let data = ""
    request.on("data", (chunk) => {
      data += chunk
      if (data.length > 4096) reject(new Error("So‘rov juda katta"))
    })
    request.on("end", () => {
      try { resolve(JSON.parse(data || "{}")) } catch { reject(new Error("So‘rov formati noto‘g‘ri")) }
    })
    request.on("error", reject)
  })
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers })
  response.end(JSON.stringify(body))
}

function cookieValue(request, name) {
  const part = (request.headers.cookie || "").split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`))
  return part ? decodeURIComponent(part.slice(name.length + 1)) : ""
}

function sessionEmail(request) {
  const token = cookieValue(request, "ns_session")
  if (!token) return ""
  const [email, signature] = token.split(".")
  if (!email || !signature) return ""
  const expected = sign(email)
  const given = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  return given.length === wanted.length && timingSafeEqual(given, wanted) ? Buffer.from(email, "base64url").toString("utf8") : ""
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`)
  if (request.method === "GET" && url.pathname === "/api/auth/session") {
    const email = sessionEmail(request)
    return send(response, 200, { authenticated: Boolean(email), email })
  }
  if (request.method === "GET" && url.pathname === "/api/account/profile") {
    const email = sessionEmail(request)
    if (!email) return send(response, 401, { error: "Avval tizimga kiring" })
    try {
      const users = JSON.parse(await readFile(usersFile, "utf8"))
      return send(response, 200, users[email] || { email })
    } catch {
      return send(response, 200, { email })
    }
  }
  if (request.method === "POST" && url.pathname === "/api/auth/send-code") {
    try {
      const body = await readJson(request)
      const email = String(body.email || "").trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return send(response, 400, { error: "To‘g‘ri email manzil kiriting" })
      const now = Date.now()
      const attempts = (sendAttempts.get(email) || []).filter((time) => now - time < 15 * 60 * 1000)
      if (attempts.length >= 5) return send(response, 429, { error: "Ko‘p urinish bo‘ldi. 15 daqiqadan keyin urinib ko‘ring" })
      const previous = attempts.at(-1)
      if (previous && now - previous < 60 * 1000) return send(response, 429, { error: "Yangi kod so‘rashdan oldin 1 daqiqa kuting" })

      const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
      codes.set(email, { hash: codeHash(email, code), expiresAt: now + 10 * 60 * 1000, tries: 0 })
      attempts.push(now)
      sendAttempts.set(email, attempts)
      return send(response, 200, { sent: true, code, message: "Tasdiqlash kodi yaratildi" })
    } catch (error) {
      console.error("Kod yaratilmadi:", error.message)
      return send(response, 400, { error: error.message || "Kod yaratib bo‘lmadi" })
    }
  }
  if (request.method === "POST" && url.pathname === "/api/auth/verify-code") {
    try {
      const body = await readJson(request)
      const email = String(body.email || "").trim().toLowerCase()
      const code = String(body.code || "").trim()
      const record = codes.get(email)
      if (!/^\d{6}$/.test(code) || !record || Date.now() > record.expiresAt) {
        codes.delete(email)
        return send(response, 400, { error: "Kod noto‘g‘ri yoki muddati tugagan. Yangi kod oling" })
      }
      record.tries += 1
      const expected = Buffer.from(record.hash, "hex")
      const actual = Buffer.from(codeHash(email, code), "hex")
      if (record.tries > 5 || !timingSafeEqual(expected, actual)) {
        if (record.tries >= 5) codes.delete(email)
        return send(response, 400, { error: "Tasdiqlash kodi noto‘g‘ri" })
      }
      codes.delete(email)
      await mkdir(dataDirectory, { recursive: true })
      let users = {}
      try { users = JSON.parse(await readFile(usersFile, "utf8")) } catch (error) {
        if (error.code !== "ENOENT") throw error
      }
      const isNewUser = !users[email]
      const nowIso = new Date().toISOString()
      users[email] = { email, registeredAt: users[email]?.registeredAt || nowIso, lastLoginAt: nowIso }
      await writeFile(usersFile, JSON.stringify(users, null, 2), "utf8")
      const encodedEmail = Buffer.from(email).toString("base64url")
      const secure = process.env.NODE_ENV === "production" ? "; Secure" : ""
      return send(response, 200, { authenticated: true, email, isNewUser }, { "set-cookie": `ns_session=${encodedEmail}.${sign(encodedEmail)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}` })
    } catch {
      return send(response, 400, { error: "Tasdiqlash so‘rovini qayta tekshiring" })
    }
  }
  if (request.method === "POST" && url.pathname === "/api/auth/logout") {
    return send(response, 200, { loggedOut: true }, { "set-cookie": "ns_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" })
  }
  return send(response, 404, { error: "API yo‘li topilmadi" })
})

server.listen(port, "127.0.0.1", () => console.log(`New Shop auth API: http://127.0.0.1:${port}`))
