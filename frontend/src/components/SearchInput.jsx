export default function SearchInput({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div className="input-group">
      <span className="input-group-text" aria-hidden="true">⌕</span>
      <input
        type="search"
        className="form-control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
