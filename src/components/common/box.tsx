"use client"
import { motion, type HTMLMotionProps } from "framer-motion";

type BoxProps = HTMLMotionProps<"article"> & {
  title?: string;
  key?: string;
  top?: string;
  highlight?: string;
  description?: string;
};

const Box = ({ className = "", top, title, highlight, description, key, ...motionProps }: BoxProps) => {
  return (
    <motion.article
      key={key}
      {...motionProps}
      className={`project-feature group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#45B7BA]/20 bg-[#032131]/30 p-6 shadow-md backdrop-blur-xl transition-colors duration-500 hover:border-[#45B7BA]/60 hover:bg-[#032131]/70 ${className}`}
    >
      <div className="absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r from-[#45B7BA] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="text-sm font-semibold text-[#45B7BA]">{top}</span>
      <div className="flex">
        <h2 className="mt-5 text-xl font-bold text-white transition-colors duration-300 group-hover:text-[#5AE9FD]">{title}</h2>
        {highlight && (
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] via-[#5AE9FD] to-[#2F8FA0]">{highlight}</span>
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-gray-400">
        {description}
      </p>
    </motion.article>
  );
};

export default Box;
