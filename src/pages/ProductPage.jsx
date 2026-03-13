import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Heart, Share2, Star, ChevronRight, Truck, ShieldCheck, RefreshCw, Maximize2 } from 'lucide-react';
import { productService } from '@/services/productService';
import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getImageUrl } from '@/lib/utils';
import { ImageZoomModal } from '@/components/ImageZoom';

const ProductPage = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [showZoomModal, setShowZoomModal] = useState(false);
    const addToCart = useCartStore((state) => state.addToCart);

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                const data = await productService.getBySlug(slug);
                setProduct(data.product || data); // Handle both wrapped and unwrapped responses
                setQuantity(1);
                setSelectedImage(0);
            } catch (error) {
                console.error('Error loading product:', error);
                toast.error('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [slug]);

    const handleQuantityChange = (delta) => {
        const newQuantity = quantity + delta;
        if (newQuantity >= 1 && newQuantity <= (product?.stock || 10)) {
            setQuantity(newQuantity);
        }
    };

    const handleAddToCart = async () => {
        if (!product) return;

        try {
            const result = await addToCart(product, quantity);
            if (result.success) {
                toast.success(`Added ${quantity} ${product.name} to cart`);
            } else {
                toast.error(result.message || 'Failed to add to cart');
            }
        } catch (error) {
            toast.error('Failed to add to cart');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
                <Link to="/">
                    <Button>Return to Home</Button>
                </Link>
            </div>
        );
    }

    const images = product.images?.length > 0 ? product.images : (product.thumbnail ? [product.thumbnail] : []);
    const activeImage = images[selectedImage] || null;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <nav className="flex items-center text-sm text-muted-foreground mb-8">
                <Link to="/" className="hover:text-primary">Home</Link>
                <ChevronRight className="h-4 w-4 mx-2" />
                <Link to={`/category/${product.category?.slug}`} className="hover:text-primary">
                    {product.category?.name || 'Category'}
                </Link>
                <ChevronRight className="h-4 w-4 mx-2" />
                <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                {/* ── LEFT: Image Gallery ── */}
                <div className="space-y-3">
                    {/* Main image */}
                    <div
                        className="relative bg-white border border-gray-200 rounded-xl overflow-hidden cursor-zoom-in shadow-sm"
                        style={{ aspectRatio: '1 / 1' }}
                        onClick={() => activeImage && setShowZoomModal(true)}
                    >
                        {activeImage ? (
                            <img
                                src={getImageUrl(activeImage)}
                                alt={product.name}
                                className="w-full h-full object-contain p-4 transition-transform duration-300 hover:scale-105"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className="text-sm text-gray-400 mt-3">No image available</p>
                            </div>
                        )}
                        {/* Zoom icon */}
                        {activeImage && (
                            <button
                                className="absolute bottom-3 right-3 bg-white/80 hover:bg-white border border-gray-200 rounded-full p-2 shadow-sm transition-all"
                                onClick={(e) => { e.stopPropagation(); setShowZoomModal(true); }}
                            >
                                <Maximize2 className="h-4 w-4 text-gray-600" />
                            </button>
                        )}
                    </div>

                    {/* Thumbnail strip — only shown if 2+ images */}
                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {images.map((img, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setSelectedImage(idx)}
                                    className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden bg-white transition-all ${
                                        selectedImage === idx
                                            ? 'border-primary shadow-md'
                                            : 'border-gray-200 hover:border-gray-400'
                                    }`}
                                >
                                    <img
                                        src={getImageUrl(img)}
                                        alt={`View ${idx + 1}`}
                                        className="w-full h-full object-contain p-1"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── RIGHT: Product Details ── */}
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground mb-2">{product.name}</h1>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Unit:</span>
                                <span className="font-medium bg-muted px-2 py-0.5 rounded text-sm">{product.unit || 'Each'}</span>
                            </div>
                            <div className="flex items-center gap-1 text-yellow-400">
                                <Star className="h-4 w-4 fill-current" />
                                <span className="text-foreground font-medium text-sm">4.5</span>
                                <span className="text-muted-foreground text-sm">(120 reviews)</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-end gap-3">
                        <span className="text-3xl font-bold text-primary">৳{product.price || product.salePrice || product.regularPrice}</span>
                        {product.comparePrice > product.price && (
                            <span className="text-lg text-muted-foreground line-through mb-1">৳{product.comparePrice}</span>
                        )}
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center border rounded-lg bg-background">
                                <button
                                    onClick={() => handleQuantityChange(-1)}
                                    className="p-3 hover:bg-muted disabled:opacity-50 transition-colors"
                                    disabled={quantity <= 1}
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <div className="w-12 text-center font-medium">{quantity}</div>
                                <button
                                    onClick={() => handleQuantityChange(1)}
                                    className="p-3 hover:bg-muted disabled:opacity-50 transition-colors"
                                    disabled={quantity >= (product.stock || 10)}
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            <Button
                                onClick={handleAddToCart}
                                size="lg"
                                className="flex-1 gap-2 bg-[#E31E24] hover:bg-[#b9151a]"
                                disabled={product.stock === 0}
                            >
                                <ShoppingCart className="h-5 w-5" />
                                {product.stock === 0 ? 'Out of Stock' : '+ Add to Bag'}
                            </Button>

                            <Button variant="outline" size="icon" className="h-12 w-12">
                                <Heart className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-3 py-4 border-t">
                        <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                            <Truck className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <div>
                                <h4 className="font-medium text-sm">Fast Delivery</h4>
                                <p className="text-xs text-muted-foreground">Within 1 hour in Dhaka</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                            <ShieldCheck className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <div>
                                <h4 className="font-medium text-sm">Quality Guarantee</h4>
                                <p className="text-xs text-muted-foreground">100% authentic products</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                            <RefreshCw className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <div>
                                <h4 className="font-medium text-sm">Easy Returns</h4>
                                <p className="text-xs text-muted-foreground">3 days return policy</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Description — full width below */}
            {product.description && (
                <div className="mt-10 border rounded-xl overflow-hidden">
                    <div className="flex border-b">
                        <div className="px-6 py-3 font-semibold text-sm bg-primary text-white border-b-2 border-primary">
                            Overview
                        </div>
                        <div className="px-6 py-3 font-semibold text-sm text-muted-foreground hover:text-foreground cursor-pointer">
                            Reviews
                        </div>
                    </div>
                    <div className="p-6">
                        <h3 className="font-bold text-base text-primary mb-3">Product Description</h3>
                        <div
                            className="text-muted-foreground prose prose-sm max-w-none text-sm leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: product.description }}
                        />
                    </div>
                </div>
            )}

            {/* Related Products */}
            <div className="mt-16">
                <h2 className="text-2xl font-bold mb-6">Related Products</h2>
                <RelatedProducts currentProductId={product.id} categorySlug={product.category?.slug} />
            </div>

            {/* Zoom Modal */}
            {showZoomModal && activeImage && (
                <ImageZoomModal
                    images={images.map(getImageUrl)}
                    initialIndex={selectedImage}
                    onClose={() => setShowZoomModal(false)}
                />
            )}
        </div>
    );
};

// Simple Internal Component for Related Products
const RelatedProducts = ({ currentProductId, categorySlug }) => {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const loadRelated = async () => {
            const data = await productService.getAll();
            // Filter by category and exclude current product
            const related = data.products
                .filter(p => p.category?.slug === categorySlug && p.id !== currentProductId)
                .slice(0, 4);
            setProducts(related);
        };
        loadRelated();
    }, [currentProductId, categorySlug]);

    if (products.length === 0) return null;

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map(product => (
                <Link key={product.id} to={`/product/${product.slug}`} className="group block border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">

                    <div className="p-4">
                        <h3 className="font-medium text-gray-900 group-hover:text-primary truncate">{product.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="font-bold text-primary">৳{product.price}</span>
                            {product.comparePrice > product.price && (
                                <span className="text-xs text-muted-foreground line-through">৳{product.comparePrice}</span>
                            )}
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
};

export default ProductPage;
