
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, UserCredential } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc, getDoc, collection, getDocs, query, limit } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/components/auth/google-icon";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { toast } = useToast();
  
  const isFirstUser = async () => {
    const usersRef = collection(db, "users");
    // This is a simple check. In a real app, you might want a more robust way to determine the first user.
    const q = query(usersRef, limit(1));
    const snapshot = await getDocs(q);
    return snapshot.empty;
  };

  const createUserProfile = async (userCred: UserCredential, isGoogleSignIn = false) => {
    const user = userCred.user;
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      const shouldBeAdmin = await isFirstUser();
      
      // We only set user data in Firestore. The admin claim must be set via a backend process (e.g., Cloud Function).
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: isGoogleSignIn ? user.displayName : `${firstName} ${lastName}`,
        photoURL: user.photoURL,
        // The 'is_admin' field in Firestore is now just for reference. The real check is via token claims.
        is_admin: shouldBeAdmin, 
      });

      if (shouldBeAdmin) {
         toast({
            title: "¡Bienvenida, administradora!",
            description: "Tu cuenta se creó como administradora. El rol se activará en tu próximo inicio de sesión.",
        });
         // In a real application, here you would trigger a Cloud Function
         // to set the custom claim for this user.
         // e.g., by writing to a specific Firestore document that the function listens to.
      }
    }
    // Force token refresh on next login/reload to get the claim.
    router.push('/');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await createUserProfile(userCredential);
    } catch (error) {
      console.error("Error signing up: ", error);
      toast({
        title: "Error al registrarse",
        description: "Hubo un problema al crear tu cuenta. Inténtalo de nuevo.",
        variant: "destructive",
      });
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await createUserProfile(userCredential, true);
    } catch (error) {
      console.error("Error with Google sign in: ", error);
       toast({
        title: "Error de autenticación",
        description: "Hubo un problema al iniciar sesión con Google.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Crear Cuenta</CardTitle>
          <CardDescription>
            Ingresa tu información para crear una cuenta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name">Nombre</Label>
                <Input 
                  id="first-name" 
                  placeholder="Nombre" 
                  required 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name">Apellido</Label>
                <Input 
                  id="last-name" 
                  placeholder="Apellido" 
                  required 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@ejemplo.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input 
                id="password" 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Crear Cuenta
            </Button>
          </form>
          <Separator className="my-4" />
          <Button variant="outline" className="w-full" onClick={handleGoogleLogin}>
            <GoogleIcon className="mr-2 h-4 w-4" />
            Registrarse con Google
          </Button>
          <div className="mt-4 text-center text-sm">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="underline">
              Inicia sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
