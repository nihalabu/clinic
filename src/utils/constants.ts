export const CLINIC = {
  name: "Dr. Shadiya's Dental Clinic & Implant Centre",
  shortName: "Dr. Shadiya's Dental Clinic",
  specialty: 'Dental Implants & Periodontics',
  address: 'Haya Tower, Sastha Temple Rd, Manappattyparambu, Kaloor, Ernakulam, Kerala 682018',
  phone: '098954 20118',
  phoneLink: 'tel:+919895420118',
  whatsapp: 'https://wa.me/919895420118',
  email: 'info@drshadiyadental.com',
  rating: 5.0,
  reviewCount: 12,
  googleMapsUrl: 'https://maps.google.com/?q=Haya+Tower+Sastha+Temple+Rd+Kaloor+Ernakulam',
} as const

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
] as const

export const SERVICES = [
  {
    title: 'Dental Implants',
    description: 'Permanent tooth replacement with state-of-the-art implant technology for a natural-looking smile.',
    icon: 'implant' as const,
  },
  {
    title: 'Periodontal Treatment',
    description: 'Expert gum disease treatment and prevention to protect your oral health foundation.',
    icon: 'periodontal' as const,
  },
  {
    title: 'General Dentistry',
    description: 'Comprehensive dental care including cleanings, fillings, and preventive treatments.',
    icon: 'general' as const,
  },
  {
    title: 'Root Canal',
    description: 'Pain-free root canal therapy to save damaged teeth and relieve discomfort.',
    icon: 'rootcanal' as const,
  },
  {
    title: 'Teeth Whitening',
    description: 'Professional whitening treatments for a brighter, more confident smile.',
    icon: 'whitening' as const,
  },
  {
    title: 'Orthodontics',
    description: 'Modern braces and aligners for perfectly aligned teeth at any age.',
    icon: 'orthodontics' as const,
  },
] as const

export const WHY_CHOOSE_US = [
  'Safety First Quality Standards',
  'Patient-Centric Approach',
  'Focused Leadership in Implantology',
  'Advanced Sterilization Protocols',
  'Personalized Treatment Plans',
  'Affordable & Transparent Pricing',
] as const

export const TESTIMONIALS = [
  {
    text: "Dr. Shadiya is an exceptional dentist. Her implant work was painless and the results are amazing. I can smile confidently again after years of hiding my teeth. The entire team made me feel comfortable throughout the procedure.",
    name: 'Rahul Krishnan',
    type: 'Dental Implant Patient',
  },
  {
    text: "I was terrified of dental procedures, but Dr. Shadiya's gentle approach completely changed my experience. My periodontal treatment was thorough and the follow-up care has been outstanding. Highly recommend this clinic!",
    name: 'Priya Menon',
    type: 'Periodontal Patient',
  },
  {
    text: "Best dental clinic in Kaloor, hands down. The clinic is spotlessly clean, staff is friendly, and Dr. Shadiya explains every step of the procedure. My whole family comes here now for all our dental needs.",
    name: 'Arun Nair',
    type: 'General Dentistry Patient',
  },
] as const
