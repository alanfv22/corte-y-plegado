import { cn } from "@/lib/utils";
import { LabelHTMLAttributes, forwardRef } from "react";

const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn("block text-sm font-medium text-gray-700 mb-1", className)}
        {...props}
      />
    );
  }
);
Label.displayName = "Label";

export { Label };
