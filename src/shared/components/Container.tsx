import React from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ContainerProps = ComponentPropsWithoutRef<"main"> & {
  children?: ReactNode;
  gapY?: string;
};

export function Container({
  children,
  className = "",
  gapY = "10",
  ...props
}: ContainerProps) {
  return (
    <main
      {...props}
      className={`w-full min-w-0 px-4 pb-15 sm:px-6 lg:px-8 ${className}`}
    >
      <div className={`mx-auto w-full max-w-7xl min-w-0 space-y-${gapY}`}>
        {children}
      </div>
    </main>
  );
}