import { motion } from 'framer-motion'
import { SERVICES } from '../utils/constants'
import { fadeInUp, staggerContainer } from '../utils/animations'

function ServiceIcon({ type }: { type: string }) {
  const iconClass = 'w-10 h-10 sm:w-11 sm:h-11 text-[#17A2A8]'

  switch (type) {
    case 'implant':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 6c-4 0-7 3.5-7 7.5 0 2.5 1 4.5 2.5 5.8" strokeLinecap="round" />
          <path d="M24 6c4 0 7 3.5 7 7.5 0 2.5-1 4.5-2.5 5.8" strokeLinecap="round" />
          <rect x="18" y="22" width="12" height="4" rx="1" />
          <rect x="19" y="28" width="10" height="3" rx="0.5" />
          <rect x="20" y="33" width="8" height="3" rx="0.5" />
          <rect x="21" y="38" width="6" height="4" rx="0.5" />
        </svg>
      )
    case 'periodontal':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M14 20c0-6 4-12 10-12s10 6 10 12" strokeLinecap="round" />
          <path d="M18 20v10c0 3 2 6 6 6s6-3 6-6V20" strokeLinecap="round" />
          <path d="M21 24h6" strokeLinecap="round" />
          <path d="M21 28h6" strokeLinecap="round" />
          <circle cx="12" cy="22" r="2" />
          <circle cx="36" cy="22" r="2" />
        </svg>
      )
    case 'general':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="24" cy="24" r="14" />
          <path d="M24 16v16" strokeLinecap="round" />
          <path d="M16 24h16" strokeLinecap="round" />
        </svg>
      )
    case 'rootcanal':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 6c-5 0-8 4-8 9s2 8 4 12c1 2 1.5 5 1.5 8h5c0-3 .5-6 1.5-8 2-4 4-7 4-12s-3-9-8-9z" strokeLinecap="round" />
          <path d="M22 22v8" strokeLinecap="round" />
          <path d="M26 20v10" strokeLinecap="round" />
        </svg>
      )
    case 'whitening':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 6c-5 0-9 4-9 9 0 4 2 7 4 10 1.5 2.5 2 5 2 8h6c0-3 .5-5.5 2-8 2-3 4-6 4-10 0-5-4-9-9-9z" strokeLinecap="round" />
          <path d="M16 12l-3-3" strokeLinecap="round" />
          <path d="M32 12l3-3" strokeLinecap="round" />
          <path d="M24 4V2" strokeLinecap="round" />
          <path d="M20 33h8" strokeLinecap="round" />
        </svg>
      )
    case 'orthodontics':
      return (
        <svg className={iconClass} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M10 24c0-8 6-14 14-14s14 6 14 14" strokeLinecap="round" />
          <path d="M10 24c0 8 6 14 14 14s14-6 14-14" strokeLinecap="round" />
          <rect x="15" y="22" width="4" height="4" rx="1" />
          <rect x="22" y="22" width="4" height="4" rx="1" />
          <rect x="29" y="22" width="4" height="4" rx="1" />
          <path d="M10 24h28" strokeLinecap="round" />
        </svg>
      )
    default:
      return null
  }
}

export default function Services() {
  return (
    <section id="services" className="bg-[#E8FBFA] py-16 md:py-24 lg:py-28 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="text-center mb-12 md:mb-16"
        >
          <p className="text-[#17A2A8] font-bold text-sm tracking-widest uppercase mb-3">
            SERVICES & TREATMENTS
          </p>
          <h2 className="font-heading text-[#1A2B3C] text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
            Comprehensive dental care
            <br className="hidden sm:block" /> tailored to your needs
          </h2>
        </motion.div>

        {/* Service Cards Grid (Matching reference screenshot 2) */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 md:gap-6"
        >
          {SERVICES.map((service) => (
            <motion.div
              key={service.title}
              variants={fadeInUp}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="bg-white rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center shadow-md hover:shadow-2xl hover:shadow-[#0D5C63]/10 transition-all duration-300 cursor-pointer border border-gray-100 group"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#E8FBFA] flex items-center justify-center mb-5 group-hover:bg-[#17A2A8]/10 transition-colors duration-300">
                <ServiceIcon type={service.icon} />
              </div>
              <h3 className="font-heading text-[#1A2B3C] text-sm sm:text-base font-bold leading-snug">
                {service.title}
              </h3>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mt-12 md:mt-16"
        >
          <button
            onClick={() => {
              const el = document.querySelector('#contact')
              if (el) {
                const top = el.getBoundingClientRect().top + window.scrollY - 80
                window.scrollTo({ top, behavior: 'smooth' })
              }
            }}
            className="bg-[#17A2A8] hover:bg-[#149298] text-white font-bold px-8 py-4 rounded-xl text-base transition-all duration-200 shadow-lg shadow-[#17A2A8]/25 active:scale-95 cursor-pointer"
          >
            See All Services
          </button>
        </motion.div>
      </div>
    </section>
  )
}
