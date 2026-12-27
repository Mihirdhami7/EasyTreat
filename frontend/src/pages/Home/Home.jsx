import Hero from "../../components/Home/Hero";
import CareStrip from "../../components/Home/CareStrip";
import VisitRecord from "../../components/Home/VisitRecord";
import Roles from "../../components/Home/Roles";
import ContactForm from "../../components/Home/ContactForm";
import HelpSection from "../../components/Home/HelpSection";
import AboutUs from "../../components/Home/AboutUs";
import NextStep from "../../components/Home/NextStep";
import Intro from "../../components/ui/Intro";
import { usePublicStats } from "../../hooks/usePublicStats";

/** The page tells one story: what everyone gains, the problems of a visit and how they are solved, who we are, where to go next, questions, contact. */
export default function Home() {
  const stats = usePublicStats();
  return (
    <>
      <Intro />
      <Hero stats={stats} />
      <CareStrip stats={stats} />
      <Roles />
      <VisitRecord bookingFee={stats.bookingFee} />
      <AboutUs />
      <NextStep />
      <HelpSection />
      <ContactForm />
    </>
  );
}
