import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { WHY_CHOOSE_US } from '../utils/constants'
import { fadeInUp, fadeInLeft, fadeInRight, staggerContainer } from '../utils/animations'

export default function WhyChooseUs() {
  return (
    <section className="bg-[#0D5C63] relative overflow-hidden py-16 md:py-24 lg:py-28 text-white">
      {/* Decorative shapes */}
      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-white/5 rounded-full blur-3xl translate-y-1/3 translate-x-1/3 pointer-events-none" />
      <div className="absolute top-10 left-10 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Card (Matching Medpro reference screenshot 4) */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <div className="bg-white rounded-3xl p-8 sm:p-10 md:p-12 shadow-2xl shadow-black/20 border border-white/20">
              <h3 className="font-heading text-[#1A2B3C] text-2xl sm:text-3xl font-extrabold mb-8">
                Why Choose Us?
              </h3>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="space-y-4 md:space-y-5"
              >
                {WHY_CHOOSE_US.map((item) => (
                  <motion.div
                    key={item}
                    variants={fadeInUp}
                    className="flex items-center gap-4 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#17A2A8] flex items-center justify-center shrink-0 shadow-md shadow-[#17A2A8]/20 group-hover:scale-110 transition-transform">
                      <CheckCircle2 size={18} className="text-white" />
                    </div>
                    <p className="text-[#1A2B3C] font-bold text-base md:text-lg">{item}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>

          {/* Right Content */}
          <motion.div
            variants={fadeInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <h2 className="font-heading text-white text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-6">
              Dedicated to provide best the treatment.
            </h2>
            <p className="text-white/85 text-base md:text-lg leading-relaxed mb-6">
              At Dr. Shadiya's Dental Clinic, we combine cutting-edge technology
              with compassionate care. Our focus on dental implants and
              periodontics means you receive specialized attention from experts
              who are truly passionate about restoring your smile and oral health.
            </p>
            <p className="text-white/70 text-base md:text-lg leading-relaxed">
              Every treatment plan is personalized, every procedure follows the
              highest safety standards, and every patient is treated like family.
              We invest in the latest equipment and continuing education to ensure
              you receive the best possible outcomes.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
