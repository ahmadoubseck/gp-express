import { cn } from "@/lib/utils";

interface AnimatedGradientProps {
  children: React.ReactNode;
  className?: string;
  variant?: "hero" | "card" | "button";
}

export function AnimatedGradient({ children, className, variant = "hero" }: AnimatedGradientProps) {
  const gradientClasses = {
    hero: "bg-gradient-to-br from-primary via-primary/90 to-secondary from-0% via-50% to-100%",
    card: "bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5",
    button: "bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
  };

  return (
    <div className={cn(gradientClasses[variant], className)}>
      {children}
    </div>
  );
}
