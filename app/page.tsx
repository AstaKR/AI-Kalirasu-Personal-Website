import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import SideRail from "@/components/SideRail";
import SmoothScroll from "@/components/motion/engine/SmoothScroll";
import { CursorLight } from "@/components/motion";
import HoverGlow from "@/components/motion/HoverGlow";
import ScrollDepth from "@/components/motion/engine/ScrollDepth";
import { MotionProvider } from "@/components/motion/MotionProvider";
import ChatWidget from "@/components/chat/ChatWidget";
import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Panels from "@/components/sections/Panels";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import { Services } from "@/components/sections/Cards";
import Products from "@/components/sections/Products";
import { Contact, Hire } from "@/components/sections/Hire";

export default function Home() {
  return (
    <MotionProvider>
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
        <Suspense>
          <Stats />
        </Suspense>
        <Suspense>
          <Panels />
        </Suspense>
        <Suspense>
          <About />
        </Suspense>
        <Suspense>
          <Experience />
        </Suspense>
        <Suspense>
          <Services />
        </Suspense>
        <Suspense>
          <Products />
        </Suspense>
        <Suspense>
          <Hire />
        </Suspense>
      </main>
      <Suspense>
        <Contact />
      </Suspense>
      <ChatWidget />
    </MotionProvider>
  );
}
