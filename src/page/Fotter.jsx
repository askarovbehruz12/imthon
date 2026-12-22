const footerGroups = [
  { title: "About", links: ["About Us", "Find store", "Categories", "Blogs"] },
  { title: "Partnership", links: ["About Us", "Find store", "Categories", "Blogs"] },
  { title: "Information", links: ["Help Center", "Money Refund", "Shipping", "Contact us"] },
  { title: "For users", links: ["Login", "Register", "Settings", "My Orders"] },
]

const SocialIcon = ({ label, children }) => (
  <a href="#social" aria-label={label} className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-300 text-xs font-bold text-white transition hover:bg-blue-500">
    {children}
  </a>
)

const Fotter = () => (
  <footer className="mt-10 bg-[#dedede] px-4 pt-0 text-sm text-gray-500">
    <div className="mx-auto max-w-7xl bg-white px-5 pb-8 pt-8 sm:px-8">
      <section className="mx-auto mb-8 flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 rounded px-4 py-3 text-left text-white sm:px-5" style={{ background: "linear-gradient(110deg, #2f80ed 0%, #2f80ed 58%, #0758d6 58%, #0758d6 100%)" }}>
        <div className="text-left">
          <h2 className="text-sm font-semibold">Super discount on more than 100 USD</h2>
          <p className="text-[10px] text-blue-100">Have you ever finally just write dummy info</p>
        </div>
        <a href="#shop" className="shrink-0 rounded bg-orange-500 px-4 py-2 text-[10px] font-medium text-white hover:bg-orange-600">Shop now</a>
      </section>
    <div className="grid gap-x-5 gap-y-7 border-b border-gray-200 pb-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))" }}>
      <section>
        <a href="/" className="mb-3 inline-flex items-center gap-2 text-lg font-semibold text-blue-500">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-500 text-white" aria-hidden="true">♧</span>
          New Shop
        </a>
        <p className="max-w-56 text-xs leading-5">Best information about the company<br />gies here but now lorem ipsum is</p>
        <div className="mt-3 flex gap-2">
          <SocialIcon label="Facebook">f</SocialIcon>
          <SocialIcon label="Twitter">t</SocialIcon>
          <SocialIcon label="LinkedIn">in</SocialIcon>
          <SocialIcon label="Instagram">◎</SocialIcon>
          <SocialIcon label="YouTube">▶</SocialIcon>
        </div>
      </section>

      {footerGroups.map((group) => (
        <nav key={group.title} aria-label={group.title}>
          <h2 className="mb-2 font-medium text-gray-900">{group.title}</h2>
          <ul className="space-y-1 text-xs">
            {group.links.map((link) => <li key={link}><a className="hover:text-blue-600" href={link === "My Orders" ? "/orders" : "#footer"}>{link}</a></li>)}
          </ul>
        </nav>
      ))}

      <section>
        <h2 className="mb-2 font-medium text-gray-900">Get app</h2>
        <a href="#app-store" className="mb-2 flex h-9 w-28 items-center gap-2 rounded bg-black px-2 text-white">
          <span className="text-xl leading-none"></span><span className="text-[9px] leading-3">Download on the<br /><strong className="text-xs">App Store</strong></span>
        </a>
        <a href="#google-play" className="flex h-9 w-28 items-center gap-2 rounded bg-black px-2 text-white">
          <span className="text-lg leading-none text-green-300">▶</span><span className="text-[8px] leading-3">GET IT ON<br /><strong className="text-xs">Google Play</strong></span>
        </a>
      </section>
    </div>
    <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 pt-4 text-xs">
      <span>© 2026 New Shop. All rights reserved.</span>
      <span>English · USD</span>
    </div>
    </div>
  </footer>
)

export default Fotter
