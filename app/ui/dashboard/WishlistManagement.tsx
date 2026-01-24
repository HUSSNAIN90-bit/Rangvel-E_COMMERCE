import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, Share2 } from 'lucide-react';
import { useWishlistStore } from '../../store/wishlistStore';
import { useCartStore } from '../../store/cartStore';
import { Link } from 'react-router-dom';

export const WishlistManagement: React.FC = () => {
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();

  const handleAddToCart = (item: any) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      size: 'M' // Default size
    });
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="h-12 w-12 text-neutral-400" />
        </div>
        <h2 className="text-2xl font-playfair font-bold text-neutral-900 mb-4">
          Your wishlist is empty
        </h2>
        <p className="text-neutral-600 mb-8">
          Save items you love to your wishlist and shop them later.
        </p>
        <Link to="/products" className="btn-primary">
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">My Wishlist</h1>
          <p className="text-neutral-600">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="btn-outline flex items-center space-x-2">
            <Share2 className="h-4 w-4" />
            <span>Share Wishlist</span>
          </button>
          
          {items.length > 0 && (
            <button
              onClick={clearWishlist}
              className="btn-outline text-red-600 border-red-300 hover:bg-red-50"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-luxury overflow-hidden group"
          >
            <div className="relative">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              
              {/* Remove Button */}
              <button
                onClick={() => removeItem(item.id)}
                className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors duration-300"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </button>

              {/* Discount Badge */}
              {item.originalPrice && (
                <div className="absolute top-4 left-4">
                  <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                  </span>
                </div>
              )}
            </div>

            <div className="p-6">
              <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-gold-600 transition-colors duration-300">
                {item.name}
              </h3>

              <div className="flex items-center space-x-2 mb-4">
                <span className="text-lg font-bold text-neutral-900">
                  ₨{item.price.toLocaleString()}
                </span>
                {item.originalPrice && (
                  <span className="text-sm text-neutral-500 line-through">
                    ₨{item.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              <div className="flex space-x-2">
                <Link
                  to={`/product/${item.id}`}
                  className="flex-1 btn-secondary text-center"
                >
                  View Details
                </Link>
                
                <button
                  onClick={() => handleAddToCart(item)}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Wishlist Actions */}
      {items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-xl shadow-luxury p-6"
        >
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Wishlist Actions
          </h3>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="btn-primary flex items-center justify-center space-x-2">
              <ShoppingBag className="h-4 w-4" />
              <span>Add All to Cart</span>
            </button>
            
            <button className="btn-outline flex items-center justify-center space-x-2">
              <Share2 className="h-4 w-4" />
              <span>Share with Friends</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};