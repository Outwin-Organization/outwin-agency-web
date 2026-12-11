import { ProductIcon, VideoIcon } from "@/features/studio/shared/icons";

export const SPACE_ICONS = {
    video: <VideoIcon className="w-8 h-8 text-[var(--color-accent)]" />,
    product: <ProductIcon className="w-8 h-8 text-[var(--color-accent)]" />,
} as const;