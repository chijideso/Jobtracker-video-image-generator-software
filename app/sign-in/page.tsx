// "use client";

// import React, { useState } from "react";
// import { cn } from "@/lib/utils"; // Uses the file you just showed me!
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import Link from "next/link";
// import { authClient } from "@/lib/auth-client";
// import { useRouter } from "next/navigation";
// import {toastSuccess, toastError} from "@/app/helpers/toastHelper";


// export default function Home() {
//   const [email, setEmail] = useState("");
// const [password, setPassword] = useState("");
// const [error, setError] = useState("");
// const [isLoading, setIsLoading] = useState(false);
// const router = useRouter();

// // 2. Add the handler
// const handleSignIn = async (e: React.FormEvent) => {
//   e.preventDefault();
//   setIsLoading(true);
//   setError("");

//   const { data, error } = await authClient.signIn.email({
//     email,
//     password,
//     callbackURL: "/dashboard",
//   });


//   if (error) {
//     // Better Auth error messages are descriptive
//     toastError(error.message || "Invalid email or password");
//     setIsLoading(false);
//   } else {
//     // Success! Redirect to dashboard
//     toastSuccess("Signed in successfully!");
//     router.push("/dashboard");
//     router.refresh(); // Forces Next.js to re-check the server session
//   }
// };
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4">
   
//       <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-xl">
//         <div className="mb-8 space-y-2 text-center">
//           <h1 className="text-3xl font-bold text-brand tracking-tight">Sign In</h1>
//           <p className="text-muted-foreground">Enter your Email and password to gain access</p>
//         </div>

//         <form className="space-y-6">
          
//           <div className="space-y-2">
//             <Label htmlFor="email">Email</Label>
//             <Input id="email" type="email"  placeholder="sarah@sky.net" value={email} onChange={(e) => setEmail(e.target.value)} />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="role">Password</Label>
//             <div className="relative">
//               <span className="absolute left-3 top-2.5 text-zinc-500"></span>
//               <Input id="role" type="password" className="pl-7" placeholder="******" value={password} onChange={(e) => setPassword(e.target.value)} />
//             </div>
//           </div>
        
//           <Button className={cn(
//             "w-full transition-all duration-200",
//             "bg-brand hover:brand text-white"
//           )} onClick={handleSignIn}
//             disabled={isLoading}
          
//           >
//             Submit 
//           </Button>
          
//         <Link href={"/sign-up"}>
//            <p className="text-muted-foreground">or sign Up</p>
//           </Link>
//         </form>
//       </div>
//     </div>
//   );
// }
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toastSuccess, toastError } from "@/app/helpers/toastHelper";
// 1. Import Redux hooks and action
import { useAppDispatch } from "@/hook/hook"; // Ensure this path is correct
import { setUser } from "@/Redux/userSlice"; // Ensure this path is correct for your user slice
// Ensure this path is correct for your project structure

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  
  // 2. Initialize Dispatch
  const dispatch = useAppDispatch();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      toastError(error.message || "Invalid email or password");
      setIsLoading(false);
    } else {
      // 3. Dispatch user data to Redux
      // 'data.user' comes directly from your MongoDB via Better Auth
      if (data?.user) {
        dispatch(setUser({
          name: data.user.name,
          email: data.user.email,
          image: data.user.image || null,
          id: data.user.id,
        }));
      }

      toastSuccess("Signed in successfully!");
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    // ... your existing JSX ...
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4">
       <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-xl">
        <div className="mb-8 space-y-2 text-center">
          <h1 className="text-3xl font-bold text-brand tracking-tight">Sign In</h1>
           <p className="text-muted-foreground">Enter your Email and password to gain access</p>        </div>

        <form className="space-y-6">
          
         <div className="space-y-2">
           <Label htmlFor="email">Email</Label>
             <Input id="email" type="email"  placeholder="sarah@sky.net" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

        <div className="space-y-2">
         <Label htmlFor="role">Password</Label>
          <div className="relative">
              <Input id="role" type="password" className="pl-7" placeholder="******" value={password} onChange={(e) => setPassword(e.target.value)} />
           </div>
          </div>
       <Button 
          className={cn("w-full transition-all duration-200", "bg-brand hover:opacity-90 text-white")} 
          onClick={handleSignIn}
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Submit"}
        </Button>
        <Link href={"/sign-up"}>
           <p className="text-muted-foreground">or sign Up</p>
           </Link>
        </form>
       </div>
    </div>
  );
}