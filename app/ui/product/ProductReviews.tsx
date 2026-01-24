import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ThumbsUp, MessageCircle, Filter } from 'lucide-react';

const reviews = [
  {
    id: 1,
    user: {
      name: 'Ayesha Khan',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
      verified: true
    },
    rating: 5,
    date: '2024-01-15',
    title: 'Absolutely stunning!',
    content: 'This bridal suite exceeded all my expectations. The embroidery work is exquisite, and the fabric quality is premium. I felt like a queen on my wedding day. The fit was perfect, and I received countless compliments. Highly recommend RANGVEL for anyone looking for authentic Pakistani bridal wear.',
    helpful: 24,
    images: [
      'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
    ]
  },
  {
    id: 2,
    user: {
      name: 'Fatima Ahmed',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
      verified: true
    },
    rating: 5,
    date: '2024-01-10',
    title: 'Perfect for my sister\'s wedding',
    content: 'Ordered this for my sister\'s wedding and it was perfect. The color was exactly as shown in the pictures, and the quality is outstanding. The customer service was also very helpful with sizing questions. Will definitely order again!',
    helpful: 18
  },
  {
    id: 3,
    user: {
      name: 'Zara Malik',
      avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
      verified: false
    },
    rating: 4,
    date: '2024-01-05',
    title: 'Beautiful but runs small',
    content: 'The suit is absolutely beautiful and the craftsmanship is excellent. However, it runs a bit small, so I would recommend ordering a size up. The embroidery details are stunning and the fabric feels luxurious.',
    helpful: 12
  }
];

interface ProductReviewsProps {
  productId: string;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const [sortBy, setSortBy] = useState('newest');
  const [filterRating, setFilterRating] = useState('all');

  const averageRating = 4.9;
  const totalReviews = 127;
  const ratingDistribution = [
    { stars: 5, count: 98, percentage: 77 },
    { stars: 4, count: 23, percentage: 18 },
    { stars: 3, count: 4, percentage: 3 },
    { stars: 2, count: 2, percentage: 2 },
    { stars: 1, count: 0, percentage: 0 }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-luxury p-8 mb-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-playfair font-bold text-neutral-900">
          Customer Reviews
        </h2>
        <button className="btn-outline flex items-center space-x-2">
          <MessageCircle className="h-4 w-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Rating Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8 pb-8 border-b border-neutral-200">
        <div className="text-center">
          <div className="text-4xl font-bold text-neutral-900 mb-2">
            {averageRating}
          </div>
          <div className="flex items-center justify-center space-x-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-5 w-5 ${
                  i < Math.floor(averageRating)
                    ? 'text-gold-500 fill-current'
                    : 'text-neutral-300'
                }`}
              />
            ))}
          </div>
          <div className="text-sm text-neutral-600">
            Based on {totalReviews} reviews
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="space-y-2">
            {ratingDistribution.map((rating) => (
              <div key={rating.stars} className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 w-16">
                  <span className="text-sm text-neutral-600">{rating.stars}</span>
                  <Star className="h-3 w-3 text-gold-500 fill-current" />
                </div>
                <div className="flex-1 bg-neutral-200 rounded-full h-2">
                  <div
                    className="bg-gold-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${rating.percentage}%` }}
                  />
                </div>
                <div className="text-sm text-neutral-600 w-12 text-right">
                  {rating.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-neutral-500" />
            <span className="text-sm font-medium text-neutral-700">Filter by:</span>
          </div>
          <select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            className="text-sm border border-neutral-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="text-sm border border-neutral-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest">Highest Rated</option>
          <option value="lowest">Lowest Rated</option>
          <option value="helpful">Most Helpful</option>
        </select>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="border-b border-neutral-200 pb-6 last:border-b-0"
          >
            <div className="flex items-start space-x-4">
              <img
                src={review.user.avatar}
                alt={review.user.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className="font-semibold text-neutral-900">
                    {review.user.name}
                  </h4>
                  {review.user.verified && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      Verified Purchase
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? 'text-gold-500 fill-current'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-neutral-500">
                    {new Date(review.date).toLocaleDateString()}
                  </span>
                </div>

                <h5 className="font-semibold text-neutral-900 mb-2">
                  {review.title}
                </h5>

                <p className="text-neutral-600 mb-4 leading-relaxed">
                  {review.content}
                </p>

                {review.images && (
                  <div className="flex space-x-2 mb-4">
                    {review.images.map((image, idx) => (
                      <img
                        key={idx}
                        src={image}
                        alt={`Review image ${idx + 1}`}
                        className="w-16 h-16 rounded-lg object-cover cursor-pointer hover:opacity-80 transition-opacity duration-300"
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center space-x-4">
                  <button className="flex items-center space-x-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors duration-300">
                    <ThumbsUp className="h-4 w-4" />
                    <span>Helpful ({review.helpful})</span>
                  </button>
                  <button className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors duration-300">
                    Reply
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center mt-8">
        <button className="btn-outline">
          Load More Reviews
        </button>
      </div>
    </div>
  );
};