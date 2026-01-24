"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Rotate3D,
} from "lucide-react";
import { useProducts } from "@/app/lib/contexts/admin/ProductsContext";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct as updateProductApi,
} from "@/app/lib/services/admin/fetchProducts";
import ProductEdit from "./ProductEdit";
import { useRef, useCallback } from "react";
import Image from "next/image";
import Loader from "./loader";

export const ProductManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("any");
  const { products, setProducts, getProducts, search, category, setCategory, setSearch, hasMore, loading } =
    useProducts();
  const [isProductEdit, setIsProductEdit] = useState(false);
  const [editProduct, setEditProduct] = useState<any | null>(null); // Track product being edited
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle Enter key to trigger search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (document.activeElement === inputRef.current && e.key === "Enter") {
        setSearch(searchTerm);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [searchTerm, setSearch]);

  useEffect(() => {
    getProducts(true);
  }, [category, search]);

  // Infinite scroll observer
  const observer = useRef<IntersectionObserver | null>(null);
  const lastProductRef = useCallback(
    (node: HTMLTableRowElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new window.IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          getProducts();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, getProducts]
  );

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await deleteProduct(id);
      if (res.status === "success") {
        setProducts(products.filter((product: any) => product._id !== id));
      }
    } catch (error) {}
  };

  const handleCreateProduct = async (data: object) => {
    const res = await createProduct(data);
    if (res.status === "success") {
      setProducts([...products, res.product]);
    }
  };

  const handleUpdateProduct = async ({
    id,
    data,
  }: {
    id: string;
    data: object;
  }) => {
    const res = await updateProductApi({ id, data });
    if (res.status === "success") {
      setProducts(
        products.map((product: any) =>
          product._id === id ? { ...product, ...res.product } : product
        )
      );
    }
  };

  // Open modal for editing
  const openEditModal = (product: any) => {
    setEditProduct(product);
    setIsProductEdit(true);
  };

  // Close modal and reset editProduct
  const closeProductEdit = () => {
    setIsProductEdit(false);
    setEditProduct(null);
  };

  const filterProducts = () => {
    setCategory(filterCategory);
  };

  return (
    <div className="space-y relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">
            Product Management
          </h1>
          <p className="text-neutral-600">Manage your product catalog</p>
        </div>

        <button
          className="btn-primary flex items-center space-x-2"
          onClick={() => {
            setEditProduct(null); // For create mode
            setIsProductEdit(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-luxury p-6 mt-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                ref={inputRef}
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-[#d97706] focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value.toLowerCase());
            }}
            className="border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#d97706] focus:border-transparent"
          >
            <option value="all">All Categories</option>
            <option value="bridal">Bridal</option>
            <option value="formal">Formal</option>
            <option value="casual">Casual</option>
            <option value="festive">Festive</option>
          </select>

          <button className="btn-outline flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-xl shadow-luxury overflow-hidden mt-5"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Product
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Category
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Discount
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Price
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Stock
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Sold
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {products?.map((product: any, index: number) => {
                const isLast = index === products.length - 1;
                return (
                  <tr
                    key={product._id}
                    ref={isLast ? lastProductRef : null}
                    className="border-b border-neutral-100"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        {product.images && product.images.length > 0 && (
                          <div className="w-12 h-12 relative">
                            <Image
                              src={`http://localhost:5000${product.images[0]}`}
                              alt={product.name}
                              width={48}
                              height={48}
                              className="object-cover rounded-lg"
                              style={{ width: "48px", height: "48px" }}
                              unoptimized
                            />
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-neutral-900">
                            {product.name.length > 29
                              ? (() => {
                                  const truncated = product.name.slice(0, 29);
                                  const match = truncated.match(/^(.*?)(\w+)?$/);
                                  if (!match) return truncated + "...";
                                  // Remove partial last word if any
                                  const lastSpace = truncated.lastIndexOf(" ");
                                  if (lastSpace === -1) return truncated + "...";
                                  return truncated.slice(0, lastSpace) + "...";
                                })()
                              : product.name}
                          </div>
                          <div className="text-sm text-neutral-600">
                            ID: {product._id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {product.category}
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {product.discount ? `${product.discount}%` : "-"}
                    </td>
                    <td className="py-4 px-6 font-medium text-neutral-900">
                      ₨{product.discountedPrice}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`font-medium ${
                          (() => {
                            // Calculate total stock
                            let totalStock = 0;
                            if (product.stock && Array.isArray(product.stock)) {
                              totalStock = product.stock.reduce(
                                (
                                  total: number,
                                  item: {
                                    sizes?: {
                                      S?: number;
                                      M?: number;
                                      L?: number;
                                      XL?: number;
                                    };
                                  }
                                ) =>
                                  total +
                                  (item.sizes?.S || 0) +
                                  (item.sizes?.M || 0) +
                                  (item.sizes?.L || 0) +
                                  (item.sizes?.XL || 0),
                                0
                              );
                            }
                            if (totalStock > 10) return "text-green-600";
                            if (totalStock > 0) return "text-orange-600";
                            return "text-red-600";
                          })()
                        }`}
                      >
                        {product.stock && Array.isArray(product.stock)
                          ? product.stock.reduce(
                              (
                                total: number,
                                item: {
                                  sizes?: {
                                    S?: number;
                                    M?: number;
                                    L?: number;
                                    XL?: number;
                                  };
                                }
                              ) =>
                                total +
                                (item.sizes?.S || 0) +
                                (item.sizes?.M || 0) +
                                (item.sizes?.L || 0) +
                                (item.sizes?.XL || 0),
                              0
                            )
                          : 0}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {typeof product.sold === "number" ? product.sold : 0}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-neutral-600 hover:text-blue-600 transition-colors cursor-pointer duration-300">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          className="p-2 text-neutral-600 hover:text-yellow-600 transition-colors cursor-pointer duration-300"
                          onClick={() => openEditModal(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="p-2 text-neutral-600 hover:text-red-600 transition-colors cursor-pointer duration-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
      {isProductEdit && (
        <ProductEdit
          close={closeProductEdit}
          createProduct={handleCreateProduct}
          updateProduct={handleUpdateProduct}
          product={editProduct} // Pass product for edit mode, null for create
        />
      )}
      {loading && <Loader />}
      {
        products.length === 0 && !loading && (
          <div className="text-center text-neutral-500 py-10">
            No products found
          </div>
        )
      }
    </div>
  );
};
