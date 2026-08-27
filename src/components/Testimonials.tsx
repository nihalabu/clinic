import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { TESTIMONIALS } from '../utils/constants'
import { fadeInUp } from '../utils/animations'

export default function Testimonials() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(0)

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1)
    setCurrent(index)
  }

  const prev = () => {
    setDirection(-1)
    setCurrent((c) => (c === 0 ? TESTIMONIALS.length - 1 : c - 1))
  }
  const next = () => {
    setDirection(1)
    setCurrent((c) => (c === TESTIMONIALS.length - 1 ? 0 : c + 1))
  }

  const testimonial = TESTIMONIALS[current]

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
    }),
  }

  return (
    <section id="reviews" className="bg-[#0D5C63] relative overflow-hidden py-16 md:py-24 lg:py-28 scroll-mt-24 text-white">
      {/* Decorative background shapes */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/3 pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="flex items-center justify-between gap-6"
        >
          {/* Left Arrow Button (Matching Medpro reference screenshot 4) */}
          <button
            onClick={prev}
            className="w-12 h-12 rounded-full bg-[#08454B] hover:bg-[#17A2A8] text-white flex items-center justify-center shrink-0 transition-colors shadow-lg cursor-pointer active:scale-90"
            aria-label="Previous testimonial"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Center Quote & Patient Info Block (Matching Medpro reference screenshot 4) */}
          <div className="flex-1 max-w-3xl px-4 flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="flex-1">
              {/* White quote icon square */}
              <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-6 shadow-md shrink-0">
                <Quote size={28} className="text-[#0D5C63]" />
              </div>

              {/* Testimonial Quote Text */}
              <div className="relative min-h-[140px] sm:min-h-[120px] flex items-center mb-4">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={current}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="w-full"
                  >
                    <p className="text-white text-lg sm:text-xl md:text-2xl font-light leading-relaxed mb-6">
                      "{testimonial.text}"
                    </p>
                    <p className="text-white font-heading font-extrabold text-base md:text-lg">
                      {testimonial.name}
                    </p>
                    <p className="text-white/70 text-sm mt-0.5 font-medium">
                      {testimonial.type}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Play Button Icon in White Circle (Matching Medpro reference screenshot 4) */}
            <div className="shrink-0 self-center">
              <button
                onClick={() => alert('Video testimonial preview coming soon!')}
                className="w-16 h-16 rounded-full bg-white text-[#0D5C63] flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer group"
                aria-label="Play video testimonial"
              >
                <Play size={24} className="fill-[#0D5C63] ml-1 group-hover:text-[#17A2A8] transition-colors" />
              </button>
            </div>
          </div>

          {/* Right Arrow Button (Matching Medpro reference screenshot 4) */}
          <button
            onClick={next}
            className="w-12 h-12 rounded-full bg-[#08454B] hover:bg-[#17A2A8] text-white flex items-center justify-center shrink-0 transition-colors shadow-lg cursor-pointer active:scale-90"
            aria-label="Next testimonial"
          >
            <ChevronRight size={22} />
          </button>
        </motion.div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-2.5 mt-8">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                i === current
                  ? 'w-8 h-3 bg-[#17A2A8]'
                  : 'w-3 h-3 bg-white/30 hover:bg-white/60'
              }`}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
