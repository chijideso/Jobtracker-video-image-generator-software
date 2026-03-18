import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";

interface AppHeaderProps {
  displayName: string;
  avatarUrl: string;
}

export default function AppHeader({ displayName, avatarUrl }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b px-4 py-3 bg-background sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <div className="h-4 w-px bg-border" />
        <span className="text-sm text-muted-foreground">
          Welcome back, {displayName}
        </span>
      </div>

      <Link href="/settings" className="group">
        <Avatar className="h-8 w-8 border border-border transition-opacity group-hover:opacity-80">
          <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
          <AvatarFallback className="bg-brand text-white text-xs">
            {displayName?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      </Link>
    </header>
  );
}
