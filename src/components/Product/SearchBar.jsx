import { useDispatch, useSelector } from 'react-redux';
import { setFilters } from '../../store/slices/productSlice';

export default function SearchBar({ onSearch }) {
  const dispatch = useDispatch();
  const { filters } = useSelector(state => state.products);

  const handleSearch = (e) => {
    const query = e.target.value;
    dispatch(setFilters({ search: query }));
    if (onSearch) onSearch(query);
  };

  return (
    <div className="relative max-w-md w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="text"
        placeholder="Search products..."
        value={filters.search}
        onChange={handleSearch}
        className="input-field pl-10 pr-4 py-3"
      />
    </div>
  );
}
