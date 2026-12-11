"use client";

import React from 'react'
import { motion, type Variants } from 'framer-motion'

interface TopHeroProps {
    title: React.ReactNode
    highlight?: React.ReactNode
    badge?: string
    description?: React.ReactNode
    variant?: Variants
    className?: string
    children?: React.ReactNode
}

const defaultVariant: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
}

function TopHero({
    title,
    highlight,
    badge,
    description,
    variant = defaultVariant,
    className = '',
    children
}: TopHeroProps) {
    return (
        <motion.header
            variants={variant}
            initial="hidden"
            animate="visible"
            className={`group relative h-full overflow-hidden rounded-3xl border border-[#45B7BA]/30 bg-gradient-to-br from-[#032131]/80 to-[#02131e]/90 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-10 md:p-12 ${className}`}
        >
            {/* Top Hover Border Glow */}
            <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#45B7BA] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

            {/* Ambient Background Glow */}
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#45B7BA]/10 blur-3xl transition-all duration-500 group-hover:bg-[#45B7BA]/20" />

            <div className="relative z-10 flex flex-col items-between h-full">
                <div>
                    {badge && (
                        <span className="mb-4 inline-block text-sm font-semibold text-[#45B7BA]">
                            {badge}
                        </span>
                    )}

                    <h1 className="text-3xl font-bold leading-[1.25] text-white sm:text-4xl md:text-6xl">
                        {title}{' '}
                        {highlight && (
                            <span className="bg-gradient-to-r from-[#45B7BA] via-[#5AE9FD] to-[#2F8FA0] bg-clip-text text-transparent">
                                {highlight}
                            </span>
                        )}
                    </h1>

                    {description && (
                        <p className="mt-6 max-w-2xl text-sm font-semibold leading-relaxed text-gray-300 sm:text-base">
                            {description}
                        </p>
                    )}
                </div>

                {children && <div className="mt-8 flex items-end h-full">{children}</div>}
            </div>
        </motion.header>
    )
}

export default TopHero