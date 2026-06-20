const variants = {
  success: "bg-green-600/20 text-green-400 border-green-600/30",
  danger: "bg-red-600/20 text-red-400 border-red-600/30",
  warning: "bg-yellow-600/20 text-yellow-400 border-yellow-600/30",
  info: "bg-sport-accent/20 text-sport-accent border-sport-accent/30",
  default: "bg-sport-card text-slate-300 border-sport-border",
};

export const Badge = ({ children, variant = "default", className = "" }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
