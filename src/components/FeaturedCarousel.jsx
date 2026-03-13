import React, { useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { getImageUrl } from '@/lib/utils';

const FeaturedCarousel = ({ products, title, subtitle }) => {
  const { t, getLocalizedField } = useLanguage();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    slidesToScroll: 1,
    breakpoints: {
      '(min-width: 640px)': { slidesToScroll: 2 },
      '(min-width: 1024px)': { slidesToScroll: 3 },
    },
  });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <motion.div 
      className="w-full"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Header - Only show if title exists */}
      {title && (
        <motion.div 
          className="flex items-center justify-between mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div>
            <motion.h2 
              className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2"
              whileHover={{ x: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              {title}
              <motion.span
                animate={{ 
                  rotate: [0, 10, 0, -10, 0],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 2
                }}
              >
                ✨
              </motion.span>
            </motion.h2>
            {subtitle && (
              <motion.p 
                className="text-sm text-gray-500 mt-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1, x: -3 }}
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 hover:from-[#E31E24] hover:to-[#b9151a] hover:text-white flex items-center justify-center shadow-lg transition-all duration-300"
              onClick={scrollPrev}
              aria-label="Previous products"
            >
              <ChevronLeft className="h-5 w-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1, x: 3 }}
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 hover:from-[#E31E24] hover:to-[#b9151a] hover:text-white flex items-center justify-center shadow-lg transition-all duration-300"
              onClick={scrollNext}
              aria-label="Next products"
            >
              <ChevronRight className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Carousel */}
      <div className="embla overflow-hidden" ref={emblaRef}>
        <div className="embla__container flex gap-4">
          {products.map((product, index) => (
            <motion.div
              key={product._id || product.id}
              className="embla__slide flex-[0_0_100%] min-w-0 sm:flex-[0_0_calc(50%-8px)] md:flex-[0_0_calc(33.333%-11px)] lg:flex-[0_0_calc(16.666%-14px)]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
            >
              {/* Shwapno-style Product Card */}
              <motion.div 
                className="border-2 border-transparent rounded-lg overflow-hidden hover:shadow-2xl hover:shadow-[#E31E24]/20 transition-all duration-300 bg-white hover:bg-gradient-to-br hover:from-white hover:to-red-50/20 h-full flex flex-col hover:border-[#E31E24]/30 group relative"
                whileHover={{ y: -8 }}
              >
                {/* Animated background effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>

                {/* Badges */}
                <div className="relative z-10">
                  {product.isDeal && (
                    <motion.span 
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, delay: 0.1 }}
                      className="absolute top-2 left-2 bg-gradient-to-r from-[#E31E24] to-[#b9151a] text-white text-xs font-bold px-3 py-1.5 rounded-full z-10 shadow-lg flex items-center gap-1 animate-pulse-slow"
                    >
                      🔥 {t('hot')}
                    </motion.span>
                  )}
                  {product.isNewArrival && (
                    <motion.span 
                      initial={{ scale: 0, x: 20 }}
                      animate={{ scale: 1, x: 0 }}
                      transition={{ type: "spring", stiffness: 260, delay: 0.15 }}
                      className="absolute top-2 right-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10 shadow-lg"
                    >
                      ✨ {t('new')}
                    </motion.span>
                  )}
                  
                  {/* Product Image removed */}
                </div>

                {/* Product Info */}
                <div className="p-3 flex-1 flex flex-col relative z-10">
                  <motion.p 
                    className="text-xs text-green-600 font-semibold mb-1 flex items-center gap-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <motion.span
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      🚚
                    </motion.span>
                    {t('delivery12Hours')}
                  </motion.p>
                  
                  <motion.h3 
                    className="text-sm font-semibold line-clamp-2 mb-2 min-h-[2.5rem] group-hover:text-[#E31E24] transition-colors"
                    whileHover={{ x: 2 }}
                  >
                    {getLocalizedField(product, 'name')}
                  </motion.h3>

                  {/* Price */}
                  <div className="mt-auto">
                    <div className="flex items-center gap-2 mb-3">
                      {product.comparePrice && product.comparePrice > product.price ? (
                        <>
                          <motion.span 
                            className="text-sm text-gray-400 line-through relative"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            ৳{product.comparePrice}
                          </motion.span>
                          <motion.span 
                            className="text-lg font-bold bg-gradient-to-r from-[#E31E24] to-[#b9151a] bg-clip-text text-transparent"
                            whileHover={{ scale: 1.05 }}
                          >
                            ৳{product.price}
                          </motion.span>
                        </>
                      ) : (
                        <motion.span 
                          className="text-lg font-bold bg-gradient-to-r from-[#E31E24] to-[#b9151a] bg-clip-text text-transparent"
                          whileHover={{ scale: 1.05 }}
                        >
                          ৳{product.price}
                        </motion.span>
                      )}
                      <span className="text-xs text-gray-500">{getLocalizedField(product, 'unit') || t('perPiece')}</span>
                    </div>

                    {/* Add to Bag Button - Shwapno Style */}
                    <motion.button 
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full bg-gradient-to-r from-[#E31E24] to-[#b9151a] hover:from-[#b9151a] hover:to-[#E31E24] text-white py-2.5 rounded-full text-sm font-bold transition-all duration-500 hover:shadow-2xl hover:shadow-[#E31E24]/40 flex items-center justify-center gap-2 relative overflow-hidden group/btn"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000" />
                      <motion.span 
                        className="text-lg relative z-10"
                        animate={{ rotate: [0, 180, 360] }}
                        transition={{ duration: 0.5 }}
                      >
                        +
                      </motion.span>
                      <span className="relative z-10">{t('addToBag')}</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default FeaturedCarousel;
