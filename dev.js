import { spawn } from "node:child_process"
import { get } from "node:http"
import { createServer } from "node:net"

const children = []
let stopping = false

const stop = (code = 0) => {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill()
  process.exit(code)
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once("error", reject)
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address()
      probe.close((error) => error ? reject(error) : resolve(port))
    })
  })
}

async function hasOurApi(port) {
  try {
    const { status, body } = await requestText(`http://127.0.0.1:${port}/api/auth/session`, 1200)
    const data = JSON.parse(body)
    return status === 200 && typeof data.authenticated === "boolean"
  } catch {
    return false
  }
}

async function hasOurVite() {
  try {
    const { status, body } = await requestText("http://localhost:5173", 1500)
    return status === 200 && body.includes("/src/main.jsx") && body.includes("<title>went</title>")
  } catch {
    return false
  }
}

function requestText(url, timeout) {
  return new Promise((resolve, reject) => {
    const request = get(url, { agent: false, timeout }, (response) => {
      let body = ""
      response.setEncoding("utf8")
      response.on("data", (chunk) => { body += chunk })
      response.on("end", () => resolve({ status: response.statusCode, body }))
    })
    request.on("timeout", () => request.destroy(new Error("So‘rov vaqti tugadi")))
    request.on("error", reject)
  })
}

function launch(command, args, env = process.env) {
  const child = spawn(command, args, { stdio: "inherit", env })
  children.push(child)
  child.on("error", (error) => {
    console.error(`Jarayonni ishga tushirib bo‘lmadi: ${error.message}`)
    stop(1)
  })
  child.on("exit", (code) => {
    if (!stopping) stop(code || 0)
  })
  return child
}

async function start() {
  let apiPort = Number(process.env.API_PORT || 4000)
  if (await hasOurApi(apiPort)) {
    console.log(`API ${apiPort}-portda allaqachon ishlab turibdi, qayta ochilmadi.`)
  } else {
    // Port band bo‘lsa, API uchun bo‘sh port tanlaymiz.
    try {
      const probe = createServer()
      await new Promise((resolve, reject) => {
        probe.once("error", reject)
        probe.listen(apiPort, "127.0.0.1", resolve)
      })
      await new Promise((resolve) => probe.close(resolve))
    } catch {
      apiPort = await freePort()
      console.log(`4000-port band ekan. API ${apiPort}-portda ishga tushadi.`)
    }
    launch(process.execPath, ["server.js"], { ...process.env, API_PORT: String(apiPort) })
  }

  if (await hasOurVite()) {
    console.log("went sayti http://localhost:5173 manzilida allaqachon ishlab turibdi.")
    if (children.length === 0) process.exit(0)
  } else {
    launch(process.execPath, ["node_modules/vite/bin/vite.js"], { ...process.env, API_PORT: String(apiPort) })
  }
}

process.on("SIGINT", () => stop(0))
process.on("SIGTERM", () => stop(0))
start().catch((error) => {
  console.error(`Ishga tushirishda xatolik: ${error.message}`)
  stop(1)
})
