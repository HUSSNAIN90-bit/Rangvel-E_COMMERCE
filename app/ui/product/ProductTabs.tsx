'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, Shield, RotateCcw, Scissors } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  features: string[];
  fabric: string;
  care: string;
  origin: string;
}

interface ProductTabsProps {
  product: Product;
}

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'fabric', label: 'Fabric & Care' },
  { id: 'shipping', label: 'Shipping & Returns' }
];

export default function ProductTabs({ product }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState('description');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'description':
        return (
          <div className="prose prose-neutral max-w-none">
            <p className="text-neutral-600 leading-relaxed mb-6">
              {product.description}
            </p>
            <p className="text-neutral-600 leading-relaxed">
              This exquisite piece represents the pinnacle of Pakistani fashion craftsmanship. 
              Each suit is carefully constructed by skilled artisans who have perfected their 
              craft over generations. The attention to detail is evident in every stitch, 
              from the intricate embroidery patterns to the precise tailoring that ensures 
              a perfect fit.
            </p>
          </div>
        );

      case 'features':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Key Features</h3>
            <ul className="space-y-3">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-neutral-600">{feature}</span>
                </li>
              ))}
            </ul>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-neutral-50 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <Scissors className="h-5 w-5 text-gold-600" />
                  <h4 className="font-semibold text-neutral-900">Custom Tailoring</h4>
                </div>
                <p className="text-sm text-neutral-600">
                  Professional alterations available to ensure the perfect fit for your body type.
                </p>
              </div>
              
              <div className="bg-neutral-50 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <Shield className="h-5 w-5 text-gold-600" />
                  <h4 className="font-semibold text-neutral-900">Quality Guarantee</h4>
                </div>
                <p className="text-sm text-neutral-600">
                  100% authentic materials and craftsmanship backed by our quality guarantee.
                </p>
              </div>
            </div>
          </div>
        );

      case 'fabric':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Fabric Details</h3>
              <div className="bg-neutral-50 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-neutral-900 mb-2">Material</h4>
                    <p className="text-neutral-600">{product.fabric}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900 mb-2">Origin</h4>
                    <p className="text-neutral-600">{product.origin}</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Care Instructions</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-neutral-600">{product.care}</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-neutral-600">Store in a cool, dry place away from direct sunlight</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-neutral-600">Use padded hangers to maintain shape</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-gold-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-neutral-600">Iron on low heat with a pressing cloth</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'shipping':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-neutral-50 rounded-lg">
                <Truck className="h-8 w-8 text-gold-600 mx-auto mb-3" />
                <h4 className="font-semibold text-neutral-900 mb-2">Free Shipping</h4>
                <p className="text-sm text-neutral-600">On orders over ₨25,000</p>
              </div>
              
              <div className="text-center p-6 bg-neutral-50 rounded-lg">
                <Shield className="h-8 w-8 text-gold-600 mx-auto mb-3" />
                <h4 className="font-semibold text-neutral-900 mb-2">Secure Packaging</h4>
                <p className="text-sm text-neutral-600">Protected during transit</p>
              </div>
              
              <div className="text-center p-6 bg-neutral-50 rounded-lg">
                <RotateCcw className="h-8 w-8 text-gold-600 mx-auto mb-3" />
                <h4 className="font-semibold text-neutral-900 mb-2">Easy Returns</h4>
                <p className="text-sm text-neutral-600">30-day return policy</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-neutral-900">Shipping Information</h3>
              <div className="space-y-3 text-sm text-neutral-600">
                <p>• Standard delivery: 3-5 business days (₨200)</p>
                <p>• Express delivery: 1-2 business days (₨500)</p>
                <p>• Free shipping on orders over ₨25,000</p>
                <p>• International shipping available to 25+ countries</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-neutral-900">Return Policy</h3>
              <div className="space-y-3 text-sm text-neutral-600">
                <p>• 30-day return window from delivery date</p>
                <p>• Items must be in original condition with tags attached</p>
                <p>• Free return shipping for defective items</p>
                <p>• Refunds processed within 5-7 business days</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-luxury p-8">
      {/* Tab Navigation */}
      <div className="border-b border-neutral-200 mb-8">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-300 ${
                activeTab === tab.id
                  ? 'border-gold-500 text-gold-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {renderTabContent()}
      </motion.div>
    </div>
  );
}