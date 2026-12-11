import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { getSessionPriceConfigKey, getPhotographerPriceKey } from "@/lib/booking/session-price-mapping";

export interface BookingPriceFormInput {
  customer_type?: string;
  duration?: string | number;
  space?: string;
  space_key?: string;
  photographer_rental_type?: string;
  photographer_equipments?: string[];
  session?: string;
  session_price?: string | number;
  needs_editing?: string;
  editing_type?: string;
  [key: string]: unknown;
}

const EQUIPMENT_PRICE_MAP: Record<string, string> = {
  gimbal_slider: "gimbal_slider_session",
  teleprompter: "teleprompter_session",
  podcast_mic: "podcast_mic",
  rgb_lighting: "rgb_lighting",
  custom_decoration: "custom_decoration",
};

const EDITING_PRICE_MAP: Record<string, string> = {
  reels: "editing_reel_basic",
  "full-video": "editing_video_full",
  "podcast-ep": "editing_podcast_full",
};

/**
 * Calculate total booking price dynamically as user fills the form
 */
export function calculateBookingPrice(
  form: BookingPriceFormInput,
  priceConfigs: PriceConfig[]
): number {
  let total = 0;

  const isPhotographer = form.customer_type === "photographer";
  const hours = Number(form.duration) || 1;

  // 1. Base price (Space + Session/Rental)
  if (isPhotographer) {
    if (form.space && form.photographer_rental_type) {
      const spaceKey = form.space_key;
      if (spaceKey) {
        const rentalType = form.photographer_rental_type as "space_only" | "space_and_equipment";
        const priceKey = getPhotographerPriceKey(spaceKey, rentalType);

        if (priceKey) {
          const config = priceConfigs.find((c) => c.key === priceKey);
          if (config) {
            total += Number(config.price) * hours;
          }
        }
      }
    }

    if (Array.isArray(form.photographer_equipments) && form.photographer_equipments.length > 0) {
      for (const equipmentId of form.photographer_equipments) {
        const priceKey = EQUIPMENT_PRICE_MAP[equipmentId];
        if (priceKey) {
          const config = priceConfigs.find((c) => c.key === priceKey);
          if (config) {
            total += Number(config.price);
          }
        }
      }
    }
  } else {
    if (form.session) {
      const priceKey = getSessionPriceConfigKey(form.session);
      let sessionPriceFound = false;

      if (priceKey) {
        const config = priceConfigs.find((c) => c.key === priceKey);
        if (config) {
          total += Number(config.price) * hours;
          sessionPriceFound = true;
        }
      }

      if (!sessionPriceFound && form.session_price) {
        total += Number(form.session_price) * hours;
      }
    }
  }

  // 2. Editing services
  if (form.needs_editing === "yes" && form.editing_type) {
    const priceKey = EDITING_PRICE_MAP[form.editing_type];
    if (priceKey) {
      const config = priceConfigs.find((c) => c.key === priceKey);
      if (config) {
        total += Number(config.price);
      }
    }
  }

  return Math.round(total);
}
