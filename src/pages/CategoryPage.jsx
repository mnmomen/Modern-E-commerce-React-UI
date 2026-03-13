import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import ProductCard from '@/components/ProductCard';
import { ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

const CategoryPage = () => {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({
    sort: 'name',
    minPrice: '',
    maxPrice: '',
  });

  useEffect(() => {
    loadCategoryData();
  }, [slug]);

  const loadCategoryData = async () => {
    try {
      setLoading(true);

      // getBySlug now returns { category, subcategories }
      const categoryData = await categoryService.getBySlug(slug);
      const category = categoryData.category || categoryData;

      if (!category || !category.name) {
        setCategory(null);
        setLoading(false);
        return;
      }

      setCategory(category);
      setSubcategories(categoryData.subcategories || []);

      // productService.getAll now calls /products/public which supports category slug
      const productsData = await productService.getAll({ category: slug, limit: 100 });
      setProducts(productsData.products || []);

    } catch (error) {
      console.error('Error loading category:', error);
      setCategory(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Category Not Found</h1>
        <Link to="/" className="text-primary hover:underline">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="bg-muted/50 py-3">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="font-medium">{category.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Category Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
          {category.description && (
            <p className="text-muted-foreground">{category.description}</p>
          )}
        </div>

        {/* Subcategories */}
        {subcategories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Shop by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {subcategories.map((subcat) => (
                <Link
                  key={subcat._id}
                  to={`/category/${subcat.slug}`}
                  className="group"
                >
                  <div className="bg-card rounded-lg p-4 text-center hover:shadow-lg transition-shadow border border-border">
                    {subcat.image ? (
                      <img
                        src={getImageUrl(subcat.image)}
                        alt={subcat.name}
                        className="w-16 h-16 mx-auto mb-2 object-contain"
                      />
                    ) : (
                      <div className="w-16 h-16 mx-auto mb-2 flex items-center justify-center text-3xl">
                        {subcat.icon || '📦'}
                      </div>
                    )}
                    <h3 className="font-medium text-sm group-hover:text-primary transition-colors">
                      {subcat.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            All Products {products.length > 0 && `(${products.length})`}
          </h2>
          <div className="flex items-center gap-4">
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="name">Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold mb-2">No Products Found</h3>
            <p className="text-muted-foreground">
              Check back later for new products in this category
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
