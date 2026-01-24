"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";

interface ProductEditProps {
  close: () => void;
  createProduct?: (data: any) => void;
  updateProduct?: (args: { id: string; data: object }) => void;
  product?: any;
}

type StockItem = {
  color: string;
  sizes: { S: number; M: number; L: number; XL: number };
};

const DEFAULT_SIZES = { S: 0, M: 0, L: 0, XL: 0 };

export default function ProductEdit({
  close,
  createProduct,
  updateProduct,
  product,
}: ProductEditProps) {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [price, setPrice] = useState<number>(0);
  const [category, setCategory] = useState<string>("");
  const [brand, setBrand] = useState<string>("");
  const [colors, setColors] = useState<string[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [weatherType, setWeatherType] = useState<string>("all");
  const [discount, setDiscount] = useState<number>(0);
  const [material, setMaterial] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");

  // Store initial values for comparison
  const [initial, setInitial] = useState<any>(null);

  // Helper: ensure all sizes are numbers and not undefined/null
  const normalizeSizes = (sizes: any) => ({
    S: Number(sizes?.S ?? 0),
    M: Number(sizes?.M ?? 0),
    L: Number(sizes?.L ?? 0),
    XL: Number(sizes?.XL ?? 0),
  });

  // When product changes, set all fields, and ensure stock is normalized
  useEffect(() => {
    console.log(product);
  }, []);
  useEffect(() => {
    if (product) {
      setTitle(product.name || "");
      setDescription(product.description || "");
      setPrice(product.price || 0);
      setCategory(product.category || "");
      setBrand(product.brand || "");
      setWeatherType(product.weatherType || "all");
      setDiscount(product.discount || 0);
      setImages([]);
      setExistingImages(product.images || []);
  
      const backendColors = product.colors || [];
      const backendStock = Array.isArray(product.stock)
        ? product.stock.map((item: any) => ({
            color: item.color,
            sizes: normalizeSizes(item.sizes),
          }))
        : [];
  
      // ✅ Set both together
      setColors(backendColors);
  
      const finalStock = backendColors.map((color: string) => {
        const stockItem = backendStock.find((s) => s.color === color);
        return {
          color,
          sizes: normalizeSizes(stockItem?.sizes || DEFAULT_SIZES),
        };
      });
      setStock(finalStock);
  
      setInitial({
        name: product.name || "",
        description: product.description || "",
        price: product.price || 0,
        category: product.category || "",
        brand: product.brand || "",
        colors: backendColors,
        stock: finalStock,
        images: product.images || [],
        weatherType: product.weatherType || "all",
        discount: product.discount || 0,
        fabricDetails: product.fabricDetails || {
          material: "",
          origin: "",
        },
      });
      setMaterial(product.fabricDetails?.material || "");
      setOrigin(product.fabricDetails?.origin || "");
    } else {
      // reset all
      setTitle("");
      setDescription("");
      setPrice(0);
      setCategory("");
      setBrand("");
      setColors([]);
      setStock([]);
      setImages([]);
      setExistingImages([]);
      setWeatherType("all");
      setDiscount(0);
      setInitial(null);
      setMaterial("");
      setOrigin("");
    }
  }, [product]);

  // Auto-suggest fabric details for certain categories
  useEffect(() => {
    if (category.toLowerCase() === "pakistani ladies suits") {
      setMaterial((prev) => prev || "Premium Silk");
      setOrigin((prev) => prev || "Handcrafted in Pakistan");
    }
  }, [category]);
  

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setImages((prev) => [...prev, ...Array.from(files)]);
    }
  };

  function isEqual(a: any, b: any) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: {
      name: string;
      price: number;
      description: string;
      category: string;
      brand: string;
      stock: {
        color: string;
        sizes: { S: number; M: number; L: number; XL: number };
      }[];
      colors: string[];
      images: (string | File)[];
      weatherType: string;
      discount: number;
      fabricDetails: {
        material: string;
        origin: string;
      };
      [key: string]: any;
    } = {
      name: title,
      price: Number(price),
      description,
      category,
      brand,
      stock: Array.isArray(stock)
        ? colors.map((color) => {
            const found = stock.find((item) => item.color === color);
            return {
              color,
              sizes: normalizeSizes(found?.sizes),
            };
          })
        : [],
      colors,
      images: [...existingImages, ...images],
      weatherType,
      discount: Number(discount) || 0,
      fabricDetails: {
        material,
        origin,
      },
    };

    if (product && updateProduct) {
      // Only send changed fields
      const changed: any = {};
      (Object.keys(data) as Array<keyof typeof data>).forEach((key) => {
        if (!isEqual(data[key], initial?.[key])) {
          changed[key] = data[key];
        }
      });
      if (Object.keys(changed).length > 0) {
        updateProduct({ id: product._id, data: changed });
      }
    } else if (createProduct) {
      createProduct(data);
    }
    close();
  };

  // // Ensure stock always has an entry for each color, and preserve backend values
  // useEffect(() => {
  //   setStock((prevStock) => {
  //     return colors.map((color) => {
  //       const existing = prevStock.find((item) => item.color === color);
  //       return {
  //         color,
  //         sizes: normalizeSizes(existing?.sizes || DEFAULT_SIZES),
  //       };
  //     });
  //   });
  // }, [colors]);
  

  return (
    <div className="fixed w-screen h-screen z-[1030] bg-[#0000007a] top-0 left-0">
      <div
        style={{
          position: "absolute",
          transform: "translate(-50%,-50%)",
          left: "50%",
          top: "50%",
        }}
        className="w-[450px] p-4 rounded-lg bg-white max-h-[600px] overflow-auto [&::-webkit-scrollbar]:hidden"
      >
        <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit}>
          <h4 className="text-2xl font-bold">
            {product ? "Edit Product" : "Add New Product"}
          </h4>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Product Images</label>
            <div className="w-full h-[250px] bg-[#989898] relative rounded-md overflow-hidden cursor-pointer flex items-center justify-center">
              <input
                id="fileInput"
                type="file"
                className="hidden"
                onChange={handleImageChange}
                accept="image/*"
                name="images"
                multiple
              />

              <label
                htmlFor="fileInput"
                className="absolute top-[50%] left-[50%] font-bold text-5xl text-white"
                style={{
                  transform: "translate(-50%,-50%)",
                }}
              >
                +
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {/* Existing Images */}
            {existingImages.map((img, idx) => (
              <div
                key={img + idx}
                className="relative w-[80px] h-[80px] rounded overflow-hidden border"
              >
                <Image
                  src={
                    img.startsWith("http") ? img : `http://localhost:5000${img}`
                  }
                  alt="img"
                  width={80}
                  height={80}
                  unoptimized
                  className="object-cover w-full h-full"
                />
                <button
                  type="button"
                  onClick={() =>
                    setExistingImages(
                      existingImages.filter((_, i) => i !== idx)
                    )
                  }
                  className="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full px-2"
                >
                  &times;
                </button>
              </div>
            ))}
            {/* New Images */}
            {images.map((imgFile, idx) => (
              <div
                key={imgFile.name + idx}
                className="relative w-[80px] h-[80px] rounded overflow-hidden border"
              >
                <img
                  src={URL.createObjectURL(imgFile)}
                  alt="New Upload"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full px-2"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>

          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Title</label>
            <input
              type="text"
              placeholder="Enter the title"
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Description</label>
            <textarea
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Category</label>
            <select
              className="w-full bg-white border outline-none cursor-pointer border-[#b2b0b0] rounded-md px-5 py-3"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select Category</option>
              <option value="bridal">Bridal</option>
              <option value="dupatta">Dupatta</option>
              <option value="formal">Formal</option>
              <option value="casual">Casual</option>
              <option value="festive">Festive</option>
              <option value="suit">Suit</option>
              <option value="kurta">Kurta</option>
              <option value="shirt">Shirt</option>
              <option value="embroidered">Embroidered</option>
              <option value="2 piece suit">2 Piece Suit</option>
              <option value="3 piece suit">3 Piece Suit</option>
              <option value="4 piece suit">4 Piece Suit</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Weather Type</label>
            <select
              className="w-full bg-white border outline-none cursor-pointer border-[#b2b0b0] rounded-md px-5 py-3"
              value={weatherType}
              onChange={(e) => setWeatherType(e.target.value)}
              required
            >
              <option value="">Select Type</option>
              <option value="all">All</option>
              <option value="summer">Summer</option>
              <option value="winter">Winter</option>
              <option value="rainy">Rainy</option>
            </select>
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Select Brand</label>
            <select
              className="w-full bg-white border outline-none cursor-pointer border-[#b2b0b0] rounded-md px-5 py-3"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              required
            >
              <option value="">Select Type</option>
              <option value="limelight">LIMELIGHT</option>
              <option value="khaadi">Khaadi</option>
              <option value="sana safinaz">Sana Safinaz</option>
              <option value="gul ahmed">Gul Ahmed</option>
              <option value="alkaram">Alkaram</option>
              <option value="rangvel">Rangvel</option>
              <option value="edenrobe">Edenrobe</option>
              <option value="junaid jamshed">Junaid Jamshed</option>
              <option value="other">Other</option>
              
            </select>
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Colors</label>
            <div className="flex flex-wrap w-full gap-4">
              <input
                type="text"
                placeholder="Add color"
                className="bg-white border outline-none border-[#b2b0b0] rounded-md px-3 py-2 w-[120px]"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.currentTarget.value.trim()) {
                    e.preventDefault();
                    const colorValue = e.currentTarget.value.trim();
                    if (!colors.includes(colorValue)) {
                      setColors([...colors, colorValue]);
                    }
                    e.currentTarget.value = "";
                  }
                }}
              />
              {colors.map((color, index) => (
                <div
                  key={color + index}
                  className="py-2 px-3 rounded-md bg-[#f2f2f2] flex items-center gap-2"
                >
                  <span>{color}</span>
                  <button
                    type="button"
                    className="text-red-500 ml-2"
                    onClick={() =>
                      setColors(colors.filter((_, i) => i !== index))
                    }
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Price</label>
            <input
              type="number"
              placeholder="0"
              value={price}
              min={0}
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              onChange={(e) => setPrice(Number(e.target.value))}
              required
            />
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Discount (%)</label>
            <input
              type="number"
              placeholder="0"
              value={discount}
              min={0}
              max={100}
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </div>
          <div className="w-full flex flex-col gap-4 relative">
            <label className="text-md text-[#747373]">Stock</label>
            {colors.length === 0 ? (
              <div className="text-[#b2b0b0] text-sm">Add colors first</div>
            ) : (
              colors.map((color, index) => {
                // Always get the stockItem for this color, and normalize its sizes
                const stockItem = stock.find((s) => s.color === color) || {
                  color,
                  sizes: { ...DEFAULT_SIZES },
                };
                const sizes = normalizeSizes(stockItem.sizes);

                const updateStock = (
                  size: "S" | "M" | "L" | "XL",
                  value: number
                ) => {
                  setStock((prev) => {
                    const updated = prev.map((item) =>
                      item.color === color
                        ? {
                            ...item,
                            sizes: {
                              ...normalizeSizes(item.sizes),
                              [size]: value,
                            },
                          }
                        : item
                    );
                    return updated;
                  });
                };

                return (
                  <div key={color} className="flex flex-col gap-2">
                    <span className="font-semibold">{color}</span>
                    <div className="flex gap-4">
                      {["S", "M", "L", "XL"].map((size) => (
                        <div key={size} className="flex items-center gap-2">
                          <label htmlFor={`${color}-${size}`}>{size}</label>
                          <input
                            id={`${color}-${size}`}
                            type="number"
                            placeholder="0"
                            value={
                              (
                                stock.find((s) => s.color === color)?.sizes?.[size as "S" | "M" | "L" | "XL"] ??
                                0
                              )
                            }
                            min={0}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              setStock((prev) => {
                                // Find if this color already exists in stock
                                const exists = prev.find((item) => item.color === color);
                                if (exists) {
                                  // Update the size for this color
                                  return prev.map((item) =>
                                    item.color === color
                                      ? {
                                          ...item,
                                          sizes: {
                                            ...normalizeSizes(item.sizes),
                                            [size]: isNaN(value) || value < 0 ? 0 : value,
                                          },
                                        }
                                      : item
                                  );
                                } else {
                                  // Add new color entry
                                  return [
                                    ...prev,
                                    {
                                      color,
                                      sizes: {
                                        ...DEFAULT_SIZES,
                                        [size]: isNaN(value) || value < 0 ? 0 : value,
                                      },
                                    },
                                  ];
                                }
                              });
                            }}
                            className="w-[60px] bg-white border outline-none border-[#b2b0b0] rounded-md px-3 py-2"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {/* Fabric Details */}
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Material</label>
            <input
              type="text"
              placeholder="e.g. Premium Silk"
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              required
            />
          </div>
          <div className="w-full flex flex-col gap-3 relative">
            <label className="text-md text-[#747373]">Origin</label>
            <input
              type="text"
              placeholder="e.g. Handcrafted in Pakistan"
              className="w-full bg-white border outline-none border-[#b2b0b0] rounded-md px-5 py-3"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-5 justify-end mt-5">
            <button
              type="button"
              className="p-3 px-10 rounded-lg font-semibold text-[#747373] cursor-pointer w-fit bg-white border border-[#b2b0b0]"
              onClick={close}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="p-3 btn-primary w-fit cursor-pointer bg-white border border-[#b2b0b0]"
            >
              {product ? "Update Product" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
