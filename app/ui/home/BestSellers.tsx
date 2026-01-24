import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import ProductComponent from "../product/PorductComponent"; // Fixed import casing
import { useProducts } from "@/app/lib/contexts/client/ProductsContext";


const BestSellers: React.FC = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const {products,getProducts} = useProducts();

  
  useEffect(() => {
    getProducts(true);
  }, [getProducts]);
  
  return (
    <section
      ref={ref}
      className="py-24 bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-neutral-900 mb-6">
            Best <span className="text-gradient">Products</span>
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Discover our most loved pieces, chosen by customers for their
            exceptional quality, design, and timeless appeal.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {products.map((product, index) => (
            <ProductComponent
              key={product._id}
              product={product}
              index={index}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-12"
        >
          <Link
            href="/products"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <span>View All Products</span>
            <ShoppingBag className="h-5 w-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default BestSellers;
