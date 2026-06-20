import { useState, useRef, useEffect } from "react";
import { FiSearch, FiChevronDown, FiChevronUp, FiX } from "react-icons/fi";

export const SearchableSelect = ({
  label,
  options = [],
  value = "",
  onChange,
  placeholder = "Select...",
  disabled = false,
  required = false,
  icon = null,
  className = "",
  renderOption = null,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Filter options based on search term
  const filteredOptions = options.filter((option) => {
    const searchLower = searchTerm.toLowerCase();
    const optionName = option.name?.toLowerCase() || "";
    const optionRole = option.role?.toLowerCase() || "";
    const optionJersey = option.jerseyNumber?.toString() || "";

    return (
      optionName.includes(searchLower) ||
      optionRole.includes(searchLower) ||
      optionJersey.includes(searchLower)
    );
  });

  // Find selected option
  const selectedOption = options.find((opt) => {
    const optId = opt._id || opt.id;
    return optId === value;
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          const selected = filteredOptions[highlightedIndex];
          const selectedId = selected._id || selected.id;
          onChange({ target: { value: selectedId } });
          setIsOpen(false);
          setSearchTerm("");
          setHighlightedIndex(-1);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSearchTerm("");
        setHighlightedIndex(-1);
        break;
      default:
        break;
    }
  };

  // Default option renderer
  const defaultRenderOption = (option) => {
    const optionId = option._id || option.id;
    const isSelected = optionId === value;

    return (
      <div className='flex items-center justify-between w-full'>
        <div className='flex items-center gap-3'>
          {/* Jersey Number Badge */}
          {option.jerseyNumber && (
            <span className='w-8 h-8 rounded-full bg-sports-accent/20 text-sports-accent flex items-center justify-center text-xs font-bold'>
              #{option.jerseyNumber}
            </span>
          )}
          <div className='text-left'>
            <p className='font-medium text-white'>{option.name}</p>
            <p className='text-xs text-gray-400'>
              {option.role || "Player"} | {option.battingStyle || "N/A"} |{" "}
              {option.bowlingStyle || "N/A"}
            </p>
          </div>
        </div>
        {isSelected && (
          <span className='text-green-500 text-sm'>✓ Selected</span>
        )}
      </div>
    );
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Label */}
      {label && (
        <label className='block text-sm text-gray-400 mb-1'>
          {label}
          {required && <span className='text-red-500 ml-1'>*</span>}
        </label>
      )}

      {/* Select Button */}
      <button
        type='button'
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full bg-sports-border rounded-lg p-3 text-left
          flex items-center justify-between
          focus:outline-none focus:ring-2 focus:ring-sports-accent
          transition-all duration-200
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-sports-border/80"}
        `}
        onKeyDown={handleKeyDown}
      >
        <div className='flex items-center gap-2 flex-1'>
          {icon && <span className='text-gray-400'>{icon}</span>}
          <span className={!selectedOption ? "text-gray-400" : "text-white"}>
            {selectedOption ? selectedOption.name : placeholder}
          </span>
        </div>
        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
      </button>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div className='absolute z-50 w-full mt-1 bg-sports-border rounded-lg shadow-lg overflow-hidden'>
          {/* Search Input */}
          <div className='p-2 border-b border-sports-accent/30'>
            <div className='relative'>
              <FiSearch
                className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400'
                size={14}
              />
              <input
                ref={searchInputRef}
                type='text'
                placeholder='Search player...'
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setHighlightedIndex(-1);
                }}
                className='w-full bg-sports-primary/50 rounded-lg pl-9 pr-8 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-sports-accent'
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2'
                >
                  <FiX size={14} className='text-gray-400 hover:text-white' />
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className='max-h-60 overflow-y-auto'>
            {filteredOptions.length === 0 ? (
              <div className='p-4 text-center text-gray-400'>
                No players found
              </div>
            ) : (
              filteredOptions.map((option, index) => {
                const optionId = option._id || option.id;
                const isHighlighted = index === highlightedIndex;
                const isSelected = optionId === value;

                return (
                  <button
                    key={optionId}
                    type='button'
                    onClick={() => {
                      onChange({ target: { value: optionId } });
                      setIsOpen(false);
                      setSearchTerm("");
                      setHighlightedIndex(-1);
                    }}
                    className={`
                      w-full p-3 text-left transition-all duration-150
                      flex items-center justify-between
                      ${isHighlighted ? "bg-sports-accent/20" : ""}
                      ${isSelected ? "bg-sports-accent/10 border-l-2 border-sports-accent" : ""}
                      hover:bg-sports-accent/10
                    `}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    {renderOption
                      ? renderOption(option)
                      : defaultRenderOption(option)}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer with count */}
          <div className='p-2 border-t border-sports-accent/30 text-xs text-gray-400'>
            {filteredOptions.length} player(s) available
          </div>
        </div>
      )}
    </div>
  );
};
