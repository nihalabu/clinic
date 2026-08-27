import { motion } from 'framer-motion'
import { CheckCircle2, Award, GraduationCap, Stethoscope } from 'lucide-react'
import { fadeInUp, staggerContainer } from '../utils/animations'

const credentials = [
  'BDS, MDS — Periodontics & Implantology',
  'Fellow in Advanced Implantology',
  '10+ Years of Clinical Experience',
]

const highlights = [
  { icon: Award, text: 'Board-Certified Periodontist' },
  { icon: GraduationCap, text: 'Continuous Education & Training' },
  { icon: Stethoscope, text: 'Advanced Implant Protocols' },
]

export default function DoctorProfile() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <section className="bg-white py-16 md:py-24 border-t border-gray-100 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          <p className="text-[#17A2A8] font-bold text-sm tracking-widest uppercase mb-3">
            MEET YOUR DOCTOR
          </p>
          <h2 className="font-heading text-[#1A2B3C] text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            Dr. Shadiya
          </h2>
          <p className="text-[#5A6B7B] text-base md:text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
            A passionate and dedicated periodontist with extensive experience in
            dental implant surgery and advanced periodontal treatments.
            Dr. Shadiya believes in a patient-first approach, combining
            technical excellence with empathetic care to deliver exceptional
            results.
          </p>

          {/* Credentials Checklist */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-10"
          >
            {credentials.map((item) => (
              <motion.div
                key={item}
                variants={fadeInUp}
                className="flex items-center gap-2.5 bg-[#F8FAFC] border border-gray-200 px-4 py-2.5 rounded-full shadow-sm"
              >
                <div className="w-5 h-5 rounded-full bg-[#17A2A8]/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={14} className="text-[#17A2A8]" />
                </div>
                <span className="text-[#1A2B3C] font-bold text-xs sm:text-sm">{item}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* 3 Highlight Cards */}
          <div className="grid sm:grid-cols-3 gap-4 mb-10 max-w-3xl mx-auto">
            {highlights.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="bg-[#E8FBFA] rounded-2xl p-5 flex flex-col items-center text-center gap-3 border border-[#D0F5F3]"
              >
                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <Icon size={22} className="text-[#17A2A8]" />
                </div>
                <p className="text-[#1A2B3C] text-xs sm:text-sm font-bold leading-snug">
                  {text}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => scrollTo('#contact')}
            className="bg-[#17A2A8] hover:bg-[#149298] text-white font-bold px-8 py-4 rounded-xl text-base transition-all duration-200 shadow-lg shadow-[#17A2A8]/25 active:scale-95 cursor-pointer"
          >
            Book a Consultation
          </button>
        </motion.div>
      </div>
    </section>
  )
}
