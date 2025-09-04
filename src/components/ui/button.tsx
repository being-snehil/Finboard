import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none relative overflow-hidden isolate",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 before:absolute before:inset-0 before:bg-white/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        destructive:
          "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 before:absolute before:inset-0 before:bg-white/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
        outline:
          "border-2 bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground hover:border-accent-foreground/20 hover:shadow-md hover:scale-105 active:scale-95 dark:border-gray-700 dark:hover:bg-gray-800",
        secondary:
          "bg-secondary text-secondary-foreground shadow-md hover:shadow-lg hover:scale-105 active:scale-95 dark:bg-gray-800 dark:hover:bg-gray-700",
        ghost:
          "hover:bg-accent hover:text-accent-foreground hover:scale-105 active:scale-95 dark:hover:bg-gray-800",
        link: "text-primary underline-offset-4 hover:underline hover:scale-105 active:scale-95",
        gradient:
          "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 hover:from-purple-600 hover:to-pink-600",
        glow:
          "bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 shadow-primary/25 hover:shadow-primary/40",
        shimmer:
          "bg-gradient-to-r from-gray-900 to-gray-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 dark:from-gray-100 dark:to-gray-300 dark:text-gray-900",
      },
      size: {
        default: "h-10 px-5 py-2.5 text-sm has-[>svg]:px-4",
        sm: "h-8 rounded-lg gap-1.5 px-3.5 text-xs has-[>svg]:px-2.5",
        lg: "h-12 rounded-lg px-8 text-base has-[>svg]:px-6",
        xl: "h-14 rounded-xl px-10 text-lg has-[>svg]:px-8",
        icon: "size-10 rounded-lg",
        "icon-sm": "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12 rounded-lg [&_svg:not([class*='size-'])]:size-5",
      },
      shine: {
        true: "after:absolute after:inset-0 after:-z-10 after:bg-gradient-to-r after:from-transparent after:via-white/25 after:to-transparent after:translate-x-[-200%] hover:after:translate-x-[200%] after:transition-transform after:duration-1000",
        false: "",
      },
      pulse: {
        true: "animate-pulse",
        false: "",
      },
      loading: {
        true: "text-transparent pointer-events-none",
        false: "",
      }
    },
    compoundVariants: [
      // Glow effect for specific variants
      {
        variant: ["default", "destructive", "gradient", "glow"],
        className: "shadow-lg",
      },
      // Special hover state for shimmer variant
      {
        variant: "shimmer",
        className: "before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent hover:before:animate-[shimmer_1s_ease-in-out]",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shine: false,
      pulse: false,
      loading: false,
    },
  }
)

interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  loadingText?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    shine, 
    pulse, 
    loading,
    asChild = false,
    leftIcon,
    rightIcon,
    loadingText = "Loading...",
    children,
    disabled,
    ...props 
  }, ref) => {
    const Comp = asChild ? Slot : "button"

    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(buttonVariants({ variant, size, shine, pulse, loading, className }))}
  disabled={!!disabled || !!loading}
        {...props}
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {loadingText && <span className="text-xs">{loadingText}</span>}
            </div>
          </div>
        )}
        {leftIcon && !loading && <span className="inline-flex shrink-0">{leftIcon}</span>}
        {children}
        {rightIcon && !loading && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </Comp>
    )
  }
)

Button.displayName = "Button"

// Icon Button wrapper for better icon-only buttons
const IconButton = React.forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'leftIcon' | 'rightIcon'> & {
    icon: React.ReactNode
    label: string
  }
>(({ icon, label, size = "icon", ...props }, ref) => (
  <Button
    ref={ref}
    size={size}
    aria-label={label}
    title={label}
    {...props}
  >
    {icon}
  </Button>
))

IconButton.displayName = "IconButton"

// Button Group component
const ButtonGroup = ({ 
  children, 
  className 
}: { 
  children: React.ReactNode
  className?: string 
}) => (
  <div 
    className={cn(
      "inline-flex -space-x-px divide-x divide-gray-200 dark:divide-gray-700 rounded-lg shadow-sm isolate",
      "[&>*:first-child]:rounded-r-none [&>*:last-child]:rounded-l-none [&>*:not(:first-child):not(:last-child)]:rounded-none",
      "[&>*]:shadow-none [&>*:hover]:z-10 [&>*:focus]:z-20",
      className
    )}
  >
    {children}
  </div>
)

export { Button, buttonVariants, IconButton, ButtonGroup }