import { motion } from 'framer-motion'
import { Phone, Star, Users } from 'lucide-react'
import { CLINIC } from '../utils/constants'
import { fadeInUp, fadeInLeft, fadeInRight, scaleIn } from '../utils/animations'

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
    <section id="home" className="bg-[#E8FBFA] relative overflow-hidden py-16 md:py-24 lg:py-28 scroll-mt-24">
      {/* Background shapes */}
      <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-[#17A2A8]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-[#0D5C63]/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content (Matching Medpro reference screenshot 1) */}
          <div className="order-2 lg:order-1">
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
              className="text-[#5A6B7B] text-base md:text-lg leading-relaxed mb-8 max-w-lg"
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
                className="flex items-center gap-3.5 group"
              >
                <div className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center group-hover:bg-[#17A2A8] transition-colors border border-gray-100">
                  <Phone
                    size={20}
                    className="text-[#17A2A8] group-hover:text-white transition-colors"
                  />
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

          {/* Right Image with Circular Mint Blob Backdrop (Matching Medpro reference screenshot 1) */}
          <motion.div
            variants={fadeInRight}
            initial="hidden"
            animate="visible"
            className="relative flex justify-center lg:justify-end order-1 lg:order-2"
          >
            <div className="relative">
              {/* Circular mint backdrop blob behind doctor image */}
              <div className="absolute inset-0 bg-[#C8F5F2] rounded-full scale-110 -z-10 blur-sm translate-y-4" />

              <img
                src="/images/doctor-hero.png"
                alt="Dr. Shadiya — Dental Implant Specialist"
                className="w-72 sm:w-80 md:w-96 lg:w-[420px] rounded-3xl object-cover shadow-2xl shadow-black/10 border-4 border-white relative z-0"
              />

              {/* Floating stat card overlapping top-left of doctor photo (Matching Medpro screenshot 1) */}
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.5 }}
                className="absolute top-6 -left-4 sm:-left-8 md:-left-12 bg-white rounded-2xl shadow-xl border border-gray-100 px-5 py-3.5 flex items-center gap-3.5 z-10"
              >
                <div className="w-11 h-11 rounded-full bg-[#E8FBFA] flex items-center justify-center shrink-0">
                  <Users size={22} className="text-[#17A2A8]" />
                </div>
                <div>
                  <p className="text-[#1A2B3C] font-extrabold text-sm flex items-center gap-1.5 whitespace-nowrap">
                    <Star
                      size={15}
                      className="text-amber-400 fill-amber-400"
                    />{' '}
                    {CLINIC.rating} Rated
                  </p>
                  <p className="text-[#8A9AAB] text-xs font-semibold whitespace-nowrap">
                    {CLINIC.reviewCount} Happy Patients
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
