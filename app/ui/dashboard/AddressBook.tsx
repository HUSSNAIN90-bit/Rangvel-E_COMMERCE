"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, Plus, Edit, Trash2, Home, Building, Loader2 } from "lucide-react";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  type Address,
  type AddressPayload,
} from "@/app/lib/services/client/addressApi";

const defaultFormState: AddressPayload = {
  type: "home",
  title: "",
  name: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Pakistan",
  phone: "",
  isDefault: false,
};

export const AddressBook = () => {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAddresses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAddresses();
      setAddresses(list);
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) {
        router.replace("/login");
        return;
      }
      setError("Failed to load addresses.");
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const getAddressIcon = (type: string) => {
    switch (type) {
      case "home":
        return Home;
      case "office":
        return Building;
      default:
        return MapPin;
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) router.replace("/login");
      else setError("Failed to delete address.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress(id);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id }))
      );
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) router.replace("/login");
      else setError("Failed to set default address.");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: AddressPayload = {
      type: (formData.get("type") as AddressPayload["type"]) || "home",
      title: (formData.get("title") as string) || "",
      name: (formData.get("name") as string) || "",
      address: (formData.get("address") as string) || "",
      city: (formData.get("city") as string) || "",
      state: (formData.get("state") as string) || "",
      postalCode: (formData.get("postalCode") as string) || "",
      country: "Pakistan",
      phone: (formData.get("phone") as string) || "",
      isDefault: !!formData.get("isDefault"),
    };

    setSaving(true);
    setError(null);
    try {
      if (editingAddress) {
        const updated = await updateAddress(editingAddress.id, payload);
        setAddresses((prev) =>
          prev.map((a) => (a.id === editingAddress.id ? updated : a))
        );
        setEditingAddress(null);
      } else {
        const added = await addAddress(payload);
        setAddresses((prev) =>
          added.isDefault
            ? prev.map((a) => ({ ...a, isDefault: false })).concat(added)
            : prev.concat(added)
        );
        setShowAddForm(false);
      }
      form.reset();
    } catch (err: unknown) {
      const ax = err as { response?: { status: number; data?: { message?: string } } };
      if (ax.response?.status === 401) router.replace("/login");
      else setError(ax.response?.data?.message || "Failed to save address.");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (address: Address) => {
    setEditingAddress(address);
    setShowAddForm(false);
  };

  const closeEdit = () => {
    setEditingAddress(null);
  };

  const isFormOpen = showAddForm || !!editingAddress;
  const formInitial = editingAddress
    ? {
        type: editingAddress.type,
        title: editingAddress.title,
        name: editingAddress.name,
        address: editingAddress.address,
        city: editingAddress.city,
        state: editingAddress.state,
        postalCode: editingAddress.postalCode,
        phone: editingAddress.phone,
        isDefault: editingAddress.isDefault,
      }
    : defaultFormState;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">
            Address Book
          </h1>
          <p className="text-neutral-600">Manage your delivery addresses</p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(true);
            setEditingAddress(null);
          }}
          className="btn-primary flex items-center space-x-2"
          type="button"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-gold-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((address, index) => {
            const Icon = getAddressIcon(address.type);
            return (
              <motion.div
                key={address.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`bg-white rounded-xl shadow-luxury p-6 relative ${
                  address.isDefault ? "ring-2 ring-gold-500" : ""
                }`}
              >
                {address.isDefault && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-gold-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                      Default
                    </span>
                  </div>
                )}

                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-neutral-100 rounded-lg">
                    <Icon className="h-6 w-6 text-neutral-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                      {address.title}
                    </h3>
                    <div className="space-y-1 text-sm text-neutral-600 mb-4">
                      <div className="font-medium text-neutral-900">
                        {address.name}
                      </div>
                      <div>{address.address}</div>
                      <div>
                        {address.city}, {address.state} {address.postalCode}
                      </div>
                      <div>{address.country}</div>
                      <div>{address.phone}</div>
                    </div>
                    <div className="flex items-center flex-wrap gap-3">
                      <button
                        onClick={() => openEdit(address)}
                        className="text-gold-600 hover:text-gold-700 font-medium text-sm flex items-center space-x-1"
                        type="button"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                      {!address.isDefault && (
                        <button
                          className="text-neutral-600 hover:text-neutral-900 font-medium text-sm"
                          type="button"
                          onClick={() => handleSetDefault(address.id)}
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center space-x-1 disabled:opacity-50"
                        type="button"
                        onClick={() => handleDelete(address.id)}
                        disabled={deletingId === address.id}
                      >
                        {deletingId === address.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!loading && addresses.length === 0 && !isFormOpen && (
        <div className="text-center py-12 bg-white rounded-xl shadow-luxury">
          <MapPin className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No addresses yet
          </h3>
          <p className="text-neutral-600 mb-6">
            Add a delivery address to use at checkout.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Address</span>
          </button>
        </div>
      )}

      {isFormOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-luxury p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-neutral-900">
              {editingAddress ? "Edit Address" : "Add New Address"}
            </h2>
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingAddress(null);
              }}
              className="text-neutral-500 hover:text-neutral-700 text-2xl leading-none"
              type="button"
            >
              ×
            </button>
          </div>

          <form
            key={editingAddress?.id ?? "new"}
            className="space-y-6"
            onSubmit={handleSubmit}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="type"
                >
                  Address Type
                </label>
                <select
                  id="type"
                  name="type"
                  className="input-luxury"
                  defaultValue={formInitial.type}
                >
                  <option value="home">Home</option>
                  <option value="office">Office</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="title"
                >
                  Address Title
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  className="input-luxury"
                  placeholder="e.g., Home, Office"
                  required
                  defaultValue={formInitial.title}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="name"
                >
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  className="input-luxury"
                  placeholder="Enter full name"
                  required
                  defaultValue={formInitial.name}
                />
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="phone"
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  className="input-luxury"
                  placeholder="+92 300 1234567"
                  required
                  defaultValue={formInitial.phone}
                />
              </div>
            </div>

            <div>
              <label
                className="block text-sm font-medium text-neutral-700 mb-2"
                htmlFor="address"
              >
                Street Address
              </label>
              <input
                type="text"
                name="address"
                id="address"
                className="input-luxury"
                placeholder="House number, street name"
                required
                defaultValue={formInitial.address}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="city"
                >
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  id="city"
                  className="input-luxury"
                  placeholder="City"
                  required
                  defaultValue={formInitial.city}
                />
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="state"
                >
                  State/Province
                </label>
                <select
                  id="state"
                  name="state"
                  className="input-luxury"
                  required
                  defaultValue={formInitial.state}
                >
                  <option value="">Select State</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Sindh">Sindh</option>
                  <option value="KPK">Khyber Pakhtunkhwa</option>
                  <option value="Balochistan">Balochistan</option>
                </select>
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-neutral-700 mb-2"
                  htmlFor="postalCode"
                >
                  Postal Code
                </label>
                <input
                  type="text"
                  name="postalCode"
                  id="postalCode"
                  className="input-luxury"
                  placeholder="Postal code"
                  required
                  defaultValue={formInitial.postalCode}
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isDefault"
                name="isDefault"
                className="rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
                defaultChecked={formInitial.isDefault}
              />
              <label
                htmlFor="isDefault"
                className="ml-2 text-sm text-neutral-700"
              >
                Set as default address
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingAddress(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex items-center space-x-2"
                disabled={saving}
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{saving ? "Saving..." : "Save Address"}</span>
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
};
