import Hero from "../components/Hero";
import DestinationsGrid from "../components/DestinationsGrid";
import { FeaturedTrips } from "../components/FeaturedTrips";
import SpecialSections from "../components/SpecialSections";
import WhyChooseUs from "../components/WhyChooseUs";
import GlobalTraveler from "../components/InternationalPresence";
import HomeCTA from "../components/HomeCTA";
import ScrollReveal from "../components/ScrollReveal";
import TripRecommendations from "../components/ai/TripRecommendations";

const Home = () => {
  return (
    <main className="overflow-x-hidden bg-white">
      <Hero />
      <ScrollReveal>
        <DestinationsGrid />
      </ScrollReveal>
      <ScrollReveal>
        <FeaturedTrips />
      </ScrollReveal>
      <TripRecommendations />
      <ScrollReveal>
        <SpecialSections />
      </ScrollReveal>
      <ScrollReveal>
        <WhyChooseUs />
      </ScrollReveal>
      <ScrollReveal>
        <GlobalTraveler />
      </ScrollReveal>
      <ScrollReveal>
        <HomeCTA />
      </ScrollReveal>
    </main>
  );
};

export default Home;
