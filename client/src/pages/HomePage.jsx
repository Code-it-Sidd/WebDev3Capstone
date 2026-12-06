import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Zap } from 'lucide-react';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '../data/demoCatalog';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load featured products and categories from the backend when the page opens
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          API.get('/api/products/featured'),
          API.get('/api/categories'),
        ]);
        const validProds = Array.isArray(prodRes.data) ? prodRes.data : DEMO_PRODUCTS.filter((p) => p.isFeatured);
        const validCats = Array.isArray(catRes.data) ? catRes.data : DEMO_CATEGORIES;
        setFeaturedProducts(validProds);
        setCategories(validCats);
      } catch (err) {
        console.error('Error loading home data, using demo catalog:', err);
        setFeaturedProducts(DEMO_PRODUCTS.filter((p) => p.isFeatured));
        setCategories(DEMO_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-14">
      {/* Hero Banner */}
      <section className="bg-slate-900 text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-6">
        <div className="max-w-7xl mx-auto px-6 py-16 sm:py-20 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-600/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold">
              Full-Stack MERN Storefront
            </span>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Simple, Modern <span className="text-indigo-400">Online Shopping</span>.
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-lg leading-relaxed">
              Browse electronics, fashion, workspace gear, and everyday essentials with instant search, cart persistence, and demo order tracking.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm"
              >
                Demo Login
              </Link>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-4/3 bg-slate-800">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&auto=format&fit=crop&q=80"
              alt="Featured Headphones"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Departments</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Browse Categories</h2>
          </div>
          <Link to="/shop" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 border border-slate-200 hover:shadow-md transition-shadow"
            >
              <img
                src={cat.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3">
                <h3 className="text-white font-bold text-sm sm:text-base">{cat.name}</h3>
                <p className="text-slate-200 text-xs line-clamp-1">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Popular Picks</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Featured Products</h2>
          </div>
          <Link to="/shop" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-72 animate-pulse border border-slate-200"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
