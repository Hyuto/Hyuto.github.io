"use client";

import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/cn";
import labels from "./labels.json";
import { isValidThreshold, MAX_CLASS_FILTERS, YOLO_MODELS, type YoloModelId } from "./lib/detect";

interface SettingsPanelProps {
  threshold: number;
  onThresholdChange: (next: number) => void;
  modelId: YoloModelId;
  onModelChange: (next: YoloModelId) => void;
  selectedClasses: readonly string[];
  onSelectedClassesChange: (next: string[]) => void;
  disabled?: boolean;
}

export function YoloSettingsPanel({
  threshold,
  onThresholdChange,
  modelId,
  onModelChange,
  selectedClasses,
  onSelectedClassesChange,
  disabled = false,
}: SettingsPanelProps) {
  const [thresholdInput, setThresholdInput] = useState(String(threshold));
  const [thresholdError, setThresholdError] = useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filteredLabels = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return labels;
    return labels.filter((label) => label.toLowerCase().includes(q));
  }, [query]);

  function handleSliderChange(values: number[]) {
    const next = values[0];
    if (next !== undefined && isValidThreshold(next)) {
      const rounded = Math.round(next * 100) / 100;
      setThresholdInput(String(rounded));
      setThresholdError(null);
      onThresholdChange(rounded);
    }
  }

  function handleNumberInput(raw: string) {
    setThresholdInput(raw);
    const parsed = Number.parseFloat(raw);
    if (!isValidThreshold(parsed)) {
      setThresholdError("Threshold must be a number strictly between 0 and 1 (e.g. 0.35).");
      return;
    }
    setThresholdError(null);
    onThresholdChange(parsed);
  }

  function toggleClass(label: string) {
    if (selectedClasses.includes(label)) {
      onSelectedClassesChange(selectedClasses.filter((item) => item !== label));
      return;
    }
    if (selectedClasses.length >= MAX_CLASS_FILTERS) {
      return;
    }
    onSelectedClassesChange([...selectedClasses, label]);
  }

  return (
    <div className="flex flex-col gap-5 font-sans text-sm">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="yolo-threshold" className="text-heading font-semibold">
            Confidence Threshold
          </label>
          <input
            id="yolo-threshold"
            type="number"
            min={0.01}
            max={0.99}
            step={0.05}
            value={thresholdInput}
            onChange={(event) => handleNumberInput(event.target.value)}
            disabled={disabled}
            aria-invalid={thresholdError !== null}
            aria-describedby={thresholdError ? "yolo-threshold-error" : undefined}
            className="border-border bg-background text-foreground focus-visible:outline-ring min-h-11 w-24 rounded-md border px-2 py-1 text-right font-mono text-base focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 sm:text-sm"
          />
        </div>
        <Slider
          aria-label="Confidence threshold slider"
          min={0.05}
          max={0.95}
          step={0.05}
          value={[threshold]}
          onValueChange={handleSliderChange}
          disabled={disabled}
        />
        {thresholdError ? (
          <p id="yolo-threshold-error" role="alert" className="text-destructive text-xs">
            {thresholdError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="yolo-model-select" className="text-heading block font-semibold">
          Model
        </label>
        <select
          id="yolo-model-select"
          value={modelId}
          onChange={(event) => onModelChange(event.target.value as YoloModelId)}
          disabled={disabled}
          className="border-border bg-background text-foreground focus-visible:outline-ring min-h-11 w-full rounded-md border px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 sm:text-sm"
        >
          {YOLO_MODELS.map((model) => (
            <option key={model.id} value={model.id}>
              {model.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-heading font-semibold">
            Specific Detection ({selectedClasses.length}/{MAX_CLASS_FILTERS})
          </span>
          {selectedClasses.length > 0 ? (
            <button
              type="button"
              onClick={() => onSelectedClassesChange([])}
              className="tap-target text-primary cursor-pointer text-xs hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>

        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              aria-expanded={popoverOpen}
              className="w-full justify-between font-normal"
            >
              <span className="truncate">
                {selectedClasses.length > 0
                  ? `${selectedClasses.length} class${selectedClasses.length > 1 ? "es" : ""} selected`
                  : "All 80 COCO classes"}
              </span>
              <ChevronsUpDown className="text-muted-foreground size-4" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-2">
            <div className="border-border flex items-center gap-2 border-b px-2 pb-1">
              <Search className="text-muted-foreground size-4" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter classes..."
                aria-label="Filter COCO classes"
                className="text-foreground placeholder:text-muted-foreground min-h-11 w-full bg-transparent text-base outline-none sm:text-sm"
              />
            </div>
            <ul
              role="listbox"
              aria-multiselectable="true"
              aria-label="COCO object classes"
              className="-mx-1 mt-1 flex max-h-56 list-none flex-col gap-0.5 overflow-y-auto p-1"
            >
              {filteredLabels.length === 0 ? (
                <li className="text-muted-foreground px-2 py-3 text-center text-xs">
                  No classes match.
                </li>
              ) : (
                filteredLabels.map((label) => {
                  const isSelected = selectedClasses.includes(label);
                  const limitReached = !isSelected && selectedClasses.length >= MAX_CLASS_FILTERS;
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={limitReached}
                        onClick={() => toggleClass(label)}
                        className={cn(
                          "hover:bg-accent flex min-h-11 w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left text-sm capitalize transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                          isSelected && "bg-accent text-heading font-medium",
                        )}
                      >
                        <span>{label}</span>
                        {isSelected ? (
                          <Check className="text-primary size-4" aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </PopoverContent>
        </Popover>

        {selectedClasses.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {selectedClasses.map((label) => (
              <Badge
                key={label}
                variant="secondary"
                className="border-border gap-1 pr-1 capitalize"
              >
                <span>{label}</span>
                <button
                  type="button"
                  onClick={() => toggleClass(label)}
                  aria-label={`Remove ${label} filter`}
                  className="tap-target hover:bg-accent inline-flex size-5 cursor-pointer items-center justify-center rounded-xs"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
