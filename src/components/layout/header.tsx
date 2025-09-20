
"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Instagram, Mail, LogOut, User, ShieldCheck } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/whatsapp-icon";
import * as React from "react";

const phoneNumber = "5491122334455"; // Use a real number here
const mailAddress = "sabri.zarco@example.com";
const instagramUrl = "https://instagram.com/sabri.zarco";
const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent("Hola Sabri, te contacto desde tu página web.")}`;

const NavLinks = ({ onLinkClick }: { onLinkClick?: () => void }) => {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    if(onLinkClick) onLinkClick();
    router.push('/login');
  };

  return (
    <>
      <Link href="/" className="text-muted-foreground transition-colors hover:text-foreground" onClick={onLinkClick}>
        Catálogo
      </Link>
      {user ? (
        <>
         {/* Show Admin link if user is logged in */}
         <Link href="/admin" className="text-muted-foreground transition-colors hover:text-foreground" onClick={onLinkClick}>
            Admin
          </Link>
          <button onClick={handleLogout} className="text-muted-foreground transition-colors hover:text-foreground flex items-center">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </button>
        </>
      ) : (
        <Link href="/login" className="text-muted-foreground transition-colors hover:text-foreground" onClick={onLinkClick}>
          Iniciar Sesión
        </Link>
      )}
    </>
  );
};


const SocialLinks = () => {
    const { user } = useAuth();
    return (
        <div className="flex items-center gap-4">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Contactar por WhatsApp" className="text-muted-foreground hover:text-green-500 transition-colors">
                <WhatsappIcon className="h-5 w-5" />
            </a>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Visitar Instagram" className="text-muted-foreground hover:text-foreground transition-colors">
                <Instagram className="h-5 w-5" />
            </a>
            <a href={`mailto:${mailAddress}`} aria-label="Enviar un correo" className="text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="h-5 w-5" />
            </a>
            {user && (
                <Link href="/profile" className="text-muted-foreground hover:text-foreground transition-colors">
                    <User className="h-5 w-5" />
                </Link>
            )}
        </div>
    )
}

export function Header() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  return (
    <header className="sticky top-0 flex h-20 items-center gap-4 border-b bg-background/95 backdrop-blur-sm px-4 md:px-6 z-50">
      <nav className="hidden w-full flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <div className="w-1/3">
           <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold md:text-base"
            >
              <span className="font-headline text-2xl text-gray-800 whitespace-nowrap">Mary Kay By Sabri Zarco</span>
            </Link>
        </div>
        <div className="flex flex-1 justify-center">
            <div className="flex items-center gap-6 font-body tracking-wider">
                <NavLinks />
            </div>
        </div>
        <div className="w-1/3 flex justify-end">
          <SocialLinks />
        </div>
      </nav>
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 md:hidden"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <span className="font-headline text-2xl text-gray-800">Mary Kay By Sabri Zarco</span>
              <span className="sr-only">Sabri Zarco</span>
            </Link>
            <NavLinks onLinkClick={() => setIsSheetOpen(false)} />
            <div className="pt-4 border-t">
                <SocialLinks />
            </div>
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4 justify-center md:hidden">
        <Link href="/" className="font-headline text-2xl text-gray-800 whitespace-nowrap">Mary Kay By Sabri Zarco</Link>
      </div>
    </header>
  );
}
