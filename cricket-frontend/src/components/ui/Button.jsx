import { motion } from "framer-motion";

const variants = {
  primary: "bg-sport-accent hover:bg-sport-accent/80 text-black",
  secondary:
    "bg-sport-card border border-sport-border hover:bg-sport-border text-white",
  danger: "bg-red-600 hover:bg-red-700 text-white",
  success: "bg-green-600 hover:bg-green-700 text-white",
  warning: "bg-yellow-600 hover:bg-yellow-700 text-black",
  outline:
    "border-2 border-sport-accent text-sport-accent hover:bg-sport-accent/10",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
};

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  onClick,
  disabled = false,
  type = "button",
}) => {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      className={`${variants[variant]} ${sizes[size]} rounded-xl font-semibold transition-all duration-200 ${fullWidth ? "w-full" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${className}`}
    >
      {children}
    </motion.button>
  );
};
