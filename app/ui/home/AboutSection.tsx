'use client'
import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Award, Heart, Users, Sparkles } from 'lucide-react';
import Image from 'next/image';

export const AboutSection: React.FC = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const stats = [
    { icon: Award, value: '25+', label: 'Years of Excellence' },
    { icon: Heart, value: '50K+', label: 'Happy Customers' },
    { icon: Users, value: '100+', label: 'Skilled Artisans' },
    { icon: Sparkles, value: '1000+', label: 'Unique Designs' },
  ];

  return (
    <section ref={ref} className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-playfair font-bold text-neutral-900 mb-6">
              About Our <span className="text-gradient">Heritage</span>
            </h2>
            
            <p className="text-lg text-neutral-600 mb-6 leading-relaxed">
              For over two decades, RANGVEL has been at the forefront of Pakistani fashion, 
              celebrating the rich heritage of traditional craftsmanship while embracing 
              contemporary elegance. Our journey began with a simple vision: to create 
              timeless pieces that honor our cultural roots.
            </p>
            
            <p className="text-lg text-neutral-600 mb-8 leading-relaxed">
              Each suit in our collection tells a story of meticulous attention to detail, 
              premium fabrics, and the skilled hands of our master artisans. We believe 
              that every woman deserves to feel extraordinary, and our designs are crafted 
              to make that belief a reality.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                    className="text-center"
                  >
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gold-100 rounded-full mb-3">
                      <Icon className="h-6 w-6 text-gold-600" />
                    </div>
                    <div className="text-2xl font-bold text-neutral-900 mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm text-neutral-600 font-medium">
                      {stat.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-2xl shadow-luxury-lg">
              <Image
                src="/05.webp"
                alt="Traditional Pakistani craftsmanship"
                width={800}
                height={600}
                className="w-full h-[600px] object-cover object-top"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
            
            {/* Floating Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-luxury-lg border border-neutral-100"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gold-100 rounded-full flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-gold-600" />
                </div>
                <div>
                  <div className="font-semibold text-neutral-900">Handcrafted Excellence</div>
                  <div className="text-sm text-neutral-600">Every piece is unique</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};