import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e] dark:focus-visible:ring-[#2dd4bf] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-teal-700 text-white hover:bg-teal-800 dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white",
        destructive:
          "bg-red-700 text-white hover:bg-red-800 dark:bg-red-800 dark:text-white dark:hover:bg-red-700",
        outline:
          "border border-black/10 bg-transparent text-[#1f1b16] hover:bg-black/[0.04] dark:border-white/15 dark:text-[#efe9de] dark:hover:bg-white/[0.06]",
        secondary:
          "bg-[#efe9df] text-[#1f1b16] hover:bg-[#e7e1d5] dark:bg-[#262421] dark:text-[#efe9de] dark:hover:bg-[#2e2b28]",
        ghost: "text-[#5e554a] hover:bg-black/[0.04] hover:text-[#1f1b16] dark:text-[#aaa398] dark:hover:bg-white/[0.06] dark:hover:text-[#efe9de]",
        link: "text-teal-700 underline-offset-4 hover:underline dark:text-teal-400",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-11 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
