import TopBar from '../components/TopBar'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import About from '../components/About'
import Services from '../components/Services'
import WhyChooseUs from '../components/WhyChooseUs'
import DoctorProfile from '../components/DoctorProfile'
import Testimonials from '../components/Testimonials'
import Appointment from '../components/Appointment'
import Footer from '../components/Footer'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Services />
        <WhyChooseUs />
        <DoctorProfile />
        <Testimonials />
        <Appointment />
      </main>
      <Footer />
    </div>
  )
}
