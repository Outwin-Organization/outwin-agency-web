import type { HTMLAttributes, ReactNode } from "react";

type ThemedCardProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
};

export function ThemedCard({ children, className = "", ...props }: ThemedCardProps) {
  return (
    <article
      {...props}
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-[#45B7BA]/20 bg-[#032131]/80 shadow-[0_12px_35px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow,transform,background-color] duration-300 ease-out hover:scale-[1.02] hover:border-[#45B7BA]/50 hover:bg-[#032131] hover:shadow-[0_16px_38px_rgba(0,0,0,0.45)] ${className}`}
    >
      {children}
    </article>
  );
}
