import api from '../lib/axios';

const toProductsObj = (d) => {
  if (Array.isArray(d)) return { products: d };
  if (d && typeof d === 'object') return d;
  return { products: [] };
};

export const productService = {
  getAll: async (params) => {
    try {
      const response = await api.get('/products', { params });
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      return { products: [] };
    }
  },

  getByCategory: async (categorySlug, limit = 12) => {
    try {
      const response = await api.get('/products', {
        params: { category: categorySlug, limit }
      });
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching products by category:', error);
      return { products: [] };
    }
  },

  getBySlug: async (slug) => {
    try {
      const response = await api.get(`/products/${slug}`);
      return response.data || null;
    } catch (error) {
      console.error('Error fetching product by slug:', error);
      return null;
    }
  },

  getFeatured: async () => {
    try {
      const response = await api.get('/products/featured/list');
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching featured products:', error);
      return { products: [] };
    }
  },

  getDeals: async () => {
    try {
      const response = await api.get('/products/deals/list');
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching deals:', error);
      return { products: [] };
    }
  },

  getNewArrivals: async () => {
    try {
      const response = await api.get('/products/new-arrivals/list');
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching new arrivals:', error);
      return { products: [] };
    }
  },

  getBestSellers: async () => {
    try {
      const response = await api.get('/products/best-sellers/list');
      return toProductsObj(response.data);
    } catch (error) {
      console.error('Error fetching best sellers:', error);
      return { products: [] };
    }
  },
};
