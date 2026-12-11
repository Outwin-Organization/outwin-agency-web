import React from "react";
import type { HTMLAttributes } from "react";

interface SectionWrapperProps extends HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  maxW?: string;
}

const SectionWrapper = ({
  children,
  className = "",
  maxW = "max-w-7xl",
  ...props
}: SectionWrapperProps) => {
  return (
    <section className={`w-full ${className}`} {...props}>
      <div className={`container mx-auto w-full ${maxW}`}>{children}</div>
    </section>
  );
};

export default SectionWrapper;