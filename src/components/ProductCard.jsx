import React, { useState, memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Eye, GitCompare, Star, Sparkles, ZoomIn } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatPrice, getDiscountPercentage, getImageUrl } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ImageHoverZoom } from '@/components/ImageZoom';

const ProductCard = memo(({ product }) => {
  const { t, getLocalizedField } = useLanguage();
  const addToCart = useCartStore((state) => state.addToCart);
  const [isLoading, setIsLoading] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleAddToCart = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsLoading(true);
    const result = await addToCart(product, 1);
    setIsLoading(false);

    if (result.success) {
      toast.success(`✅ ${t('addedToCart')}`, {
        description: `${getLocalizedField(product, 'name')} ${t('addedToCart')}`
      });
    } else {
      toast.error(result.message || 'Failed to add to cart');
    }
  }, [product, addToCart, t, getLocalizedField]);

  const handleWishlist = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? `💔 ${t('removedFromWishlist')}` : `❤️ ${t('addedToWishlist')}`);
  }, [isWishlisted, t]);

  const handleQuickView = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    toast.info('👁️ Quick view coming soon!');
  }, []);

  const handleCompare = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    toast.info('📊 Compare feature coming soon!');
  }, []);

  const discount = getDiscountPercentage(product.comparePrice || product.regularPrice, product.price || product.salePrice);
  const displayPrice = product.price || product.salePrice || product.regularPrice;
  
  // Get the product image - try multiple sources
  const productImage = product.image || product.images?.[0] || product.thumbnail || '';

  // Generate rating stars
  const renderStars = () => {
    const rating = product.rating || 4.5;
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-xs text-gray-500 ml-1">({product.reviews || 0})</span>
      </div>
    );
  };

  return (
    <Link to={`/product/${product.slug}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        whileHover={{ y: -8 }}
      >
        <Card 
          className="group hover:shadow-2xl hover:shadow-[#E31E24]/20 transition-all duration-300 h-full flex flex-col relative overflow-hidden border-gray-200 hover:border-[#E31E24]/50 bg-white hover:bg-gradient-to-br hover:from-white hover:to-red-50/30"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Animated gradient border effect */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-r from-[#E31E24]/0 via-[#E31E24]/10 to-[#E31E24]/0 animate-shimmer" />
          </div>

          <CardContent className="p-4 flex-1 relative z-10">
            <div className="relative aspect-square mb-3 overflow-hidden rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 shadow-inner group/image">
            
            {/* Product Image */}
            {productImage ? (
              <img
                src={getImageUrl(productImage)}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/image:scale-110"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}

            {/* Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
              {discount > 0 && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, delay: 0.05 }}
                >
                  <Badge variant="destructive" className="text-xs font-bold shadow-lg animate-pulse-slow backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 mr-1 inline" />
                    -{discount}% {t('off')}
                  </Badge>
                </motion.div>
              )}
              {product.isNewArrival && (
                <motion.div
                  initial={{ scale: 0, x: -20 }}
                  animate={{ scale: 1, x: 0 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-xs font-bold shadow-lg backdrop-blur-sm animate-glow">
                    ✨ {t('new')}
                  </Badge>
                </motion.div>
              )}
              {product.isDeal && (
                <motion.div
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                  className="animate-float"
                >
                  <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-xs font-bold shadow-lg backdrop-blur-sm">
                    🔥 {t('hot')}
                  </Badge>
                </motion.div>
              )}
              {product.stock < 10 && product.stock > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.4 }}
                >
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-xs font-bold shadow-lg backdrop-blur-sm animate-pulse">
                    ⚠️ Low Stock
                  </Badge>
                </motion.div>
              )}
            </div>

            {/* Quick Action Buttons - Show on Hover */}
            <motion.div 
              className="absolute top-2 right-2 flex flex-col gap-2 z-10"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 20 }}
              transition={{ duration: 0.3, staggerChildren: 0.1 }}
            >
              <motion.button
                whileHover={{ scale: 1.15, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className={`p-2.5 rounded-full shadow-xl backdrop-blur-md transition-all duration-300 ${
                  isWishlisted 
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-red-500/50' 
                    : 'bg-white/90 text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 hover:shadow-red-300/50'
                }`}
                onClick={handleWishlist}
                aria-label="Add to wishlist"
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current animate-pulse' : ''}`} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.15, rotate: -5 }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:shadow-blue-300/50 transition-all duration-300"
                onClick={handleQuickView}
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4 text-gray-700" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.15, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-xl hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 hover:shadow-green-300/50 transition-all duration-300"
                onClick={handleCompare}
                aria-label="Compare"
              >
                <GitCompare className="h-4 w-4 text-gray-700" />
              </motion.button>
            </motion.div>

            {/* Stock Status Overlay */}
            {product.stock === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/60 to-black/40 flex items-center justify-center backdrop-blur-sm"
              >
                <motion.span 
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="bg-gradient-to-r from-gray-800 to-gray-900 text-white px-6 py-3 rounded-full font-bold text-sm shadow-2xl border-2 border-white/20"
                >
                  {t('outOfStock')}
                </motion.span>
              </motion.div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-2 relative z-10">
            {/* Brand/Category */}
            {product.category && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-xs text-gray-500 uppercase tracking-wider font-semibold"
              >
                {product.category.name || 'General'}
              </motion.p>
            )}

            <motion.h3 
              className="font-semibold text-sm line-clamp-2 min-h-[2.5rem] text-gray-800 group-hover:text-[#E31E24] transition-colors duration-300"
              whileHover={{ x: 2 }}
            >
              {getLocalizedField(product, 'name')}
            </motion.h3>
            
            {(product.weight || product.unit) && (
              <p className="text-xs text-gray-500 font-medium">{product.weight || product.unit}</p>
            )}

            {/* Rating */}
            {renderStars()}

            <div className="flex items-center gap-2 pt-1">
              <motion.span 
                className="text-xl font-bold text-[#E31E24] bg-gradient-to-r from-[#E31E24] to-[#b9151a] bg-clip-text"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {formatPrice(displayPrice)}
              </motion.span>
              {(product.comparePrice || product.regularPrice) && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-gray-400 line-through relative"
                >
                  {formatPrice(product.comparePrice || product.regularPrice)}
                  <motion.span
                    className="absolute inset-0 bg-red-500/20"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  />
                </motion.span>
              )}
            </div>

            {/* Stock Warning */}
            {product.stock < 10 && product.stock > 0 && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs text-orange-600 font-semibold flex items-center gap-1 animate-pulse"
              >
                ⚠️ Only {product.stock} left in stock!
              </motion.p>
            )}

            {product.stock === 0 && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-red-600 font-semibold"
              >
                ❌ {t('outOfStock')}
              </motion.p>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 relative z-10">
          <motion.div
            className="w-full"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              className="w-full bg-gradient-to-r from-[#E31E24] to-[#b9151a] hover:from-[#b9151a] hover:to-[#E31E24] text-white font-semibold transition-all duration-500 hover:shadow-2xl hover:shadow-[#E31E24]/40 relative overflow-hidden group/btn"
              size="sm"
              onClick={handleAddToCart}
              disabled={isLoading || product.stock === 0}
            >
              {/* Animated background shimmer */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000" />
              
              {isLoading ? (
                <span className="flex items-center gap-2 relative z-10">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  Adding...
                </span>
              ) : product.stock === 0 ? (
                <span className="relative z-10">{t('outOfStock')}</span>
              ) : (
                <span className="flex items-center justify-center gap-2 relative z-10">
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </motion.div>
                  {t('addToCart')}
                </span>
              )}
            </Button>
          </motion.div>
        </CardFooter>
      </Card>
      </motion.div>
    </Link>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
