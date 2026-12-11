import type { SpaceType } from "@/lib/schemas/areas/spacetype.schema";

export function spaceNamesByIdentifier(spaces: SpaceType[] | undefined): Map<string, string> {
  return new Map((spaces ?? []).flatMap((space) => [
    [space.id, space.space_name_ar],
    [space.space_key, space.space_name_ar],
  ]));
}

export const SPACE_DOT_HEX = ["#69d7da", "#73d6da", "#b1c9e5", "#879393"];
export const SPACE_DOT_CLASS = ["bg-studio-primary", "bg-studio-tertiary", "bg-studio-secondary", "bg-studio-outline"];
