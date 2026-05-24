import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none",
          variant === "default"     && "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800",
          variant === "outline"     && "border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 active:bg-gray-100",
          variant === "ghost"       && "text-gray-700 hover:bg-gray-100 active:bg-gray-200",
          variant === "destructive" && "bg-red-500 text-white hover:bg-red-600 active:bg-red-700",
          variant === "secondary"   && "bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-300",
          size === "default" && "h-10 px-4 text-sm",
          size === "sm"      && "h-8 px-3 text-xs",
          size === "lg"      && "h-11 px-6 text-base",
          size === "icon"    && "h-9 w-9 p-0",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
