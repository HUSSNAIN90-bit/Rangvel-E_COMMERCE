'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Award, Users, Globe, Truck } from 'lucide-react';
import Image from 'next/image';

const achievements = [
  {
    icon: Award,
    title: 'Award Winning',
    description: 'Best Pakistani Fashion Brand 2023',
    value: '5+ Awards'
  },
  {
    icon: Users,
    title: 'Happy Customers',
    description: 'Trusted by thousands nationwide',
    value: '50K+ Customers'
  },
  {
    icon: Globe,
    title: 'Global Reach',
    description: 'Shipping to 25+ countries',
    value: 'Worldwide'
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Express shipping available',
    value: '2-3 Days'
  }
];

const certifications = [
  {
    name: 'ISO 9001',
    description: 'Quality Management',
    logo: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  },
  {
    name: 'OEKO-TEX',
    description: 'Textile Safety',
    logo: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  },
  {
    name: 'Fair Trade',
    description: 'Ethical Production',
    logo: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  },
  {
    name: 'Eco Friendly',
    description: 'Sustainable Fashion',
    logo: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  }
];

export const SocialProof: React.FC = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section ref={ref} className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-neutral-900 mb-6">
            Trusted by <span className="text-gradient">Thousands</span>
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Our commitment to excellence has earned us recognition and the trust 
            of customers across Pakistan and beyond.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <motion.div
                key={achievement.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4 group-hover:bg-gold-200 transition-colors duration-300">
                  <Icon className="h-8 w-8 text-gold-600" />
                </div>
                <div className="text-2xl font-bold text-neutral-900 mb-2">
                  {achievement.value}
                </div>
                <div className="font-semibold text-neutral-900 mb-1">
                  {achievement.title}
                </div>
                <div className="text-sm text-neutral-600">
                  {achievement.description}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Certifications */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="border-t border-neutral-200 pt-16"
        >
          <div className="text-center mb-12">
            <h3 className="text-2xl font-playfair font-semibold text-neutral-900 mb-4">
              Certified Excellence
            </h3>
            <p className="text-neutral-600">
              Our quality and ethical standards are recognized by leading certification bodies
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.1 * index }}
                className="text-center group"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden border-2 border-neutral-200 group-hover:border-gold-300 transition-colors duration-300">
                  <Image
                    src={cert.logo}
                    alt={cert.name}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="font-semibold text-neutral-900 mb-1">
                  {cert.name}
                </div>
                <div className="text-sm text-neutral-600">
                  {cert.description}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 bg-gradient-to-r from-[#fffbeb] to-neutral-50 rounded-2xl p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-gold-600 mb-2">100%</div>
              <div className="font-semibold text-neutral-900 mb-1">Authentic</div>
              <div className="text-sm text-neutral-600">Original designs only</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gold-600 mb-2">30 Days</div>
              <div className="font-semibold text-neutral-900 mb-1">Return Policy</div>
              <div className="text-sm text-neutral-600">Hassle-free returns</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gold-600 mb-2">24/7</div>
              <div className="font-semibold text-neutral-900 mb-1">Support</div>
              <div className="text-sm text-neutral-600">Always here to help</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};