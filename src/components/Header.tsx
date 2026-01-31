import { Flame } from "lucide-react";

export function Header() {
  return (
    <header className="text-center space-y-4 py-8 md:py-12">
      {/* Logo/Icon */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-fire flex items-center justify-center shadow-glow-orange animate-float">
            <Flame className="w-10 h-10 md:w-12 md:h-12 text-primary-foreground" />
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight">
          <span className="text-gradient">Free Fire</span>
          <br />
          <span className="text-foreground">Bio Generator</span>
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl max-w-md mx-auto">
          Create stylish Unicode bios that work perfectly in Free Fire!
        </p>
      </div>
    </header>
  );
}
