import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface TestimonialCardProps {
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar?: string;
  className?: string;
}

export function TestimonialCard({ name, role, content, rating, avatar, className }: TestimonialCardProps) {
  return (
    <div className={cn(
      "rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-lg",
      className
    )}>
      <div className="mb-4 flex items-center space-x-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              "h-4 w-4",
              i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            )}
          />
        ))}
      </div>
      
      <blockquote className="mb-6 text-sm leading-relaxed text-muted-foreground">
        "{content}"
      </blockquote>
      
      <div className="flex items-center space-x-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold text-sm">
          {avatar ? (
            <img src={avatar} alt={name} className="h-full w-full rounded-full object-cover" />
          ) : (
            name.split(' ').map(n => n[0]).join('').toUpperCase()
          )}
        </div>
        <div>
          <p className="font-medium text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{role}</p>
        </div>
      </div>
    </div>
  );
}
