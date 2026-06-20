export const Input = ({ label, error, className = '', ...props }) => {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>}
      <input
        className={`w-full bg-sport-card border ${error ? 'border-red-500' : 'border-sport-border'} rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-sport-accent transition-colors`}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};