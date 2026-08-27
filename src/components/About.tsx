import { motion } from 'framer-motion'
import { fadeInUp, fadeInLeft, staggerContainer } from '../utils/animations'

const highlights = [
  {
    image: '/images/service-implants.png',
    eyebrow: 'SPECIALIZED CARE',
    title: 'Dental Implants',
  },
  {
    image: '/images/service-periodontal.png',
    eyebrow: 'GUM HEALTH',
    title: 'Periodontics',
  },
  {
    image: '/images/service-general.png',
    eyebrow: 'COMPLETE CARE',
    title: 'General Dentistry',
  },
]

export default function About() {
  return (
    <section id="about" className="bg-[#0D5C63] relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32 lg:pt-28 lg:pb-36 scroll-mt-24 text-white">
      {/* Decorative shape */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Top Text Block (Matching Medpro reference screenshot 2) */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 lg:gap-20 mb-16 md:mb-20 items-end">
          <motion.h2
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="font-heading text-white text-3xl sm:text-4xl md:text-5xl font-bold leading-tight"
          >
            Dr. Shadiya's Dental Clinic is dedicated to provide best treatment.
          </motion.h2>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="text-white/80 text-base md:text-lg leading-relaxed"
          >
            With a deep commitment to patient well-being and years of specialized
            experience in implantology and periodontics, we deliver comprehensive
            dental care that combines advanced techniques with genuine compassion.
            Every treatment is tailored to your unique needs, ensuring lasting
            oral health and beautiful smiles.
          </motion.p>
        </div>

        {/* 3 Image Cards with Overlapping White Label Pill (Matching Medpro reference screenshot 2) */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-8 pb-8"
        >
          {highlights.map((item) => (
            <motion.div
              key={item.title}
              variants={fadeInUp}
              className="group relative rounded-3xl cursor-pointer"
            >
              {/* Image Container */}
              <div className="rounded-3xl overflow-hidden shadow-2xl shadow-black/20 aspect-[4/3] relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>

              {/* Overlapping White Label Pill Card (Matching Medpro reference screenshot 2) */}
              <div className="absolute -bottom-6 left-6 right-6 bg-white rounded-2xl p-4 md:p-5 text-center shadow-2xl border border-gray-100 transition-transform duration-300 group-hover:-translate-y-1 z-10">
                <p className="text-[#17A2A8] text-xs font-bold uppercase tracking-wider mb-1">
                  {item.eyebrow}
                </p>
                <p className="text-[#1A2B3C] font-heading font-extrabold text-lg md:text-xl">
                  {item.title}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
