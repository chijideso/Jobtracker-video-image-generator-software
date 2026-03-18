// "use client";

// import React from "react";
// import { Button } from "@/components/ui/button";
// import { Cpu } from "lucide-react"; // Using Cpu as the 'AI' tech icon
// import Link from "next/link";

// export default function Header() {
//   return (
//     <header className="fixed top-0 w-full z-50 border-b bg-white/80 backdrop-blur-md ">
//       <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        
//         {/* Logo Section */}
//         <Link href="/" className="flex items-center gap-2 group">
//           <div className="bg-brand p-1.5 rounded-lg transition-transform group-hover:rotate-12">
//             <Cpu className="w-6 h-6 text-white" />
//           </div>
//           <span className="text-xl font-bold tracking-tight text-black">
//             Goprotech
//           </span>
//         </Link>

//         {/* Buttons Section */}
//         <div className="flex items-center gap-4">
//             <Link href="/sign-in">
//             <Button variant="ghost" className="text-zinc-600 font-medium hover:text-black">
//             Login
//           </Button>
//             </Link>
//                 <Link href="/sign-up">
//                 <Button className="bg-brand text-white hover:bg-zinc-800 rounded-full px-6 transition-all active:scale-95">
//             Sign up
//           </Button>
//                 </Link>
          
//         </div>
        
//       </div>
//     </header>
//   );
// }
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Cpu, LogOut, User } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client"; // Your auth client
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Header() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="fixed top-0 w-full z-50 border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-brand p-1.5 rounded-lg transition-transform group-hover:rotate-12">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-black">
            Goprotech
          </span>
        </Link>

        {/* Buttons Section */}
        <div className="flex items-center gap-4">
          {isPending ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-zinc-200" />
          ) : session ? (
            /* Logged In State */
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                  <Avatar className="h-10 w-10 border border-zinc-200">
                    <AvatarImage src={session.user.image || ""} alt={session.user.name} />
                    <AvatarFallback className="bg-brand text-white text-xs">
                      {session.user.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{session.user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {session.user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-red-600 cursor-pointer focus:text-red-600" 
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Logged Out State */
            <>
              <Link href="/sign-in">
                <Button variant="ghost" className="text-zinc-600 font-medium hover:text-black">
                  Login
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-brand text-white hover:bg-zinc-800 rounded-full px-6 transition-all active:scale-95">
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}