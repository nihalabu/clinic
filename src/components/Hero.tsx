import { motion } from 'framer-motion'
import { Phone } from 'lucide-react'
import { CLINIC } from '../utils/constants'
import { fadeInUp, fadeInLeft } from '../utils/animations'

export default function Hero() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) {
      const offset = 80
      const top = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <section id="home" className="bg-[#E8FBFA] relative overflow-hidden py-20 md:py-28 lg:py-36 scroll-mt-24">
      {/* Background Image with Responsive Object Focal Point & Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero-bg.jpg"
          alt="Dental consultation & X-ray"
          className="w-full h-full object-cover object-[65%_center] md:object-center opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-b sm:bg-gradient-to-r from-[#E8FBFA]/95 via-[#E8FBFA]/75 sm:via-[#E8FBFA]/60 to-[#E8FBFA]/40 sm:to-transparent/30" />
      </div>

      {/* Decorative Blur Orbs */}
      <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-[#17A2A8]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-[#0D5C63]/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none z-0" />

      {/* Content Area Overlapping Background */}
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="max-w-2xl">
          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="text-[#17A2A8] font-bold text-sm md:text-base mb-4 tracking-wider uppercase"
          >
            Welcome to {CLINIC.shortName}
          </motion.p>

          <motion.h1
            variants={fadeInLeft}
            initial="hidden"
            animate="visible"
            className="font-heading text-[#1A2B3C] text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.15] mb-6"
          >
            Expert Dental Implant &{' '}
            <span className="text-[#0D5C63]">Periodontal Care</span> in Kaloor
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="text-[#3A4B5C] text-base md:text-lg leading-relaxed mb-8 font-medium max-w-xl"
          >
            Restoring smiles with precision implantology and advanced
            periodontal treatments. Your oral health deserves specialized care
            from Kerala's trusted dental experts.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.35 }}
            className="flex flex-wrap items-center gap-6"
          >
            <button
              onClick={() => scrollTo('#contact')}
              className="bg-[#17A2A8] hover:bg-[#149298] text-white font-bold px-8 py-4 rounded-xl text-base transition-all duration-200 shadow-lg shadow-[#17A2A8]/30 active:scale-95 cursor-pointer"
            >
              Discover More
            </button>

            <a
              href={CLINIC.phoneLink}
              className="flex items-center gap-3.5 group bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/60 shadow-sm hover:bg-white transition-all"
            >
              <div className="w-12 h-12 rounded-full bg-[#17A2A8] shadow-md flex items-center justify-center text-white group-hover:bg-[#0D5C63] transition-colors">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-xs text-[#8A9AAB] font-bold uppercase tracking-wider">
                  FOR APPOINTMENT
                </p>
                <p className="text-[#1A2B3C] font-extrabold text-base">{CLINIC.phone}</p>
              </div>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
