import { redirect } from "next/navigation";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Courses from "@/components/Courses";
import WhyTej from "@/components/WhyTej";
import LearningProcess from "@/components/LearningProcess";
import Results from "@/components/Results";
import InstituteStory from "@/components/InstituteStory";
import Faculty from "@/components/Faculty";
import Testimonials from "@/components/Testimonials";
//import Resources from "@/components/Resources";
import Centres from "@/components/Centres";
import DigitalLearning from "@/components/DigitalLearning";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import NewsEvents from "@/components/home/NewsEvents";
import DiwaliOverlay from "@/components/DiwaliOverlay";
import { getCurrentUser } from "@/lib/auth";
import DiwaliWishWall from "@/components/DiwaliWishWall";

export const dynamic = "force-dynamic";

export default async function Home() {
  /*
   * ---------------------------------------------------------
   * AUTHENTICATED USER ROUTING
   * ---------------------------------------------------------
   *
   * If someone is already logged in and visits "/",
   * send them to the interface belonging to their role.
   *
   * Logged-out visitors continue to see the public
   * TEJ Institute website below.
   */

  const user = await getCurrentUser();

  if (user) {
    switch (user.role) {
      case "STUDENT":
        redirect("/student");

      case "PARENT":
        redirect("/parent");

      case "FACULTY":
      case "ADMIN":
        redirect("/staff");

      /*
       * RESOURCE_USER and any future roles are allowed
       * to remain on the public homepage until their
       * dedicated portal is implemented.
       */
      default:
        break;
    }
  }

  /*
   * ---------------------------------------------------------
   * PUBLIC TEJ INSTITUTE WEBSITE
   * ---------------------------------------------------------
   */

  return (
    <main
      id="top"
      className="tej-diwali-theme min-h-screen overflow-hidden bg-white text-slate-950"
    >
      <DiwaliOverlay />
      
      {/* Header */}
      <Header />

      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Hero */}
      <Hero />

      <DiwaliWishWall />

      {/* Courses */}
      <Courses />

      {/* Why TEJ */}
      <WhyTej />

      {/* Learning Process */}
      <LearningProcess />

      {/* Results */}
      <Results />

      {/* Institute Story */}
      <InstituteStory />

      {/* Faculty */}
      <Faculty />

      {/* Testimonials */}
      <Testimonials />

      {/* Learning Resources */}
      {/* <Resources /> */}

      {/* Centres */}
      <Centres />

      {/* Digital Learning */}
      <DigitalLearning />

      {/* FAQ */}
      <FAQ />

      {/* Contact / Enquiry */}
      <NewsEvents />

      {/* Footer */}
      <Footer />
    </main>
  );
}