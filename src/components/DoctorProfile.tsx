import { motion } from 'framer-motion'
import { CheckCircle2, Award, GraduationCap, Stethoscope } from 'lucide-react'
import { fadeInLeft, fadeInRight, fadeInUp, staggerContainer } from '../utils/animations'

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
    <section className="bg-white py-16 md:py-24 lg:py-28 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Doctor Image */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/10 border-4 border-white">
              <img
                src="/images/doctor-about.png"
                alt="Dr. Shadiya — Periodontist & Implant Specialist"
                className="w-full aspect-[3/4] object-cover object-top"
              />
            </div>

            {/* Decorative background shapes */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#17A2A8]/10 rounded-3xl -z-10" />
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-[#E8FBFA] rounded-full -z-10" />
          </motion.div>

          {/* Content */}
          <motion.div
            variants={fadeInRight}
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
            <p className="text-[#5A6B7B] text-base md:text-lg leading-relaxed mb-6">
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
              className="space-y-3.5 mb-8"
            >
              {credentials.map((item) => (
                <motion.div
                  key={item}
                  variants={fadeInUp}
                  className="flex items-center gap-3.5"
                >
                  <div className="w-6 h-6 rounded-full bg-[#17A2A8]/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={16} className="text-[#17A2A8]" />
                  </div>
                  <span className="text-[#1A2B3C] font-bold text-base">{item}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* 3 Highlight Cards */}
            <div className="grid grid-cols-3 gap-3 md:gap-4 mb-8">
              {highlights.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="bg-[#E8FBFA] rounded-2xl p-4 flex flex-col items-center text-center gap-2.5 border border-[#D0F5F3]"
                >
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Icon size={20} className="text-[#17A2A8]" />
                  </div>
                  <p className="text-[#1A2B3C] text-xs font-bold leading-snug">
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
      </div>
    </section>
  )
}
