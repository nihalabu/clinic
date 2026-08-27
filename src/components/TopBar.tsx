import { MapPin, Mail, MessageCircle } from 'lucide-react'
import { CLINIC } from '../utils/constants'

export default function TopBar() {
  return (
    <div className="bg-[#E8FBFA] border-b border-[#D0F5F3] w-full py-2.5 px-4 hidden md:block">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-sm text-[#5A6B7B]">
        <div className="flex items-center gap-6">
          <a
            href={CLINIC.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-[#17A2A8] transition-colors"
          >
            <MapPin size={15} className="text-[#17A2A8]" />
            <span>{CLINIC.address}</span>
          </a>
          <a
            href={`mailto:${CLINIC.email}`}
            className="flex items-center gap-2 hover:text-[#17A2A8] transition-colors"
          >
            <Mail size={15} className="text-[#17A2A8]" />
            <span>{CLINIC.email}</span>
          </a>
        </div>
        <a
          href={CLINIC.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[#0D5C63] hover:text-[#17A2A8] transition-colors font-semibold"
        >
          <MessageCircle size={16} className="text-[#17A2A8]" />
          <span>Connect on WhatsApp</span>
        </a>
      </div>
    </div>
  )
}
