/**
 * Reusable Button Component
 * Supports: Primary, Secondary, Outline, Ghost variants
 * Supports: Link behavior with optional external target
 */
import Link from "next/link";

const variants = {
  primary: "bg-[#45B7BA] text-[#052636] hover:bg-[#2c989c] shadow-xl",
  secondary: "bg-[#052636] text-white hover:bg-[#0d3547]",
  outline: "bg-transparent border-2 border-white text-white hover:bg-[#45B7BA]/10",
  ghost: "bg-transparent text-white hover:bg-white/10",
  contact: "bg-[#00445C] text-white hover:bg-[#003349] border border-white/10 shadow-md",
};

const sizes = {
  sm: "text-sm px-4 py-2",
  md: "text-sm px-5 py-3",
  lg: "text-lg px-8 py-4",
};

const Button = ({
  children,
  href,
  variant = "primary",
  size = "md",
  isExternal = false,
  isActive = false,
  className = "",
  onClick,
  icon,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-bold rounded-xl transition-all duration-300";
  const activeStyles = isActive ? "bg-[#45B7BA] text-[#052636] shadow-md scale-105" : "";
  
  const combinedStyles = `${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${activeStyles} ${className}`.trim();

  // If it's a link
  if (href) {
    const linkProps = {
      href,
      className: combinedStyles,
      ...(isExternal && { target: "_blank", rel: "noopener noreferrer" }),
      ...props,
    };

    return (
      <Link {...linkProps}>
        {icon && <span className="mr-2">{icon}</span>}
        {children}
      </Link>
    );
  }

  // Regular button
  return (
    <button type="button" className={combinedStyles} onClick={onClick} {...props}>
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
