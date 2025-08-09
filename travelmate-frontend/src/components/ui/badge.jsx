


// components/ui/badge.jsx
export function Badge({ children, className = '', variant = 'default', ...props }) {
    const variants = {
      default: 'bg-blue-500 text-white',
      secondary: 'bg-gray-200 text-gray-800',
    };
    return (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }
  