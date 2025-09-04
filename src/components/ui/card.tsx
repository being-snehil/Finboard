import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const cardVariants = cva(
  "relative bg-card text-card-foreground flex flex-col gap-6 rounded-2xl border transition-all duration-300",
  {
    variants: {
      variant: {
        default: "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg",
        elevated: "bg-white dark:bg-gray-900 border-0 shadow-lg hover:shadow-2xl",
        ghost: "bg-transparent border-gray-200 dark:border-gray-800 shadow-none hover:bg-gray-50 dark:hover:bg-gray-900/50",
        gradient: "bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-0 shadow-xl hover:shadow-2xl",
        glass: "bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-white/20 dark:border-gray-700/50 shadow-xl",
        neon: "bg-black dark:bg-white border-2 shadow-[0_0_30px_rgba(124,58,237,0.3)] hover:shadow-[0_0_40px_rgba(124,58,237,0.4)]",
      },
      size: {
        default: "p-6",
        sm: "p-4",
        lg: "p-8",
      },
      interactive: {
        true: "cursor-pointer hover:scale-[1.02] active:scale-[0.98]",
        false: "",
      },
      glow: {
        true: "",
        false: "",
      }
    },
    compoundVariants: [
      {
        variant: "default",
        glow: true,
        className: "hover:shadow-[0_20px_50px_rgba(8,_112,_184,_0.1)] dark:hover:shadow-[0_20px_50px_rgba(8,_112,_184,_0.2)]",
      },
      {
        variant: "gradient",
        glow: true,
        className: "hover:shadow-[0_20px_50px_rgba(168,_85,_247,_0.15)] dark:hover:shadow-[0_20px_50px_rgba(168,_85,_247,_0.25)]",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      interactive: false,
      glow: false,
    },
  }
)

interface CardProps extends React.ComponentProps<"div">, VariantProps<typeof cardVariants> {
  gradient?: boolean
  blur?: boolean
  neonColor?: string
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ 
  className, 
  variant,
  size,
  interactive,
  glow,
  gradient,
  blur,
  neonColor,
  children,
  ...props 
}, ref) => {
  return (
    <div
      ref={ref}
      data-slot="card"
      className={cn(cardVariants({ variant, size, interactive, glow }), className)}
      style={{
        ...(variant === 'neon' && neonColor && {
          borderColor: neonColor,
          boxShadow: `0 0 30px ${neonColor}40`,
        }),
      }}
      {...props}
    >
      {/* Gradient overlay */}
      {gradient && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10 pointer-events-none" />
      )}
      
      {/* Blur overlay */}
      {blur && (
        <div className="absolute inset-0 rounded-2xl backdrop-blur-3xl pointer-events-none" />
      )}
      
      {/* Animated border gradient */}
      {variant === 'gradient' && (
        <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 opacity-20 blur-sm group-hover:opacity-30 transition-opacity" />
      )}
      
      <div className="relative z-10 flex flex-col gap-6">
        {children}
      </div>
    </div>
  )
})

Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(({ 
  className, 
  ...props 
}, ref) => {
  return (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn(
        "relative @container/card-header grid auto-rows-min items-start gap-2 px-6 -m-6 mb-0 pb-6",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        "after:absolute after:bottom-0 after:left-6 after:right-6 after:h-px",
        "after:bg-gradient-to-r after:from-transparent after:via-gray-200 after:to-transparent",
        "dark:after:via-gray-800",
        className
      )}
      {...props}
    />
  )
})

CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLDivElement, React.ComponentProps<"h3">>(({ 
  className,
  children,
  ...props 
}, ref) => {
  return (
    <h3
      ref={ref}
      data-slot="card-title"
      className={cn(
        "text-xl font-semibold leading-none tracking-tight",
        "bg-gradient-to-br from-gray-900 to-gray-600 bg-clip-text text-transparent",
        "dark:from-white dark:to-gray-400",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
})

CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<HTMLDivElement, React.ComponentProps<"p">>(({ 
  className, 
  ...props 
}, ref) => {
  return (
    <p
      ref={ref}
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground leading-relaxed", className)}
      {...props}
    />
  )
})

CardDescription.displayName = "CardDescription"

const CardAction = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(({ 
  className, 
  ...props 
}, ref) => {
  return (
    <div
      ref={ref}
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
})

CardAction.displayName = "CardAction"

const CardContent = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(({ 
  className, 
  ...props 
}, ref) => {
  return (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn("px-6 py-2", className)}
      {...props}
    />
  )
})

CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(({ 
  className, 
  ...props 
}, ref) => {
  return (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn(
        "relative flex items-center px-6 -m-6 mt-0 pt-6",
        "before:absolute before:top-0 before:left-6 before:right-6 before:h-px",
        "before:bg-gradient-to-r before:from-transparent before:via-gray-200 before:to-transparent",
        "dark:before:via-gray-800",
        className
      )}
      {...props}
    />
  )
})

CardFooter.displayName = "CardFooter"

// Specialized Card Components

const StatCard = React.forwardRef<HTMLDivElement, {
  title: string
  value: string | number
  change?: number
  icon?: React.ReactNode
  trend?: 'up' | 'down'
} & CardProps>(({ title, value, change, icon, trend, ...props }, ref) => (
  <Card ref={ref} variant="elevated" glow {...props}>
    <CardHeader>
      <div className="flex items-center justify-between">
        <CardDescription>{title}</CardDescription>
        {icon && (
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            {icon}
          </div>
        )}
      </div>
    </CardHeader>
    <CardContent>
      <div className="space-y-2">
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        {change !== undefined && (
          <p className={cn(
            "text-sm font-medium",
            trend === 'up' ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
          )}>
            {trend === 'up' ? '↑' : '↓'} {Math.abs(change)}%
          </p>
        )}
      </div>
    </CardContent>
  </Card>
))

StatCard.displayName = "StatCard"

const FeatureCard = React.forwardRef<HTMLDivElement, {
  icon?: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
} & CardProps>(({ icon, title, description, action, ...props }, ref) => (
  <Card ref={ref} variant="gradient" interactive glow {...props}>
    {icon && (
      <div className="absolute -top-6 left-6">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg">
          {icon}
        </div>
      </div>
    )}
    <CardHeader className={icon ? "pt-8" : ""}>
      <CardTitle>{title}</CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    {action && (
      <CardFooter>
        {action}
      </CardFooter>
    )}
  </Card>
))

FeatureCard.displayName = "FeatureCard"

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  cardVariants,
  StatCard,
  FeatureCard,
}