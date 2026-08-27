import { type ReactElement } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Calendar, MapPin } from 'lucide-react'
import { CLINIC } from '../utils/constants'
import { fadeInUp, staggerContainer } from '../utils/animations'

const serviceLinks = [
  'Dental Implants',
  'Periodontal Treatment',
  'Root Canal',
  'Teeth Whitening',
  'General Dentistry',
]

const quickLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

type SocialLink = {
  svg: ReactElement
  href: string
  label: string
}

const socialLinks: SocialLink[] = [
  {
    label: 'Facebook',
    href: '#',
    svg: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: '#',
    svg: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Twitter',
    href: '#',
    svg: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: CLINIC.whatsapp,
    svg: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
  },
]

export default function Footer() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <footer className="bg-[#0D5C63] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 pt-16 md:pt-24 lg:pt-28 pb-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-16 md:mb-20"
        >
          {/* Brand Column */}
          <motion.div variants={fadeInUp} className="sm:col-span-2 lg:col-span-1">
            {/* Wordmark */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Dr. Shadiya's Dental Clinic Logo" className="w-full h-full object-contain scale-[1.3]" />
              </div>
              <span className="font-heading font-extrabold text-base leading-tight">
                Dr. Shadiya's
                <br />
                <span className="text-[#17A2A8]">Dental Clinic</span>
              </span>
            </div>

            <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-xs">
              Expert dental implant and periodontal care in Kaloor, Ernakulam.
              Your smile is our passion.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo('#contact')}
                className="flex items-center gap-2 border border-white/30 hover:border-white hover:bg-white/10 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                <Calendar size={15} />
                Take an Appointment
              </button>
              <a
                href={CLINIC.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 border border-white/30 hover:border-white hover:bg-white/10 rounded-xl px-4 py-2.5 text-xs font-bold transition-all active:scale-95"
              >
                <MessageCircle size={15} />
                WhatsApp
              </a>
            </div>
          </motion.div>

          {/* Services Column */}
          <motion.div variants={fadeInUp}>
            <h4 className="font-heading font-extrabold text-base mb-6 text-white uppercase tracking-wider">Services</h4>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() => scrollTo('#services')}
                    className="text-white/70 hover:text-white text-sm font-medium transition-colors cursor-pointer text-left"
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Quick Links Column */}
          <motion.div variants={fadeInUp}>
            <h4 className="font-heading font-extrabold text-base mb-6 text-white uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map(({ label, href }) => (
                <li key={href}>
                  <button
                    onClick={() => scrollTo(href)}
                    className="text-white/70 hover:text-white text-sm font-medium transition-colors cursor-pointer text-left"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Column */}
          <motion.div variants={fadeInUp}>
            <h4 className="font-heading font-extrabold text-base mb-6 text-white uppercase tracking-wider">
              Visit Us
            </h4>
            <a
              href={CLINIC.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-white/70 hover:text-white text-sm transition-colors mb-4 leading-relaxed"
            >
              <MapPin size={18} className="shrink-0 mt-0.5 text-[#17A2A8]" />
              {CLINIC.address}
            </a>
            <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-1">Mon – Sat</p>
            <p className="text-white font-bold text-sm mb-4">
              9:00 AM – 6:00 PM
            </p>
            <a
              href={CLINIC.phoneLink}
              className="text-[#17A2A8] hover:text-white text-base font-extrabold transition-colors"
            >
              {CLINIC.phone}
            </a>
          </motion.div>
        </motion.div>

        {/* Bottom Divider & Copyright */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {socialLinks.map(({ svg, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                aria-label={label}
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:bg-[#17A2A8] hover:border-[#17A2A8] hover:text-white transition-all shadow-sm"
              >
                {svg}
              </a>
            ))}
          </div>

          <p className="text-white/50 text-xs text-center sm:text-right font-medium">
            © {new Date().getFullYear()} {CLINIC.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
