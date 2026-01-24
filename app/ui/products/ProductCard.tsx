import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Heart, ShoppingBag, Eye, Share2 } from 'lucide-react';
import { useWishlistStore } from '../../lib/wishlistStore';
import { useCartStore } from '../../lib/cartStore';

interface Product {
  _id: string;
  name: string;
  price: number;
  discountedPrice?: number;
  images: string[];
  averageRating?: number;
  ratings?: { user: string; rating: number; comment?: string }[];
  stock?: {
    color: string;
    sizes: {
      S: number;
      M: number;
      L: number;
      XL: number;
    };
  }[];
  fabricDetails?: {
    material?: string;
    origin?: string;
    careInstructions?: string[];
  };
}

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, viewMode }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  // read cart items and actions so UI updates reactively when backend changes
  const { items: cartItems = [], addItem: addToCart, updateQuantity, removeItem } = useCartStore();

  // find a cart item that corresponds to this product. Backend may store productId as
  // a string or an object with _id/id. Check common shapes to be robust.
  const cartItem = cartItems.find((it: any) => {
    const pid = it?.productId;
    if (!pid) return false;
    if (typeof pid === 'string') return pid === product._id;
    if (typeof pid === 'object') {
      return pid._id === product._id || pid.id === product._id || pid.productId === product._id;
    }
    return false;
  });

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist({
        id: product._id,
        name: product.name,
        price: product.discountedPrice || product.price,
        image: product.images[0] || '',
        originalPrice: product.price
      });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // call store addItem (expects productId string and quantity/size per store API)
    addToCart({ productId: product._id, quantity: 1, size: 'M' });
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem) {
      addToCart({ productId: product._id, quantity: 1, size: 'M' });
      return;
    }
    // updateQuantity expects cart item id and new quantity
    updateQuantity?.(cartItem._id, cartItem.quantity + 1);
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem) return;
    const next = cartItem.quantity - 1;
    if (next <= 0) {
      removeItem?.(cartItem._id);
    } else {
      updateQuantity?.(cartItem._id, next);
    }
  };

  if (viewMode === 'list') {
    return (
      <Link href={`/product/${product._id}`} className="block">
        <div className="bg-white rounded-xl shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden">
          <div className="flex">
            <div className="relative w-48 h-48 flex-shrink-0">
              <img
                src={product.images[0] || '/placeholder-image.jpg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.discountedPrice && product.discountedPrice < product.price && (
                <div className="absolute top-4 left-4">
                  <span className="bg-gold-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Sale
                  </span>
                </div>
              )}
            </div>
            
            <div className="flex-1 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.averageRating || 0)
                            ? 'text-gold-500 fill-current'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                    <span className="text-sm text-neutral-600 ml-2">
                      ({product.ratings?.length || 0})
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">
                    {product.name}
                  </h3>

                  <p className="text-sm text-neutral-600 mb-4">
                    Material: {product.fabricDetails?.material || 'Premium Fabric'}
                  </p>

                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-2xl font-bold text-neutral-900">
                      ₨{(product.discountedPrice || product.price).toLocaleString()}
                    </span>
                    {product.discountedPrice && product.discountedPrice < product.price && (
                      <span className="text-lg text-neutral-500 line-through">
                        ₨{product.price.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {product.discountedPrice && product.discountedPrice < product.price && (
                    <div className="mb-4">
                      <span className="text-sm text-green-600 font-medium">
                        Save ₨{(product.price - product.discountedPrice).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-2 ml-4">
                  <button
                    onClick={handleWishlistToggle}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      isInWishlist(product._id)
                        ? 'bg-red-500 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-red-50 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
                  </button>

                  {/* If item exists in cart show quantity controls */}
                  {cartItem ? (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleDecrease}
                        className="p-2 bg-neutral-100 rounded-full"
                      >
                        -
                      </button>
                      <span className="px-2">{cartItem.quantity}</span>
                      <button
                        onClick={handleIncrease}
                        className="p-2 bg-neutral-100 rounded-full"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleAddToCart}
                      className="p-2 bg-gold-600 hover:bg-gold-700 text-white rounded-full transition-colors duration-300"
                    >
                      <ShoppingBag className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/product/${product._id}`} className="block group">
      <div
        className="bg-white rounded-xl shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative overflow-hidden">
          <img
            src={product.images[0] || '/placeholder-image.jpg'}
            alt={product.name}
            className="w-full h-80 object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          {/* Badge */}
          {product.discountedPrice && product.discountedPrice < product.price && (
            <div className="absolute top-4 left-4">
              <span className="bg-gold-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Sale
              </span>
            </div>
          )}

          {/* Wishlist Button */}
          <button
            onClick={handleWishlistToggle}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 ${
              isInWishlist(product._id)
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-neutral-600 hover:bg-white hover:text-red-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
          </button>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
            transition={{ duration: 0.3 }}
            className="absolute bottom-4 left-4 right-4"
          >
            <div className="flex space-x-2">
              <button className="flex-1 bg-white/90 backdrop-blur-sm text-neutral-900 text-center py-2 px-4 rounded-lg font-medium hover:bg-white transition-colors duration-300 flex items-center justify-center space-x-2">
                <Eye className="h-4 w-4" />
                <span>Quick View</span>
              </button>
              {/* grid view: show qty controls if in cart */}
              {cartItem ? (
                <div className="flex items-center space-x-2 bg-white/90 p-2 rounded-lg">
                  <button onClick={handleDecrease} className="px-3 py-1 bg-neutral-100 rounded">-</button>
                  <span className="px-2">{cartItem.quantity}</span>
                  <button onClick={handleIncrease} className="px-3 py-1 bg-neutral-100 rounded">+</button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="bg-gold-600 hover:bg-gold-700 text-white p-2 rounded-lg transition-colors duration-300"
                >
                  <ShoppingBag className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>

        <div className="p-6">
          <div className="flex items-center space-x-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.floor(product.averageRating || 0)
                    ? 'text-gold-500 fill-current'
                    : 'text-neutral-300'
                }`}
              />
            ))}
            <span className="text-sm text-neutral-600 ml-2">
              ({product.ratings?.length || 0})
            </span>
          </div>

          <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-gold-600 transition-colors duration-300">
            {product.name}
          </h3>

          <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-neutral-900">
              ₨{(product.discountedPrice || product.price).toLocaleString()}
            </span>
            {product.discountedPrice && product.discountedPrice < product.price && (
              <span className="text-sm text-neutral-500 line-through">
                ₨{product.price.toLocaleString()}
              </span>
            )}
          </div>

          {product.discountedPrice && product.discountedPrice < product.price && (
            <div className="mt-2">
              <span className="text-sm text-green-600 font-medium">
                Save ₨{(product.price - product.discountedPrice).toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};