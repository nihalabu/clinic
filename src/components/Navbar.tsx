import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Phone, Menu, X } from 'lucide-react'
import { CLINIC, NAV_LINKS } from '../utils/constants'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('#home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`)
          }
        })
      },
      { threshold: 0.3, rootMargin: '-80px 0px 0px 0px' }
    )

    NAV_LINKS.forEach(({ href }) => {
      const el = document.querySelector(href)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const scrollTo = (href: string) => {
    setMobileOpen(false)
    const el = document.querySelector(href)
    if (el) {
      const offset = 80
      const top = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-[#E8FBFA] py-0 px-4">
      <div className="max-w-7xl mx-auto">
        <div
          className={`bg-white rounded-2xl md:rounded-full px-6 py-0 flex items-center justify-between transition-all duration-300 border border-gray-100 ${scrolled ? 'shadow-xl shadow-black/8' : 'shadow-md shadow-black/4'
            }`}
        >
          {/* Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#home')
            }}
            className="flex items-center gap-3 shrink-0"
          >
            <div className="w-20 h-20 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Dr. Shadiya's Dental Clinic Logo" className="w-full h-full object-contain scale-[1.5]" />
            </div>
            <span className="font-heading font-bold text-[#1A2B3C] text-sm md:text-base leading-tight">
              Dr. Shadiya's{' '}
              <span className="hidden sm:inline text-[#0D5C63]">Dental Clinic</span>
              <span className="sm:hidden text-[#0D5C63]">Dental</span>
            </span>
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => (
              <button
                key={href}
                onClick={() => scrollTo(href)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${activeSection === href
                    ? 'text-[#17A2A8] bg-[#E8FBFA]'
                    : 'text-[#5A6B7B] hover:text-[#17A2A8] hover:bg-[#E8FBFA]/60'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            <a
              href={CLINIC.phoneLink}
              className="hidden md:flex items-center gap-2 text-sm text-[#1A2B3C] font-bold hover:text-[#17A2A8] transition-colors"
            >
              <Phone size={16} className="text-[#17A2A8]" />
              {CLINIC.phone}
            </a>
            <button
              onClick={() => scrollTo('#contact')}
              className="hidden sm:block bg-[#17A2A8] hover:bg-[#149298] text-white text-sm font-bold px-6 py-2.5 rounded-full shadow-md shadow-[#17A2A8]/25 transition-all cursor-pointer active:scale-95"
            >
              Book Appointment
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-[#E8FBFA] transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X size={24} className="text-[#1A2B3C]" />
              ) : (
                <Menu size={24} className="text-[#1A2B3C]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden mt-3 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
            >
              <div className="p-4 flex flex-col gap-1">
                {NAV_LINKS.map(({ label, href }) => (
                  <button
                    key={href}
                    onClick={() => scrollTo(href)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl text-base font-semibold transition-all cursor-pointer ${activeSection === href
                        ? 'text-[#17A2A8] bg-[#E8FBFA]'
                        : 'text-[#1A2B3C] hover:bg-[#E8FBFA]/60'
                      }`}
                  >
                    {label}
                  </button>
                ))}
                <div className="mt-2 pt-3 border-t border-gray-100 flex flex-col gap-3">
                  <a
                    href={CLINIC.phoneLink}
                    className="flex items-center gap-3 px-4 py-2.5 text-[#1A2B3C] font-bold"
                  >
                    <Phone size={18} className="text-[#17A2A8]" />
                    {CLINIC.phone}
                  </a>
                  <button
                    onClick={() => scrollTo('#contact')}
                    className="w-full bg-[#17A2A8] hover:bg-[#149298] text-white font-bold py-3.5 rounded-xl text-base transition-all cursor-pointer active:scale-[0.98]"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
