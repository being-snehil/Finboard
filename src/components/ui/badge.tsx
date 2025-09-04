import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none transition-all duration-200 relative overflow-hidden group",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        destructive:
          "border-transparent bg-gradient-to-r from-red-500 to-red-600 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        outline:
          "text-foreground border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 hover:scale-105 active:scale-95",
        success:
          "border-transparent bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        warning:
          "border-transparent bg-gradient-to-r from-amber-400 to-amber-500 text-amber-900 shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        info:
          "border-transparent bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        purple:
          "border-transparent bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95",
        ghost:
          "border-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100",
      },
      size: {
        default: "h-6 px-2.5 py-0.5 text-xs gap-1.5",
        sm: "h-5 px-2 text-[10px] gap-1",
        lg: "h-8 px-3.5 py-1 text-sm gap-2",
      },
      glow: {
        true: "",
        false: "",
      },
      pulse: {
        true: "",
        false: "",
      },
      gradient: {
        true: "",
        false: "",
      }
    },
    compoundVariants: [
      {
        variant: "default",
        glow: true,
        className: "shadow-[0_0_20px_rgba(var(--primary),0.4)] hover:shadow-[0_0_30px_rgba(var(--primary),0.6)]",
      },
      {
        variant: "destructive",
        glow: true,
        className: "shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)]",
      },
      {
        variant: "success",
        glow: true,
        className: "shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)]",
      },
      {
        variant: "info",
        glow: true,
        className: "shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)]",
      },
      {
        variant: "warning",
        glow: true,
        className: "shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:shadow-[0_0_30px_rgba(251,191,36,0.6)]",
      },
      {
        variant: "purple",
        glow: true,
        className: "shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)]",
      },
      {
        pulse: true,
        className: "animate-pulse",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      glow: false,
      pulse: false,
      gradient: false,
    },
  }
)

interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean
  shimmer?: boolean
  dot?: boolean
  dotColor?: string
}

function Badge({
  className,
  variant,
  size,
  glow,
  pulse,
  gradient,
  asChild = false,
  shimmer = false,
  dot = false,
  dotColor,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(
        badgeVariants({ variant, size, glow, pulse, gradient }),
        className
      )}
      {...props}
    >
      {/* Shimmer effect overlay */}
      {shimmer && (
        <div className="absolute inset-0 -top-[2px] -bottom-[2px] rounded-full overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>
      )}
      
      {/* Animated dot indicator */}
      {dot && (
        <span className="relative flex h-2 w-2">
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
              dotColor || "bg-current"
            )}
          />
          <span
            className={cn(
              "relative inline-flex rounded-full h-2 w-2",
              dotColor || "bg-current"
            )}
          />
        </span>
      )}
      
      {/* Gradient overlay for extra depth */}
      {gradient && variant !== "ghost" && variant !== "outline" && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
      
      {children}
    </Comp>
  )
}

// Additional styled badge components for common use cases
const StatusBadge = ({ status, ...props }: { status: 'online' | 'offline' | 'busy' | 'away' } & Omit<BadgeProps, 'variant' | 'dot' | 'dotColor'>) => {
  const statusConfig = {
    online: { variant: 'success' as const, dotColor: 'bg-green-500', children: 'Online' },
    offline: { variant: 'outline' as const, dotColor: 'bg-gray-400', children: 'Offline' },
    busy: { variant: 'destructive' as const, dotColor: 'bg-red-500', children: 'Busy' },
    away: { variant: 'warning' as const, dotColor: 'bg-amber-500', children: 'Away' },
  }

  const config = statusConfig[status]

  return (
    <Badge
      variant={config.variant}
      dot
      dotColor={config.dotColor}
      {...props}
    >
      {props.children || config.children}
    </Badge>
  )
}

const CountBadge = ({ count, max = 99, ...props }: { count: number; max?: number } & Omit<BadgeProps, 'children'>) => {
  const displayCount = count > max ? `${max}+` : count

  return (
    <Badge
      variant="destructive"
      size="sm"
      className="min-w-[1.25rem] h-5 px-1.5 font-bold"
      glow
      {...props}
    >
      {displayCount}
    </Badge>
  )
}

export { Badge, badgeVariants, StatusBadge, CountBadge }