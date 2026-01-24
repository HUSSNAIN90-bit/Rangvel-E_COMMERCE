"use client";
import { AboutSection } from "./ui/home/AboutSection";
import BestSellers from "./ui/home/BestSellers";
import { FeaturedCollections } from "./ui/home/FeaturedCollections";
import { HeroSection } from "./ui/home/HeroSection";
import { Newsletter } from "./ui/home/Newsletter";
import { SocialProof } from "./ui/home/SocialProof";
import { Testimonials } from "./ui/home/Testimonials";

export default function Home() {
  
  return (
    <div className="min-h-screen">
      <HeroSection />
      <AboutSection />
      <FeaturedCollections />
      <BestSellers />
      <Testimonials />
      <SocialProof />
      <Newsletter />
    </div>
  );
}
