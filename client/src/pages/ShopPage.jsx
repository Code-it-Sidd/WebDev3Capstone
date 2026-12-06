import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, ArrowUpDown, X, Search } from 'lucide-react';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { DEMO_CATEGORIES, filterDemoProducts } from '../data/demoCatalog';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Filter States synced with URL query
  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [localSearch, setLocalSearch] = useState(keyword);
  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);

  useEffect(() => {
    // Fetch categories once
    const fetchCategories = async () => {
      try {
        const { data } = await API.get('/api/categories');
        setCategories(Array.isArray(data) ? data : DEMO_CATEGORIES);
      } catch (err) {
        console.error('Failed to load categories, using demo categories:', err);
        setCategories(DEMO_CATEGORIES);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    // Fetch products based on active filters
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (keyword) queryParams.set('keyword', keyword);
        if (category && category !== 'all') queryParams.set('category', category);
        if (sort) queryParams.set('sort', sort);
        if (minPrice) queryParams.set('minPrice', minPrice);
        if (maxPrice) queryParams.set('maxPrice', maxPrice);
        queryParams.set('page', page);
        queryParams.set('limit', 12);

        const { data } = await API.get(`/api/products?${queryParams.toString()}`);
        if (data && Array.isArray(data.products)) {
          setProducts(data.products);
          setPages(data.pages || 1);
          setTotalProducts(data.totalProducts ?? data.products.length);
        } else {
          const fallback = filterDemoProducts({ keyword, category, sort, minPrice, maxPrice });
          setProducts(fallback);
          setPages(1);
          setTotalProducts(fallback.length);
        }
      } catch (err) {
        console.error('Failed to load products, using demo catalog:', err);
        const fallback = filterDemoProducts({ keyword, category, sort, minPrice, maxPrice });
        setProducts(fallback);
        setPages(1);
        setTotalProducts(fallback.length);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword, category, sort, page, minPrice, maxPrice]);

  const updateFilter = (key, val) => {
    const nextParams = new URLSearchParams(searchParams);
    if (val && val !== 'all') {
      nextParams.set(key, val);
    } else {
      nextParams.delete(key);
    }
    nextParams.set('page', 1); // Reset to page 1 on filter change
    setSearchParams(nextParams);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (localMinPrice) nextParams.set('minPrice', localMinPrice);
    else nextParams.delete('minPrice');

    if (localMaxPrice) nextParams.set('maxPrice', localMaxPrice);
    else nextParams.delete('maxPrice');

    nextParams.set('page', 1);
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('keyword', localSearch.trim());
  };

  const clearAllFilters = () => {
    setLocalSearch('');
    setLocalMinPrice('');
    setLocalMaxPrice('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Explore Catalogue</h1>
          <p className="text-slate-500 text-sm mt-1">
            Showing <span className="font-semibold text-slate-800">{totalProducts}</span> available products
          </p>
        </div>

        {/* Search input in shop */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by keywords..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-indigo-600 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filter bar: Category pills + Sort dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4">
        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => updateFilter('category', 'all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              category === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => updateFilter('category', cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === cat.slug
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Sort and Clear */}
        <div className="flex items-center gap-3">
          {(keyword || category !== 'all' || minPrice || maxPrice) && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 px-2 py-1"
            >
              <X className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 font-medium">Sort:</span>
            <select
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="bg-transparent focus:outline-none font-semibold text-slate-800 cursor-pointer"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-200"></div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-lg mx-auto my-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No products match your criteria</h3>
            <p className="text-slate-500 text-sm mt-1">
              Try adjusting your search terms, removing filters, or browsing our full category listings.
            </p>
            <button
              onClick={clearAllFilters}
              className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button
              disabled={page <= 1}
              onClick={() => updateFilter('page', page - 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {[...Array(pages).keys()].map((x) => (
              <button
                key={x + 1}
                onClick={() => updateFilter('page', x + 1)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                  page === x + 1
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {x + 1}
              </button>
            ))}

            <button
              disabled={page >= pages}
              onClick={() => updateFilter('page', page + 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default ShopPage;
