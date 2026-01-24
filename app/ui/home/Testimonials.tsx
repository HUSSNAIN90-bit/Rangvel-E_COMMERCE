import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Ayesha Khan',
    location: 'Karachi',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    rating: 5,
    text: 'RANGVEL made my wedding day absolutely perfect! The bridal suit was beyond my expectations - the intricate embroidery, the quality of fabric, and the fit was just divine. I felt like a queen!',
    product: 'Royal Emerald Bridal Suite'
  },
  {
    id: 2,
    name: 'Fatima Ahmed',
    location: 'Lahore',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    rating: 5,
    text: 'The attention to detail in every RANGVEL piece is remarkable. I have been a loyal customer for years, and they never disappoint. The customer service is exceptional too!',
    product: 'Golden Threads Formal'
  },
  {
    id: 3,
    name: 'Zara Malik',
    location: 'Islamabad',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    rating: 5,
    text: 'I ordered a festive suit for Eid, and it arrived perfectly on time. The colors were vibrant, the stitching was flawless, and I received so many compliments. Highly recommended!',
    product: 'Festive Bloom Collection'
  },
  {
    id: 4,
    name: 'Sana Riaz',
    location: 'Multan',
    avatar: 'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    rating: 5,
    text: 'RANGVEL understands Pakistani fashion like no other brand. Their designs perfectly blend traditional elegance with modern sophistication. Every piece tells a story.',
    product: 'Elegant Ivory Suite'
  }
];

export const Testimonials = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section ref={ref} className="py-24 bg-gradient-to-br from-[#fffbeb] to-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-neutral-900 mb-6">
            What Our <span className="text-gradient">Customers Say</span>
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Read testimonials from our valued customers who have experienced 
            the RANGVEL difference in quality and service.
          </p>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTestimonial}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-2xl shadow-luxury-lg p-8 md:p-12"
            >
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="relative">
                    <Image
                      src={testimonials[currentTestimonial].avatar}
                      alt={testimonials[currentTestimonial].name}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-full object-cover border-4 border-gold-200"
                    />
                    <div className="absolute -top-2 -right-2 bg-gold-500 rounded-full p-1">
                      <Quote className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 text-center md:text-left">
                  {/* Stars */}
                  <div className="flex justify-center md:justify-start items-center space-x-1 mb-4">
                    {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-gold-500 fill-current" />
                    ))}
                  </div>

                  {/* Testimonial Text */}
                  <blockquote className="text-lg md:text-xl text-neutral-700 mb-6 leading-relaxed italic">
                    "{testimonials[currentTestimonial].text}"
                  </blockquote>

                  {/* Customer Info */}
                  <div className="space-y-2">
                    <div className="font-semibold text-neutral-900 text-lg">
                      {testimonials[currentTestimonial].name}
                    </div>
                    <div className="text-neutral-600">
                      {testimonials[currentTestimonial].location}
                    </div>
                    <div className="text-sm text-gold-600 font-medium">
                      Purchased: {testimonials[currentTestimonial].product}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={prevTestimonial}
              className="p-3 bg-white rounded-full shadow-luxury hover:shadow-luxury-lg transition-all duration-300 hover:bg-gold-50"
            >
              <ChevronLeft className="h-5 w-5 text-neutral-600" />
            </button>

            {/* Indicators */}
            <div className="flex space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial
                      ? 'bg-gold-500 w-8'
                      : 'bg-neutral-300 hover:bg-neutral-400'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextTestimonial}
              className="p-3 bg-white rounded-full shadow-luxury hover:shadow-luxury-lg transition-all duration-300 hover:bg-gold-50"
            >
              <ChevronRight className="h-5 w-5 text-neutral-600" />
            </button>
          </div>
        </div>

        {/* Customer Photos Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16"
        >
          <h3 className="text-2xl font-playfair font-semibold text-center text-neutral-900 mb-8">
            Happy Customers
          </h3>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.1 * index }}
                className="aspect-square rounded-full overflow-hidden border-2 border-gold-200 hover:border-gold-400 transition-colors duration-300 cursor-pointer"
                onClick={() => setCurrentTestimonial(index)}
              >
                <Image
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};