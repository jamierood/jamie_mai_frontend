"use client";

import { forwardRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import type { VariantProps } from "class-variance-authority";

type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];

interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: LucideIcon;
  label: string;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  tooltipSide?: "top" | "bottom" | "left" | "right";
}

const iconSizeMap = {
  sm: "size-4",
  md: "size-5",
  lg: "size-5",
} as const;

const buttonSizeMap = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg",
} as const;

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon: Icon,
      label,
      variant = "ghost",
      size = "md",
      tooltipSide = "bottom",
      className,
      ...props
    },
    ref
  ) => {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              ref={ref}
              variant={variant}
              size={buttonSizeMap[size]}
              className={cn(className)}
              aria-label={label}
              {...props}
            />
          }
        >
          <Icon className={iconSizeMap[size]} />
        </TooltipTrigger>
        <TooltipContent side={tooltipSide}>
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton };
export type { IconButtonProps };
