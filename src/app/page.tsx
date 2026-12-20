"use client";

import Hero from "@/components/home/Hero";
import Stats from "@/components/home/Stats";
import Features from "@/components/home/Features";
import FeaturedWorks from "@/components/home/FeaturedWorks";
import Process from "@/components/home/Process";
import AboutTeaser from "@/components/home/AboutTeaser";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import Testimonials from "@/components/home/Testimonials";
import CtaMarquee from "@/components/home/CtaMarquee";
import { useHomeAnimations } from "@/hooks/useHomeAnimations";
import ScrollVideo from "@/components/home/ScrollVideo";

export default function HomePage() {
  const ref = useHomeAnimations();
  return (
    <div ref={ref}>
      <Hero />
      <Stats />
      <Features />
      <ScrollVideo />
      <FeaturedWorks />
      <Process />
      <AboutTeaser />
      <FeaturedProducts />
      <Testimonials />
      <CtaMarquee />
    </div>
  );
}