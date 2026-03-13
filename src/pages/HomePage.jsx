import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Truck, Shield, CreditCard, Sparkles } from 'lucide-react';
import HeroBanner from '@/components/HeroBanner';
import OfferSlider from '@/components/OfferSlider';
import ProductCard from '@/components/ProductCard';
import FeaturedCarousel from '@/components/FeaturedCarousel';
import ImageDebugger from '@/components/ImageDebugger';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCategories } from '@/contexts/CategoryContext';
import { productService } from '@/services/productService';
import { bannerService } from '@/services/commonService';

const HomePage = () => {
  const { t, getLocalizedField } = useLanguage();
  const { categories, loading: categoriesLoading } = useCategories();
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredSubcategory, setHoveredSubcategory] = useState(null);
  const [activeTab, setActiveTab] = useState('fresh-vegetables');
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  
  // Category-wise products state
  const [allProducts, setAllProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [breadProducts, setBreadProducts] = useState([]);
  const [cleaningProducts, setCleaningProducts] = useState([]);
  const [cookingProducts, setCookingProducts] = useState([]);
  const [babyProducts, setBabyProducts] = useState([]);
  const [vegetableProducts, setVegetableProducts] = useState([]);
  const [eggsCerealsProducts, setEggsCerealsProducts] = useState([]);
  const [frozenSnacksProducts, setFrozenSnacksProducts] = useState([]);
  const [diabeticProducts, setDiabeticProducts] = useState([]);
  const [snacksProducts, setSnacksProducts] = useState([]);
  const [beverageProducts, setBeverageProducts] = useState([]);
  const [frozenProducts, setFrozenProducts] = useState([]);
  const [gadgetProducts, setGadgetProducts] = useState([]);
  
  // Countdown Timer Effect
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const difference = endOfDay - now;

      if (difference > 0) {
        return {
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        };
      }
      return { hours: 0, minutes: 0, seconds: 0 };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  
  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch banners and products (categories come from context)
        const [bannersRes, allProductsRes, featuredRes, bestSellersRes] = await Promise.all([
          bannerService.getAll({ active: true }).catch(err => ({ data: [] })),
          productService.getAll({ limit: 500 }).catch(err => ({ products: [] })),
          productService.getFeatured().catch(err => ({ products: [] })),
          productService.getBestSellers().catch(err => ({ products: [] }))
        ]);

        setBanners(bannersRes.data || bannersRes.banners || []);
        setAllProducts(allProductsRes.products || []);
        setFeaturedProducts(featuredRes.products || []);

        // Fetch category-specific products
        const products = allProductsRes.products || [];
        
        // Filter products by category slugs
        setRecommendedProducts(products.filter(p => 
          p.categoryId && ['fresh-fruits', 'fresh-vegetables', 'milk', 'bread', 'eggs'].includes(p.categoryId.slug)
        ).slice(0, 6));
        
        // Trending Products: Use best sellers or sort by soldCount
        const bestSellers = bestSellersRes.products || [];
        if (bestSellers.length > 0) {
          setTrendingProducts(bestSellers.slice(0, 6));
        } else {
          // Fallback: Sort all products by soldCount
          const sortedBySales = [...products]
            .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
            .slice(0, 6);
          setTrendingProducts(sortedBySales);
        }
        
        // Bread & More: eggs, baby-food, breakfast-cereals
        setBreadProducts(products.filter(p => 
          p.categoryId && ['bread', 'eggs', 'cereals', 'breakfast-cereals', 'baby-food'].includes(p.categoryId.slug)
        ));
        
        // Cleaning Products: home-cleaning, dishwashing, laundry-detergent, toilet-cleaner
        setCleaningProducts(products.filter(p => 
          p.categoryId && ['home-cleaning', 'dishwashing', 'laundry-detergent', 'toilet-cleaner', 'floor-cleaner', 'glass-cleaner'].includes(p.categoryId.slug)
        ));
        
        // Cooking Products: spices, rice, oil, salt-sugar, ready-mix
        setCookingProducts(products.filter(p => 
          p.categoryId && ['rice', 'edible-oil', 'cooking-oil', 'spices', 'salt-and-sugar', 'ready-mix', 'noodles-and-pasta'].includes(p.categoryId.slug)
        ));
        
        // Baby Products: baby-food, baby-diapers, baby-wipes, baby-bath-and-skin
        setBabyProducts(products.filter(p => 
          p.categoryId && ['baby-food', 'baby-food-and-care', 'baby-diapers', 'baby-wipes', 'baby-bath-and-skin'].includes(p.categoryId.slug)
        ));
        
        // Vegetables: fresh-vegetables, fresh-fruits
        setVegetableProducts(products.filter(p => 
          p.categoryId && ['fresh-vegetables', 'fresh-fruits', 'fresh-produce'].includes(p.categoryId.slug)
        ));
        
        // Eggs & Cereals: eggs, breakfast-cereals
        setEggsCerealsProducts(products.filter(p => 
          p.categoryId && ['eggs', 'brown-eggs', 'white-eggs', 'duck-eggs', 'quail-eggs', 'breakfast-cereals'].includes(p.categoryId.slug)
        ));
        
        // Frozen Snacks: dairy-and-frozen (ice cream, frozen items)
        setFrozenSnacksProducts(products.filter(p => 
          p.categoryId && ['dairy-and-frozen', 'ice-cream', 'frozen-vegetables', 'frozen-snacks', 'yogurt'].includes(p.categoryId.slug)
        ));
        
        // Diabetic Corner: health supplements and sugar-free products
        setDiabeticProducts(products.filter(p => 
          p.categoryId && ['health-supplements', 'beauty-and-health'].includes(p.categoryId.slug)
        ));
        
        // Snacks & Sweets: snacks, biscuits, chips, chocolate, candy (NO cereals - they're in Eggs & Cereals tab)
        setSnacksProducts(products.filter(p => 
          p.categoryId && ['snacks', 'biscuits-and-cookies', 'chips-crisps', 'chocolate', 'candy', 'traditional-sweets', 'cake-mix'].includes(p.categoryId.slug)
        ));
        
        // Beverages: tea-and-coffee, juice, soft drinks
        setBeverageProducts(products.filter(p => 
          p.categoryId && ['tea-and-coffee', 'cola', 'juice', 'tea', 'coffee', 'soft-drinks', 'milk'].includes(p.categoryId.slug)
        ));
        
        // Frozen Foods: dairy-and-frozen, ice-cream, frozen items
        setFrozenProducts(products.filter(p => 
          p.categoryId && ['dairy-and-frozen', 'ice-cream', 'frozen-vegetables', 'frozen-snacks', 'yogurt'].includes(p.categoryId.slug)
        ));
        
        // Gadgets: gadget, mobile-accessories, electronics, audio, smart-devices
        setGadgetProducts(products.filter(p => 
          p.categoryId && ['gadget', 'mobile-accessories', 'audio', 'smart-devices', 'computer-accessories', 'camera-photo', 'headphones-and-earphones', 'power-banks', 'smart-watches'].includes(p.categoryId.slug)
        ));

      } catch (error) {
        console.error('Error fetching homepage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const displayCategories = categories.length > 0 ? categories : [];


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Debug component - remove after fixing images */}
      {allProducts.length > 0 && <ImageDebugger products={allProducts} />}

      {/* Sidebar + Hero Section Container */}
      <div className="relative">
        <div className="container mx-auto px-0 lg:px-4">
          <div className="flex">

            {/* Level 1: Main Sidebar (Always Visible on Desktop/Tablet) */}
            <div className="hidden md:block w-60 bg-white shadow-2xl z-40 relative min-h-[400px] border-r border-gray-100">
              <div className="bg-[#E31E24] text-white px-4 py-3 font-bold text-sm uppercase flex items-center gap-2">
                <span>☰</span> SHOP BY CATEGORY
              </div>
              <div className="py-2 bg-white min-h-[350px]">
                {displayCategories.length === 0 && (
                  <div className="py-2">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-100 animate-pulse">
                        <div className="w-5 h-5 bg-gray-200 rounded"></div>
                        <div className="h-3 bg-gray-200 rounded flex-1"></div>
                      </div>
                    ))}
                  </div>
                )}
                {displayCategories.map((cat, index) => (
                  <div
                    key={cat._id || cat.id}
                    className="group relative"
                    onMouseEnter={() => {
                      setHoveredCategory(cat._id || cat.id);
                      setHoveredSubcategory(null);
                    }}
                    onMouseLeave={() => {
                      setHoveredCategory(null);
                      setHoveredSubcategory(null);
                    }}
                  >
                    <div
                      className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer border-b border-gray-100 transition-colors ${
                        hoveredCategory === (cat._id || cat.id) 
                          ? 'bg-[#E31E24] text-white' 
                          : 'text-gray-700 hover:bg-gray-100/50 hover:text-[#E31E24]'
                      }`}
                    >
                      <div className="flex items-center gap-3 pointer-events-none">
                        <span className="w-5 text-center text-lg opacity-70">{cat.icon || '📦'}</span>
                        <span className="font-medium">{getLocalizedField(cat, 'name')}</span>
                      </div>
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <ChevronRight className={`h-4 w-4 flex-shrink-0 ${hoveredCategory === (cat._id || cat.id) ? 'text-white' : 'text-gray-400'}`} />
                      )}
                    </div>

                    {/* Level 2: Subcategory Flyout - Only show when hovering THIS specific category */}
                    {hoveredCategory === (cat._id || cat.id) && cat.subcategories && cat.subcategories.length > 0 && (
                      <div 
                        className="absolute top-0 left-full w-64 bg-white shadow-2xl border border-gray-200 z-[100]"
                        style={{ minHeight: '400px' }}
                        onMouseEnter={() => setHoveredCategory(cat._id || cat.id)}
                        onMouseLeave={() => {
                          setHoveredCategory(null);
                          setHoveredSubcategory(null);
                        }}
                      >
                        <div className="py-2 bg-white">
                          {cat.subcategories.map((subcat, subIndex) => (
                            <div 
                              key={subcat._id || subcat.id} 
                              className="relative"
                              onMouseEnter={() => setHoveredSubcategory(subcat._id || subcat.id)}
                              onMouseLeave={() => setHoveredSubcategory(null)}
                            >
                              <Link
                                to={`/category/${subcat.slug}`}
                                className={`flex items-center justify-between px-4 py-2.5 text-sm border-b border-gray-100 transition-colors ${
                                  hoveredSubcategory === (subcat._id || subcat.id) && subcat.subcategories && subcat.subcategories.length > 0
                                    ? 'bg-[#E31E24] text-white'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-[#E31E24]'
                                }`}
                              >
                                <span>{subcat.name}</span>
                                {subcat.subcategories && subcat.subcategories.length > 0 && (
                                  <ChevronRight className={`h-4 w-4 ${hoveredSubcategory === (subcat._id || subcat.id) ? 'text-white' : 'text-gray-400'}`} />
                                )}
                              </Link>

                              {/* Level 3: Third Level Flyout */}
                              {hoveredSubcategory === (subcat._id || subcat.id) && subcat.subcategories && subcat.subcategories.length > 0 && (
                                <div 
                                  className="absolute top-0 left-full w-56 bg-white shadow-2xl border border-gray-200 z-[110]"
                                  style={{ minHeight: '400px' }}
                                  onMouseEnter={() => setHoveredSubcategory(subcat._id || subcat.id)}
                                  onMouseLeave={() => setHoveredSubcategory(null)}
                                >
                                  <div className="py-2">
                                    {subcat.subcategories.map((thirdLevel) => (
                                      <div key={thirdLevel._id || thirdLevel.id}>
                                        <Link
                                          to={`/category/${thirdLevel.slug}`}
                                          className="block px-4 py-2.5 text-sm text-gray-700 hover:text-[#E31E24] hover:bg-gray-50 border-b border-gray-100 transition-colors"
                                        >
                                          <div className="flex items-center justify-between">
                                            <span>{thirdLevel.name}</span>
                                            {thirdLevel.subcategories && thirdLevel.subcategories.length > 0 && (
                                              <ChevronRight className="h-4 w-4 text-gray-400" />
                                            )}
                                          </div>
                                        </Link>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Slider Area */}
            <div className="flex-1 min-w-0 bg-white lg:ml-0">
              {/* Promotional Text Banner */}
              <div className="bg-gradient-to-r from-[#E31E24] to-[#b9151a] p-4 hidden lg:block">
                <h2 className="text-xl md:text-2xl font-bold text-white animate-fade-in">
                  🎉 Festival Special Offers! 
                  <span className="block text-lg font-normal text-white/90 mt-1">
                    Save up to 50% on fresh groceries & more
                  </span>
                </h2>
              </div>

              <div className="p-0 lg:p-4 bg-gray-50 lg:bg-white">
                {banners.length > 0 && <HeroBanner banners={banners} />}
              </div>

              {/* Offer Slider - Grocery & Spice */}
              <div className="p-4 lg:p-6 bg-white">
                <OfferSlider />
              </div>

              {/* Quick Category Cards - Featured */}
              <div className="bg-white p-4 lg:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  <Link to="/category/eggs" className="group">
                    <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow bg-[#fec400] h-16 flex items-center justify-center">
                      <div className="py-2 px-4">
                        <h3 className="text-black font-bold text-center">
                          {t('language') === 'bn' ? 'ডিম' : 'Eggs'}
                        </h3>
                      </div>
                    </div>
                  </Link>
                  <Link to="/category/tea" className="group">
                    <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow bg-[#fec400] h-16 flex items-center justify-center">
                      <div className="py-2 px-4">
                        <h3 className="text-black font-bold text-center">
                          {t('language') === 'bn' ? 'চা' : 'Tea'}
                        </h3>
                      </div>
                    </div>
                  </Link>
                  <Link to="/category/cola" className="group">
                    <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow bg-[#fec400] h-16 flex items-center justify-center">
                      <div className="py-2 px-4">
                        <h3 className="text-black font-bold text-center">
                          {t('language') === 'bn' ? 'সফট ড্রিংকস' : 'Soft Drinks'}
                        </h3>
                      </div>
                    </div>
                  </Link>
                  <Link to="/category/frozen-foods" className="group">
                    <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow bg-[#fec400] h-16 flex items-center justify-center">
                      <div className="py-2 px-4">
                        <h3 className="text-black font-bold text-center">
                          {t('language') === 'bn' ? 'ফ্রোজেন' : 'Frozen'}
                        </h3>
                      </div>
                    </div>
                  </Link>
                  <Link to="/category/coffee" className="group">
                    <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow bg-[#fec400] h-16 flex items-center justify-center">
                      <div className="py-2 px-4">
                        <h3 className="text-black font-bold text-center">
                          {t('language') === 'bn' ? 'কফি' : 'Coffee'}
                        </h3>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-12 space-y-12 mt-8">

        {/* Feature Cards Section */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="h-8 w-8 text-[#E31E24]" />
            </div>
            <h3 className="font-bold text-lg mb-2">60 Mins Delivery</h3>
            <p className="text-sm text-gray-600">Free shipping over ৳1000</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-[#E31E24]" />
            </div>
            <h3 className="font-bold text-lg mb-2">Authorized Products</h3>
            <p className="text-sm text-gray-600">100% Authentic</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-[#E31E24]" />
            </div>
            <h3 className="font-bold text-lg mb-2">Customer Support</h3>
            <p className="text-sm text-gray-600">8am - 10pm</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="h-8 w-8 text-[#E31E24]" />
            </div>
            <h3 className="font-bold text-lg mb-2">Flexible Payments</h3>
            <p className="text-sm text-gray-600">Credit Cards & Mobile Banking</p>
          </div>
        </section>

        {/* UNILEVER MEGA SALE - 80% OFF 🔥 */}
        <section className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500 rounded-2xl p-8 shadow-2xl border-4 border-yellow-400">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase drop-shadow-lg">
                {t('language') === 'bn' ? 'ইউনিলিভার মেলা' : 'UNILEVER MEGA SALE'} 🔥
              </h2>
              <p className="text-xl md:text-2xl font-bold text-yellow-300 mt-2 drop-shadow">
                {t('language') === 'bn' ? '৮০% পর্যন্ত ছাড়' : 'UP TO 80% OFF'}
              </p>
              <p className="text-sm md:text-base text-white/90 mt-2 font-semibold">
                {t('language') === 'bn' 
                  ? '১০০০ টাকার উপরে ১০০ টাকা ভাউচার - VOUCHER: UBL100' 
                  : '৳100 Voucher on ৳1000+ - VOUCHER: UBL100'}
              </p>
            </div>
            <Link to="/category/home-cleaning" className="text-white hover:text-yellow-300 flex items-center gap-2 bg-white/20 backdrop-blur px-6 py-3 rounded-full font-bold text-sm md:text-base transition-all hover:bg-white/30">
              {t('viewAll')} <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {cleaningProducts.slice(0, 8).map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 1. RECOMMENDED FOR YOU */}
        <section className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">{t('recommendedProducts')}</h2>
            <Link to="/category/recommended" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              {t('viewAll')} <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recommendedProducts.map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 2. HOT & TRENDING RIGHT NOW 🔥 */}
        <section className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">{t('trendingProducts')} 🔥</h2>
            <Link to="/category/trending" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              {t('viewAll')} <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {trendingProducts.map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 3. BREAD & MORE */}
        <section className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">Bread & More</h2>
            <Link to="/category/bread" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {breadProducts.slice(0, 6).map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 4. UNILEVER WEEK */}
        <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 shadow-md border-2 border-blue-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">Unilever Week</h2>
            <Link to="/category/unilever" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {cleaningProducts.slice(0, 6).map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 5. WEEKDAY DEALS!!! with Timer */}
        <section className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 shadow-lg border-2 border-orange-300">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 uppercase">Weekday Deals!!!</h2>
              {/* Timer */}
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-md">
                <div className="flex gap-1">
                  <div className="bg-[#E31E24] text-white px-2 py-1 rounded font-bold text-sm">01</div>
                  <div className="bg-[#E31E24] text-white px-2 py-1 rounded font-bold text-sm">21</div>
                  <div className="bg-[#E31E24] text-white px-2 py-1 rounded font-bold text-sm">42</div>
                  <div className="bg-[#E31E24] text-white px-2 py-1 rounded font-bold text-sm">38</div>
                  <span className="text-xs text-gray-500 ml-1">min</span>
                </div>
              </div>
            </div>
            {/* Category Tabs */}
            <div className="flex gap-2 flex-wrap mb-4">
              {['Noodles', 'Pasta', 'Full Cream Milk', 'Regular Spice', 'Biscuits Others', 'Flavored Tea', 'Tea Etc'].map((cat) => (
                <button
                  key={cat}
                  className="px-4 py-2 bg-yellow-300 hover:bg-yellow-400 rounded-full text-sm font-bold transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {cookingProducts.slice(0, 5).map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 6. EVERYDAY CLEANING ESSENTIALS */}
        <section className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">Everyday Cleaning Essentials</h2>
            <Link to="/category/cleaning" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {cleaningProducts.slice(0, 6).map((product, i) => (
              <ProductCard key={product._id || product.id || i} product={product} />
            ))}
          </div>
        </section>

        {/* 7. SNACKS & SWEETS 🍪🍫 */}
        <section className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 shadow-sm border-2 border-orange-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">🍪 Snacks & Sweets 🍫</h2>
            <Link to="/category/snacks" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {snacksProducts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {snacksProducts.slice(0, 6).map((product, i) => (
                <ProductCard key={product._id || product.id || i} product={product} />
              ))}
            </div>
          )}
          {snacksProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No products available in this category yet.</p>
              <p className="text-sm mt-2">Check back soon for delicious snacks and sweets!</p>
            </div>
          )}
        </section>

        {/* 8. TODAY'S FEATURED FINDS (Dark Section) */}
        <section className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-lg p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white uppercase">Today's Featured Finds</h2>
            <Link to="/featured" className="text-sm font-bold text-yellow-400 hover:text-yellow-300 flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {featuredProducts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {featuredProducts.slice(0, 6).map((product) => (
                <div key={product._id || product.id} className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-shadow">
                  <div className="p-3">
                    <p className="text-xs text-gray-500 mb-1">Delivery 1-2 hours</p>
                    <h3 className="text-sm font-semibold line-clamp-2 mb-2">{product.name}</h3>
                    <p className="text-lg font-bold text-[#E31E24] mb-2">৳{product.price}</p>
                    <button className="w-full bg-[#E31E24] hover:bg-[#b9151a] text-white py-2 rounded-full text-sm font-bold transition-colors">
                      + Add to Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 9. SPICE UP YOUR COOKING GAME */}
        <section className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-lg p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white uppercase">🌶️ Spice Up Your Cooking Game</h2>
          </div>
          {cookingProducts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {cookingProducts.slice(0, 6).map((product) => (
                <div key={product._id || product.id} className="bg-white rounded-lg overflow-hidden shadow-lg">
                  <div className="p-3">
                    <p className="text-xs text-gray-500 mb-1">Delivery 1-2 hours</p>
                    <h3 className="text-sm font-semibold line-clamp-2 mb-2">{product.name}</h3>
                    <p className="text-lg font-bold text-[#E31E24] mb-2">৳{product.price}</p>
                    <button className="w-full bg-[#E31E24] hover:bg-[#b9151a] text-white py-2 rounded-full text-sm font-bold">
                      + Add to Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 10. HAPPY HOUR (COMFORT FOR BABY) with Countdown Timer */}
        <section className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 shadow-lg border-2 border-purple-300">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 uppercase flex items-center gap-3">
                <span className="text-3xl">⏰</span> Happy Hour
              </h2>
              {/* Countdown Timer */}
              <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-lg shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="text-center">
                    <div className="bg-[#E31E24] text-white px-3 py-2 rounded font-bold text-2xl min-w-[50px]">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Hours</p>
                  </div>
                  <span className="text-2xl font-bold text-gray-400">:</span>
                  <div className="text-center">
                    <div className="bg-[#E31E24] text-white px-3 py-2 rounded font-bold text-2xl min-w-[50px]">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Minutes</p>
                  </div>
                  <span className="text-2xl font-bold text-gray-400">:</span>
                  <div className="text-center">
                    <div className="bg-[#E31E24] text-white px-3 py-2 rounded font-bold text-2xl min-w-[50px]">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Seconds</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {babyProducts.length > 0 && <FeaturedCarousel products={babyProducts} />}
        </section>

        {/* 11. FRESH VEGETABLES (with Tabs) */}
        <section className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 shadow-sm border-2 border-green-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase mb-4">🥬 Fresh Vegetables & Fruits 🍎</h2>
            {/* Category Tabs */}
            <div className="flex gap-2 border-b border-gray-200 overflow-x-auto pb-2">
              {['Fresh Vegetables', 'Eggs & Cereals', 'Frozen Snacks', 'Diabetic Corner'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase().replace(/ /g, '-'))}
                  className={`px-4 py-2 text-sm font-bold whitespace-nowrap transition-all ${
                    activeTab === tab.toLowerCase().replace(/ /g, '-')
                      ? 'text-[#E31E24] border-b-2 border-[#E31E24]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
          {activeTab === 'fresh-vegetables' && vegetableProducts.length > 0 && (
            <FeaturedCarousel products={vegetableProducts} />
          )}
          {activeTab === 'eggs-&-cereals' && eggsCerealsProducts.length > 0 && (
            <FeaturedCarousel products={eggsCerealsProducts} />
          )}
          {activeTab === 'frozen-snacks' && frozenSnacksProducts.length > 0 && (
            <FeaturedCarousel products={frozenSnacksProducts} />
          )}
          {activeTab === 'diabetic-corner' && diabeticProducts.length > 0 && (
            <FeaturedCarousel products={diabeticProducts} />
          )}
          {((activeTab === 'fresh-vegetables' && vegetableProducts.length === 0) ||
            (activeTab === 'eggs-&-cereals' && eggsCerealsProducts.length === 0) ||
            (activeTab === 'frozen-snacks' && frozenSnacksProducts.length === 0) ||
            (activeTab === 'diabetic-corner' && diabeticProducts.length === 0)) && (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">Products coming soon!</p>
            </div>
          )}
        </section>

        {/* 12. SNACKS & SWEETS 🍪🍫 */}
        <section className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 shadow-sm border-2 border-orange-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">🍪 Snacks & Sweets 🍫</h2>
            <Link to="/category/snacks" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {(snacksProducts.length > 0 || babyProducts.length > 0) && (
            <FeaturedCarousel products={snacksProducts.length > 0 ? snacksProducts : babyProducts} />
          )}
          {snacksProducts.length === 0 && babyProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No products available in this category yet.</p>
              <p className="text-sm mt-2">Check back soon for delicious snacks and sweets!</p>
            </div>
          )}
        </section>

        {/* 13. BEVERAGES 🥤☕ */}
        <section className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-6 shadow-sm border-2 border-cyan-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">🥤 Beverages ☕</h2>
            <Link to="/category/beverages" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {beverageProducts.length > 0 && (
            <FeaturedCarousel products={beverageProducts} />
          )}
          {beverageProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No beverages available yet.</p>
              <p className="text-sm mt-2">Coming soon: Tea, Coffee, Juice and more!</p>
            </div>
          )}
        </section>

        {/* 14. FROZEN FOODS 🧊🍦 */}
        <section className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-6 shadow-sm border-2 border-blue-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">🧊 Frozen Foods 🍦</h2>
            <Link to="/category/frozen-foods" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {frozenProducts.length > 0 && (
            <FeaturedCarousel products={frozenProducts} />
          )}
          {frozenProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No frozen foods available yet.</p>
              <p className="text-sm mt-2">Coming soon: Ice cream, Frozen vegetables and more!</p>
            </div>
          )}
        </section>

        {/* 15. GADGETS & ELECTRONICS 📱💻 */}
        <section className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 shadow-sm border-2 border-blue-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 uppercase">📱 Gadgets & Electronics 💻</h2>
            <Link to="/category/gadget" className="text-sm font-bold text-[#E31E24] hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {gadgetProducts.length > 0 && (
            <FeaturedCarousel products={gadgetProducts} />
          )}
          {gadgetProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No gadgets available yet.</p>
              <p className="text-sm mt-2">Coming soon: Mobile accessories, Smart devices and more!</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HomePage;
