"use client";

import React from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const collections = [
  {
    id: 1,
    title: "Bridal Elegance",
    description: "Exquisite bridal suits for your special day",
    image:
      "/01.webp",
    link: "/products?category=bridal",
    featured: true,
  },
  {
    id: 2,
    title: "Kurta",
    description: "Sophisticated designs for formal occasions",
    image:
      "/women-kurti.webp",
    link: "/products?category=kurta",
  },
  {
    id: 3,
    title: "Festive Wear",
    description: "Vibrant colors for celebrations",
    image:
      "/06-pret-9to5.webp",
    link: "/products?category=festive",
  },
  {
    id: 4,
    title: "Casual Chic",
    description: "Comfortable yet stylish everyday wear",
    image:
      "/03-salt-women.webp",
    link: "/products?category=casual",
  },
  {
    id: 5,
    title: "Summer Collection",
    description: "Light and breezy designs for warm weather",
    image:
      "/25-03e34-01td_multi_2.webp",
    link: "/products?category=summer",
  },
  {
    id: 6,
    title: "Winter Warmth",
    description: "Cozy and elegant winter suits",
    image:
      "/01-unstitched-sale copy.webp",
    link: "/products?category=winter",
  },
];

export const FeaturedCollections: React.FC = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section ref={ref} className="py-24 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-neutral-900 mb-6">
            Featured <span className="text-gradient">Collections</span>
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Discover our carefully curated collections, each designed to
            celebrate different aspects of Pakistani fashion and culture.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`group relative overflow-hidden rounded-2xl shadow-luxury hover:shadow-luxury-lg transition-all duration-500 ${
                collection.featured ? "md:col-span-2 md:row-span-2" : ""
              }`}
            >
              <Link href={collection.link} className="block">
                <div className="relative overflow-hidden">
                  <img
                    src={collection.image}
                    alt={collection.title}
                    className={`w-full object-cover transition-transform duration-700 object-top  group-hover:scale-110 ${
                      collection.featured ? "h-90 md:h-full" : "h-75"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <h3
                      className={`font-playfair font-bold mb-2 ${
                        collection.featured
                          ? "text-3xl md:text-4xl"
                          : "text-2xl"
                      }`}
                    >
                      {collection.title}
                    </h3>
                    <p
                      className={`mb-4 opacity-90 ${
                        collection.featured ? "text-lg" : "text-base"
                      }`}
                    >
                      {collection.description}
                    </p>

                    <div className="flex items-center space-x-2 text-gold-300 group-hover:text-gold-200 transition-colors duration-300">
                      <span className="font-medium">Explore Collection</span>
                      <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gold-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
