// Minimal stub: this template's chart wrapper is incompatible with recharts v3.
// Use recharts components directly in your pages instead.
import * as React from "react";
import * as RechartsPrimitive from "recharts";

export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & { config?: Record<string, unknown> }
>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={className} {...props}>
    {children}
  </div>
));
ChartContainer.displayName = "ChartContainer";

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;
export const ChartTooltipContent = () => null;
export const ChartLegendContent = () => null;
export const ChartStyle = () => null;
