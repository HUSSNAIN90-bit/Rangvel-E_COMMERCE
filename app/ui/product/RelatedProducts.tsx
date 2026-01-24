import React from 'react';
import { motion } from 'framer-motion';
import { ProductCard } from '../products/ProductCard';

const relatedProducts = [
  {
    id: '2',
    name: 'Golden Threads Formal',
    price: 28000,
    originalPrice: 35000,
    image: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    rating: 4.8,
    reviews: 89,
    badge: 'Limited Edition',
    category: 'Formal'
  },
  {
    id: '3',
    name: 'Festive Bloom Collection',
    price: 22000,
    originalPrice: 28000,
    image: 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    rating: 4.7,
    reviews: 156,
    badge: 'New Arrival',
    category: 'Festive'
  },
  {
    id: '4',
    name: 'Elegant Ivory Suite',
    price: 32000,
    originalPrice: 40000,
    image: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    rating: 4.9,
    reviews: 203,
    badge: 'Customer Favorite',
    category: 'Bridal'
  },
  {
    id: '5',
    name: 'Summer Breeze Casual',
    price: 18000,
    originalPrice: 22000,
    image: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    rating: 4.6,
    reviews: 78,
    category: 'Casual'
  }
];

interface RelatedProductsProps {
  currentProductId: string;
}

export const RelatedProducts: React.FC<RelatedProductsProps> = ({ currentProductId }) => {
  const filteredProducts = relatedProducts.filter(product => product.id !== currentProductId);

  return (
    <div className="mb-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-playfair font-bold text-neutral-900 mb-4">
          You Might Also <span className="text-gradient">Like</span>
        </h2>
        <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
          Discover more beautiful pieces from our collection that complement your style
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <ProductCard product={product} viewMode="grid" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};