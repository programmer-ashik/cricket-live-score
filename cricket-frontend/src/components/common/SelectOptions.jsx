import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";

export const SelectOptions = ({
  label,
  name,
  value,
  onChange,
  options,
  disabled,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt === value);

  return (
    <div className='relative' ref={dropdownRef}>
      <label className='block text-sm text-gray-400 mb-1'>{label}</label>

      {/* Animated Button */}
      <motion.button
        type='button'
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        whileTap={{ scale: 0.98 }}
        className={`
          w-full bg-sports-border rounded-lg p-2 text-left
          flex items-center justify-between
          focus:outline-none focus:ring-2 focus:ring-sports-accent
          transition-all duration-200
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-sports-border/80"}
        `}
      >
        <span className={!selectedOption ? "text-gray-400" : "text-white"}>
          {selectedOption || `Select ${label}`}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <FiChevronDown className='text-gray-400' />
        </motion.div>
      </motion.button>

      {/* Animated Dropdown */}
      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className='absolute z-50 w-full mt-1 bg-sports-border rounded-lg shadow-lg overflow-hidden'
          >
            <div className='py-1'>
              {options.map((option, idx) => (
                <motion.button
                  key={option}
                  type='button'
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => {
                    onChange({ target: { name, value: option } });
                    setIsOpen(false);
                  }}
                  className={`
                    w-full px-4 py-2 text-left hover:bg-sports-accent/10
                    transition-all duration-150
                    ${value === option ? "bg-sports-accent/20 text-sports-accent" : "text-white"}
                  `}
                >
                  {option}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
