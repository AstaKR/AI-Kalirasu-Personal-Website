import Navbar from "@/components/Navbar";
import SideRail from "@/components/SideRail";
import SmoothScroll from "@/components/motion/engine/SmoothScroll";
import { CursorLight } from "@/components/motion";
import HoverGlow from "@/components/motion/HoverGlow";
import ScrollDepth from "@/components/motion/engine/ScrollDepth";
import ChatWidget from "@/components/chat/ChatWidget";
import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Panels from "@/components/sections/Panels";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import { Services } from "@/components/sections/Cards";
import Products from "@/components/sections/Products";
import Projects from "@/components/sections/Projects";
import { Contact, Hire } from "@/components/sections/Hire";
import { toJsonLdScript } from "@/lib/jsonld";
import { businessJsonLd, productsJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(businessJsonLd(siteUrl)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(productsJsonLd(siteUrl)) }} />
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2">
        Skip to content
      </a>
      <CursorLight />
      <HoverGlow />
      <ScrollDepth />
      <SmoothScroll />
      <Navbar />
      <SideRail />
      <main>
        <Hero />
        <Stats />
        <Panels />
        <About />
        <Experience />
        <Projects />
        <Services />
        <Products />
        <Hire />
      </main>
      <Contact />
      <ChatWidget />
    </>
  );
}
