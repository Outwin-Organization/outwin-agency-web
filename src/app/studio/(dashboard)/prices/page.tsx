"use client";

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { usePriceConfigs } from "@/features/studio-admin/hooks/use-price-configs";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { DEPRECATED_ADDON_PRICE_KEYS } from "@/lib/booking/required-price-configs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PRICE_TYPE_LABELS: Record<PriceConfig["price_type"], string> = {
  per_hour: "بالساعة",
  per_session: "بالجلسة",
  per_unit: "لكل وحدة",
  percentage: "نسبة",
  per_day: "باليوم",
};

const PRICE_TYPE_DESCRIPTIONS: Record<PriceConfig["price_type"], string> = {
  per_hour: "تسعير مرتبط بالساعة",
  per_session: "تسعير مرتبط بالجلسة والإضافات",
  per_unit: "تسعير مرتبط بكل عنصر أو خدمة",
  percentage: "قيمة محسوبة كنسبة مئوية",
  per_day: "تسعير يومي",
};

function formatUpdatedAt(value?: string) {
  if (!value) return "غير متاح";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "غير متاح";

  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function InlineSaveEditor({
  value,
  isSaving,
  canEdit,
  hasChanged,
  inputType = "text",
  min,
  step,
  suffix,
  onChange,
  onSave,
}: {
  value: string;
  isSaving: boolean;
  canEdit: boolean;
  hasChanged: boolean;
  inputType?: "text" | "number";
  min?: string;
  step?: string;
  suffix?: string;
  onChange: (nextValue: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Input
          type={inputType}
          min={min}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && hasChanged && !isSaving && canEdit) {
              event.preventDefault();
              onSave();
            }
          }}
          disabled={!canEdit || isSaving}
          className="h-9 rounded-xl border-studio-outline-variant bg-studio-surface-container-high text-studio-on-surface"
        />
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          disabled={!hasChanged || !canEdit || isSaving}
          className="h-9 rounded-xl bg-studio-primary px-3 text-studio-on-primary hover:bg-studio-primary-fixed disabled:opacity-50"
        >
          {isSaving ? "جارٍ..." : "حفظ"}
        </Button>
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-studio-on-surface-variant">{suffix ?? ""}</span>
        {!canEdit ? <span className="text-red-300">لا يمكن تعديل هذا العنصر</span> : null}
      </div>
    </div>
  );
}

const PriceConfigTableRow = memo(function PriceConfigTableRow({
  config,
  onSaveName,
  onSavePrice,
  isSaving,
}: {
  config: PriceConfig;
  onSaveName: (config: PriceConfig, name: string) => Promise<void>;
  onSavePrice: (config: PriceConfig, price: number) => Promise<void>;
  isSaving: boolean;
}) {
  const { canManageStudio } = useCurrentProfile();
  const [draftName, setDraftName] = useState(config.name_ar);
  const [draftPrice, setDraftPrice] = useState(String(config.price));

  useEffect(() => {
    setDraftName(config.name_ar);
  }, [config.name_ar]);

  useEffect(() => {
    setDraftPrice(String(config.price));
  }, [config.price]);

  const nameChanged = draftName.trim() !== config.name_ar;
  const priceChanged = draftPrice.trim() !== String(config.price);

  return (
    <TableRow className="border-b border-studio-outline-variant/30 hover:bg-studio-surface-container-high/40">
      <TableCell className="px-5 py-3 w-[40%]">
        <InlineSaveEditor
          value={draftName}
          isSaving={isSaving}
          canEdit={canManageStudio && Boolean(config.id)}
          hasChanged={nameChanged}
          suffix={config.name_en}
          onChange={setDraftName}
          onSave={() => onSaveName(config, draftName)}
        />
      </TableCell>

      <TableCell className="px-5 py-3 w-[30%]">
        <InlineSaveEditor
          value={draftPrice}
          isSaving={isSaving}
          canEdit={canManageStudio && Boolean(config.id)}
          hasChanged={priceChanged}
          inputType="number"
          min="0"
          step={config.price_type === "percentage" ? "0.01" : "1"}
          suffix={config.price_type === "percentage" ? "%" : config.currency}
          onChange={setDraftPrice}
          onSave={() => onSavePrice(config, Number(draftPrice))}
        />
      </TableCell>

      <TableCell className="px-5 py-3 w-[15%]">
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-studio-on-surface">{config.unit_label_ar}</div>
          <div className="text-xs text-studio-on-surface-variant">{config.unit_label_en}</div>
        </div>
      </TableCell>

      <TableCell className="px-5 py-3 w-[15%] text-sm text-studio-on-surface-variant">
        {formatUpdatedAt(config.updated_at)}
      </TableCell>
    </TableRow>
  );
});

const PriceConfigCard = memo(function PriceConfigCard({
  config,
  onSaveName,
  onSavePrice,
  isSaving,
}: {
  config: PriceConfig;
  onSaveName: (config: PriceConfig, name: string) => Promise<void>;
  onSavePrice: (config: PriceConfig, price: number) => Promise<void>;
  isSaving: boolean;
}) {
  const { canManageStudio } = useCurrentProfile();
  const [draftName, setDraftName] = useState(config.name_ar);
  const [draftPrice, setDraftPrice] = useState(String(config.price));

  useEffect(() => {
    setDraftName(config.name_ar);
  }, [config.name_ar]);

  useEffect(() => {
    setDraftPrice(String(config.price));
  }, [config.price]);

  const nameChanged = draftName.trim() !== config.name_ar;
  const priceChanged = draftPrice.trim() !== String(config.price);

  return (
    <div className="rounded-2xl border border-studio-outline-variant bg-studio-surface-container-high/60 p-4 space-y-3">
      <InlineSaveEditor
        value={draftName}
        isSaving={isSaving}
        canEdit={canManageStudio && Boolean(config.id)}
        hasChanged={nameChanged}
        suffix={config.name_en}
        onChange={setDraftName}
        onSave={() => onSaveName(config, draftName)}
      />

      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-lg bg-studio-surface-container px-2 py-0.5 text-xs text-studio-primary font-mono">
          {config.key}
        </code>
        <Badge variant="outline" className="rounded-full border-studio-outline-variant px-2.5 py-0.5 text-xs text-studio-on-surface">
          {config.unit_label_ar}
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-studio-outline-variant/30">
        <div>
          <div className="text-xs text-studio-on-surface-variant mb-1">السعر</div>
          <InlineSaveEditor
            value={draftPrice}
            isSaving={isSaving}
            canEdit={canManageStudio && Boolean(config.id)}
            hasChanged={priceChanged}
            inputType="number"
            min="0"
            step={config.price_type === "percentage" ? "0.01" : "1"}
            suffix={config.price_type === "percentage" ? "%" : config.currency}
            onChange={setDraftPrice}
            onSave={() => onSavePrice(config, Number(draftPrice))}
          />
        </div>
        <div>
          <div className="text-xs text-studio-on-surface-variant mb-1">آخر تحديث</div>
          <div className="text-sm text-studio-on-surface">{formatUpdatedAt(config.updated_at)}</div>
        </div>
      </div>
    </div>
  );
});

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            className="h-[100px] animate-pulse rounded-2xl border border-studio-outline-variant bg-studio-surface-container/70"
          />
        ))}
      </div>
      <Card className="h-[400px] animate-pulse rounded-2xl border border-studio-outline-variant bg-studio-surface-container/70" />
    </div>
  );
}

function EmptyState({ hasQuery }: { hasQuery: boolean }) {
  return (
    <Card className="rounded-2xl border border-dashed border-studio-outline-variant bg-studio-surface-container/70 p-10 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
        <span className="material-symbols-outlined text-[36px] text-studio-primary">inventory_2</span>
        <h2 className="font-studio-title-lg text-studio-title-lg font-semibold text-studio-on-surface">
          {hasQuery ? "لا توجد نتائج مطابقة للبحث" : "لا توجد أسعار مسجلة"}
        </h2>
        <p className="text-sm text-studio-on-surface-variant">
          {hasQuery
            ? "جرّب البحث باسم آخر أو بكلمة مفتاحية مختلفة."
            : "جدول الأسعار لا يحتوي على عناصر حالياً."}
        </p>
      </div>
    </Card>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="rounded-2xl border border-red-400/30 bg-red-500/5 p-8 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
        <span className="material-symbols-outlined text-[34px] text-red-300">error</span>
        <h2 className="font-studio-title-lg text-studio-title-lg font-semibold text-studio-on-surface">
          تعذر تحميل جدول الأسعار
        </h2>
        <p className="text-sm text-studio-on-surface-variant">
          حدثت مشكلة أثناء قراءة بيانات `price_config`.
        </p>
        <Button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-studio-primary px-5 text-studio-on-primary hover:bg-studio-primary-fixed"
        >
          إعادة المحاولة
        </Button>
      </div>
    </Card>
  );
}

export default function PricesPage() {
  const { canManageStudio } = useCurrentProfile();
  const {
    priceConfigs,
    isLoading,
    isError,
    refetch,
    updatePriceConfig,
    isUpdating,
    syncRequiredConfigs,
    isSyncing,
  } = usePriceConfigs();

  const [query, setQuery] = useState("");
  const [savingConfigId, setSavingConfigId] = useState<string | null>(null);

  // Deduplicate and filter out deprecated aliases cleanly
  const uniqueConfigs = useMemo(() => {
    const seen = new Set<string>();
    return priceConfigs.filter((config) => {
      if (DEPRECATED_ADDON_PRICE_KEYS.has(config.key)) return false;
      if (seen.has(config.key)) return false;
      seen.add(config.key);
      return true;
    });
  }, [priceConfigs]);

  const handleSyncRequired = async () => {
    try {
      const synced = await syncRequiredConfigs();
      const syncedList = Array.isArray(synced) ? synced : [];
      if (syncedList.length > 0) {
        toast.success(`تمت مزامنة وإضافة ${syncedList.length} عنصر تسعير مطلوب.`);
      } else {
        toast.info("جميع عناصر التسعير والإضافات متزامنة ومسجلة في النظام.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر إجراء المزامنة الآن.");
    }
  };

  const handleSavePrice = useCallback(
    async (config: PriceConfig, price: number) => {
      if (!config.id) {
        toast.error("تعذر تحديد عنصر السعر المطلوب تعديله.");
        return;
      }
      if (Number.isNaN(price) || price < 0) {
        toast.error("أدخل قيمة سعر صحيحة أكبر من أو تساوي صفر.");
        return;
      }
      if (price === Number(config.price)) return;

      try {
        setSavingConfigId(config.id);
        await updatePriceConfig({ id: config.id, price });
        toast.success(`تم تحديث سعر ${config.name_ar}`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "تعذر تحديث السعر الآن.";
        toast.error(message);
      } finally {
        setSavingConfigId(null);
      }
    },
    [updatePriceConfig]
  );

  const handleSaveName = useCallback(
    async (config: PriceConfig, name: string) => {
      const trimmed = name.trim();
      if (!config.id) {
        toast.error("تعذر تحديد اسم الخدمة المطلوب تعديله.");
        return;
      }
      if (!trimmed.length) {
        toast.error("أدخل اسم خدمة صحيح.");
        return;
      }
      if (trimmed === config.name_ar) return;

      try {
        setSavingConfigId(config.id);
        await updatePriceConfig({ id: config.id, name_ar: trimmed });
        toast.success(`تم تحديث اسم الخدمة ${trimmed}`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "تعذر تحديث اسم الخدمة الآن.";
        toast.error(message);
      } finally {
        setSavingConfigId(null);
      }
    },
    [updatePriceConfig]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredConfigs = useMemo(() => {
    if (!normalizedQuery) return uniqueConfigs;

    return uniqueConfigs.filter((config) => {
      const haystack = [
        config.key,
        config.name_ar,
        config.name_en,
        config.unit_label_ar,
        config.unit_label_en,
        PRICE_TYPE_LABELS[config.price_type] ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, uniqueConfigs]);

  const visibleGroups = useMemo(() => {
    const groups: Record<PriceConfig["price_type"], PriceConfig[]> = {
      per_hour: [],
      per_session: [],
      per_unit: [],
      percentage: [],
      per_day: [],
    };

    filteredConfigs.forEach((config) => {
      if (groups[config.price_type]) {
        groups[config.price_type].push(config);
      }
    });

    return (Object.entries(groups) as Array<[PriceConfig["price_type"], PriceConfig[]]>).filter(
      ([, items]) => items.length > 0
    );
  }, [filteredConfigs]);

  const stats = useMemo(() => {
    const activeCount = uniqueConfigs.filter((config) => config.is_active).length;
    const lastUpdated = uniqueConfigs
      .map((config) => config.updated_at)
      .filter((value): value is string => Boolean(value))
      .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0];

    return {
      total: uniqueConfigs.length,
      activeCount,
      lastUpdated,
    };
  }, [uniqueConfigs]);

  if (isLoading) {
    return (
      <div className="p-studio_container_padding space-y-studio_stack_lg" dir="rtl">
        <LoadingState />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-studio_container_padding space-y-studio_stack_lg" dir="rtl">
        <ErrorState onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="p-studio_container_padding space-y-studio_stack_lg" dir="rtl">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-studio-outline-variant/40 pb-studio_stack_sm lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-studio-headline-md text-studio-headline-md font-bold text-studio-on-surface">
            صفحة الأسعار
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-studio-on-surface-variant">
            إدارة مباشرة لجميع عناصر التسعير والإضافات في الاستوديو مع منع التكرار وتحديث فوري.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canManageStudio && <Button
            variant="outline"
            size="sm"
            onClick={handleSyncRequired}
            disabled={isSyncing}
            className="rounded-xl border-studio-outline-variant bg-studio-surface-container-high/60 text-studio-on-surface hover:bg-studio-surface-container"
          >
            {isSyncing ? "جاري المزامنة..." : "مزامنة إضافات الفورم والأسعار"}
          </Button>}

          <div className="flex items-center gap-2 text-sm text-studio-on-surface-variant">
            <span>آخر تحديث:</span>
            <span className="rounded-full border border-studio-outline-variant bg-studio-surface-container-high px-3 py-1 text-studio-on-surface">
              {formatUpdatedAt(stats.lastUpdated)}
            </span>
          </div>
        </div>
      </div>

      {/* Search and Stats Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant text-[18px]">
            search
          </span>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 rounded-xl border-studio-outline-variant bg-studio-surface-container-high/70 pr-10 pl-10 text-studio-on-surface"
            placeholder="بحث عن عنصر تسعير أو إضافة بالاسم أو الكود..."
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant hover:text-studio-on-surface"
              aria-label="مسح البحث"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3 text-sm text-studio-on-surface-variant self-end sm:self-center">
          <span>إجمالي العناصر: <strong className="text-studio-on-surface">{stats.total}</strong></span>
          {normalizedQuery && (
            <span className="rounded-full bg-studio-primary/10 border border-studio-primary/20 text-studio-primary px-2.5 py-0.5 text-xs font-semibold">
              مطابق للبحث: {filteredConfigs.length}
            </span>
          )}
        </div>
      </div>

      {/* Groups List */}
      {filteredConfigs.length === 0 ? (
        <EmptyState hasQuery={normalizedQuery.length > 0} />
      ) : (
        <div className="space-y-6">
          {visibleGroups.map(([type, items]) => (
            <Card
              key={type}
              className="overflow-hidden rounded-2xl border border-studio-outline-variant bg-studio-surface-container/80 shadow-md"
            >
              {/* Group Header */}
              <div className="flex flex-col gap-2 border-b border-studio-outline-variant/50 bg-studio-surface-container-high/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-studio-title-lg text-studio-title-lg font-semibold text-studio-on-surface">
                      {PRICE_TYPE_LABELS[type]}
                    </h2>
                    <Badge
                      variant="outline"
                      className="rounded-full border-studio-outline-variant bg-studio-surface-container-low px-2.5 py-0.5 text-xs text-studio-on-surface font-semibold"
                    >
                      {items.length}
                    </Badge>
                  </div>
                  <p className="text-xs text-studio-on-surface-variant">{PRICE_TYPE_DESCRIPTIONS[type]}</p>
                </div>
              </div>

              {/* Desktop Table View */}
              <div className="hidden overflow-x-auto lg:block">
                <Table className="w-full text-right">
                  <TableHeader>
                    <TableRow className="border-b border-studio-outline-variant/40 hover:bg-transparent">
                      <TableHead className="px-5 py-3 text-right text-studio-on-surface-variant">الاسم</TableHead>
                      <TableHead className="px-5 py-3 text-right text-studio-on-surface-variant">السعر</TableHead>
                      <TableHead className="px-5 py-3 text-right text-studio-on-surface-variant">الوحدة</TableHead>
                      <TableHead className="px-5 py-3 text-right text-studio-on-surface-variant">آخر تحديث</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((config) => (
                      <PriceConfigTableRow
                        key={config.id ?? config.key}
                        config={config}
                        onSaveName={handleSaveName}
                        onSavePrice={handleSavePrice}
                        isSaving={savingConfigId === config.id && isUpdating}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards View */}
              <div className="grid gap-3 p-4 lg:hidden">
                {items.map((config) => (
                  <PriceConfigCard
                    key={config.id ?? config.key}
                    config={config}
                    onSaveName={handleSaveName}
                    onSavePrice={handleSavePrice}
                    isSaving={savingConfigId === config.id && isUpdating}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
