import { useDispatch, useSelector } from 'react-redux';
import { setFilters } from '../../store/slices/productSlice';

export default function ProductFilter() {
  const dispatch = useDispatch();
  const { filters } = useSelector(state => state.products);

  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'];

  const handleFilterChange = (key, value) => {
    dispatch(setFilters({ [key]: value }));
  };

  return (
    <div className="w-64 card p-6 sticky top-24 h-fit">
      <h3 className="font-bold text-xl mb-6">Filters</h3>

      {/* Search */}
      <div className="mb-6">
        <label className="block text-sm font-semibold mb-2 text-gray-700">Search Products</label>
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="input-field"
        />
      </div>

      {/* Categories */}
      <div className="mb-6">
        <label className="block text-sm font-semibold mb-3 text-gray-700">Categories</label>
        {categories.map(category => (
          <label key={category} className="flex items-center space-x-2 mb-2 cursor-pointer">
            <input
              type="radio"
              name="category"
              value={category}
              checked={filters.category === category}
              onChange={() => handleFilterChange('category', category)}
              className="w-4 h-4 text-indigo-600"
            />
            <span className="text-sm">{category}</span>
          </label>
        ))}
        <button
          onClick={() => handleFilterChange('category', '')}
          className="text-xs text-gray-500 hover:text-indigo-600 underline"
        >
          Clear filter
        </button>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-semibold mb-2 text-gray-700">Price Range</label>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="10000"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <p className="text-sm text-gray-600">
            Max: ₹{filters.maxPrice.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
