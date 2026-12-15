import { Hero } from '@/components/home/hero'
import { DepartmentsSection } from '@/components/home/departments-section'
import { FeaturedDoctors } from '@/components/home/featured-doctors'
import { HowItWorks } from '@/components/home/how-it-works'
import { Testimonials } from '@/components/home/testimonials'
import { getDepartmentDoctorCounts, getDepartments, getDoctors } from '@/lib/data'

export default async function HomePage() {
  const [departments, counts, doctors] = await Promise.all([getDepartments(), getDepartmentDoctorCounts(), getDoctors()])
  return (
    <>
      <Hero />
      <DepartmentsSection departments={departments} counts={counts} />
      <FeaturedDoctors doctors={doctors.slice(0, 4)} />
      <HowItWorks />
      <Testimonials />
    </>
  )
}
