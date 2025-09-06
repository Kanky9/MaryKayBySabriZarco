
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";

function getInitials(name: string | null | undefined) {
  if (!name) return "U";
  const names = name.split(' ');
  if (names.length > 1) {
    return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}


export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="container mx-auto py-12 px-4">
        <Card className="mx-auto max-w-lg">
          <CardHeader className="items-center text-center">
             <Skeleton className="h-24 w-24 rounded-full" />
             <div className="w-full space-y-2 pt-4">
                <Skeleton className="h-8 w-1/2 mx-auto" />
                <Skeleton className="h-4 w-3/4 mx-auto" />
             </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <Card className="mx-auto max-w-lg shadow-lg">
        <CardHeader className="items-center text-center space-y-4">
          <Avatar className="h-24 w-24 border-4 border-pink-200">
            <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
            <AvatarFallback className="text-3xl bg-pink-100 text-pink-600">
                {getInitials(user.displayName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-3xl font-bold">{user.displayName}</CardTitle>
            <CardDescription className="text-md">{user.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-8">
            <div className="grid gap-2">
                <Label htmlFor="displayName" className="text-pink-600">Nombre</Label>
                <div id="displayName" className="font-medium p-3 bg-pink-50 rounded-md border border-pink-100">
                    {user.displayName}
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="email" className="text-pink-600">Email</Label>
                <div id="email" className="font-medium p-3 bg-pink-50 rounded-md border border-pink-100">
                    {user.email}
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
