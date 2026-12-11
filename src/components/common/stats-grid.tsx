"use client";

import React from 'react'
import { motion, type Variants } from 'framer-motion'
import AnimatedValue from '@/shared/components/ui/AnimatedValue'

export interface StatItem {
    label: string
    value: number | string
}

interface StatsGridProps {
    stats: StatItem[]
    t?: (key: string) => string
    staggerContainer?: Variants
    fadeInUp?: Variants
    AnimatedValueComponent?: React.ComponentType<{ value: number | string; duration?: number }>
    className?: string
}

const defaultContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 }
    }
}

const defaultItemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.35, ease: "easeOut" }
    }
}

function StatsGrid({
    stats,
    t,
    staggerContainer = defaultContainerVariants,
    fadeInUp = defaultItemVariants,
    AnimatedValueComponent = AnimatedValue,
    className = ''
}: StatsGridProps) {
    return (
        <motion.dl
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2, margin: '-10px' }}
            className={`grid w-full h-full grid-cols-2 gap-4 sm:gap-5 ${className}`}
        >
            {stats.map((stat) => (
                <motion.div
                    key={stat.label}
                    variants={fadeInUp}
                    className="group relative flex h-full flex-col items-center justify-center min-h-[140px] overflow-hidden rounded-2xl border border-[#45B7BA]/20 bg-[#032131]/40 p-5 text-center shadow-lg backdrop-blur-xl transition-all duration-300 hover:border-[#45B7BA]/50 hover:bg-[#032131]/80"
                >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#45B7BA]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <dd className="relative z-10 text-2xl font-bold text-white sm:text-3xl md:text-4xl">
                        <AnimatedValueComponent value={stat.value} duration={1200} />
                    </dd>
                    <dt className="relative z-10 mt-2 px-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#45B7BA]">
                        {t ? t(stat.label) : stat.label}
                    </dt>
                </motion.div>
            ))}
        </motion.dl>
    )
}

export default StatsGrid