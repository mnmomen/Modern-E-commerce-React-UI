import React, { createContext, useContext, useState, useEffect } from 'react';
import { categoryService } from '@/services/categoryService';

const CategoryContext = createContext();

const CACHE_KEY = 'sholok_categories_cache';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

// Static fallback categories — shown when API is unavailable
const FALLBACK_CATEGORIES = [
  { _id: 'f1', name: 'Fresh Fruits & Vegetables', nameBn: 'তাজা ফল ও সবজি', slug: 'fresh-produce', icon: '🥦', subcategories: [
    { _id: 'f1a', name: 'Fresh Vegetables', nameBn: 'তাজা সবজি', slug: 'fresh-vegetables', icon: '🥕' },
    { _id: 'f1b', name: 'Fresh Fruits', nameBn: 'তাজা ফল', slug: 'fresh-fruits', icon: '🍎' },
  ]},
  { _id: 'f2', name: 'Rice, Flour & Grain', nameBn: 'চাল, আটা ও দানা', slug: 'rice-flour-grain', icon: '🌾', subcategories: [
    { _id: 'f2a', name: 'Rice', nameBn: 'চাল', slug: 'rice', icon: '🍚' },
  ]},
  { _id: 'f3', name: 'Cooking Essentials', nameBn: 'রান্নার প্রয়োজনীয়তা', slug: 'cooking-essentials', icon: '🫙', subcategories: [
    { _id: 'f3a', name: 'Edible Oil', nameBn: 'ভোজ্য তেল', slug: 'edible-oil', icon: '🛢️' },
    { _id: 'f3b', name: 'Spices', nameBn: 'মসলা', slug: 'spices', icon: '🌶️' },
  ]},
  { _id: 'f4', name: 'Dairy & Eggs', nameBn: 'দুগ্ধজাত ও ডিম', slug: 'dairy-eggs', icon: '🥚', subcategories: [
    { _id: 'f4a', name: 'Eggs', nameBn: 'ডিম', slug: 'eggs', icon: '🥚' },
    { _id: 'f4b', name: 'Milk', nameBn: 'দুধ', slug: 'milk', icon: '🥛' },
  ]},
  { _id: 'f5', name: 'Snacks & Beverages', nameBn: 'স্ন্যাকস ও পানীয়', slug: 'snacks-beverages', icon: '🍪', subcategories: [
    { _id: 'f5a', name: 'Biscuits & Cookies', nameBn: 'বিস্কুট', slug: 'biscuits-and-cookies', icon: '🍪' },
    { _id: 'f5b', name: 'Tea & Coffee', nameBn: 'চা ও কফি', slug: 'tea-and-coffee', icon: '☕' },
  ]},
  { _id: 'f6', name: 'Personal Care', nameBn: 'ব্যক্তিগত যত্ন', slug: 'personal-care', icon: '🧴', subcategories: [] },
  { _id: 'f7', name: 'Home Cleaning', nameBn: 'গৃহ পরিষ্কার', slug: 'home-cleaning', icon: '🧹', subcategories: [] },
  { _id: 'f8', name: 'Baby Care', nameBn: 'শিশু যত্ন', slug: 'baby-care', icon: '👶', subcategories: [
    { _id: 'f8a', name: 'Baby Food', nameBn: 'শিশু খাদ্য', slug: 'baby-food', icon: '🍼' },
  ]},
  { _id: 'f9', name: 'Frozen Foods', nameBn: 'হিমায়িত খাবার', slug: 'frozen-foods', icon: '❄️', subcategories: [] },
  { _id: 'f10', name: 'Gadgets & Electronics', nameBn: 'গ্যাজেট', slug: 'gadgets', icon: '📱', subcategories: [] },
];

const readCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    if (Date.now() - timestamp < CACHE_DURATION) return data;
    return null;
  } catch {
    return null;
  }
};

const writeCache = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {}
};

export const useCategories = () => {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error('useCategories must be used within CategoryProvider');
  }
  return context;
};

export const CategoryProvider = ({ children }) => {
  const cached = readCache();
  const [categories, setCategories] = useState(cached || FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(false); // start false — fallback shown immediately
  const [error, setError] = useState(null);

  const fetchCategories = async (force = false) => {
    if (!force) {
      const cached = readCache();
      if (cached) {
        setCategories(cached);
        setLoading(false);
        return cached;
      }
    }
    try {
      setLoading(true);
      setError(null);
      const data = await categoryService.getPublicAll();
      const arr = Array.isArray(data) && data.length > 0 ? data : FALLBACK_CATEGORIES;
      setCategories(arr);
      if (Array.isArray(data) && data.length > 0) writeCache(arr);
      return arr;
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err);
      // Keep existing categories (fallback or cached) on error
      return categories;
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount — uses cache first, then tries API, falls back to static data
  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setCategories(cached);
      setLoading(false);
      // Background refresh without showing loading
      categoryService.getPublicAll()
        .then(data => {
          const arr = Array.isArray(data) && data.length > 0 ? data : null;
          if (arr) { setCategories(arr); writeCache(arr); }
        })
        .catch(() => {});
    } else {
      fetchCategories();
    }
  }, []);

  const value = {
    categories,
    loading,
    error,
    refetch: () => fetchCategories(true),
    getCategoryBySlug: (slug) => {
      // Search in all categories and subcategories
      for (const cat of categories) {
        if (cat.slug === slug) return cat;
        if (cat.subcategories) {
          const found = cat.subcategories.find(sub => sub.slug === slug);
          if (found) return found;
        }
      }
      return null;
    }
  };

  return (
    <CategoryContext.Provider value={value}>
      {children}
    </CategoryContext.Provider>
  );
};
