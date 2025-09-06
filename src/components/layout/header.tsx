"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Package2, Instagram, Mail, LogOut } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/whatsapp-icon";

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
         <Link href="/admin" className="text-muted-foreground transition-colors hover:text-foreground" onClick={onLinkClick}>
            Admin
          </Link>
          <button onClick={handleLogout} className="text-muted-foreground transition-colors hover:text-foreground flex items-center">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </button>
        </>
      ) : (
        <Link href="/login" className="text-muted-foreground transition-colors hover:text-foreground" onClick={onLinkClick}>
          Login
        </Link>
      )}
    </>
  );
};


const SocialLinks = () => (
    <div className="flex items-center gap-4">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Contactar por WhatsApp" className="text-muted-foreground hover:text-foreground transition-colors">
            <WhatsappIcon className="h-5 w-5" />
        </a>
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Visitar Instagram" className="text-muted-foreground hover:text-foreground transition-colors">
            <Instagram className="h-5 w-5" />
        </a>
        <a href={`mailto:${mailAddress}`} aria-label="Enviar un correo" className="text-muted-foreground hover:text-foreground transition-colors">
            <Mail className="h-5 w-5" />
        </a>
    </div>
)

export function Header() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  return (
    <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-50">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6 w-full">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold md:text-base"
        >
          <Package2 className="h-6 w-6 text-primary" />
          <span className="sr-only">Mary Kay</span>
        </Link>
        <div className="flex-1">
            <div className="flex items-center gap-5">
                <Link href="/" className="font-bold text-foreground transition-colors hover:text-foreground">
                    Mary Kay By Sabri Zarco
                </Link>
                <NavLinks />
            </div>
        </div>
        <SocialLinks />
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
              <Package2 className="h-6 w-6 text-primary" />
              <span className="sr-only">Mary Kay</span>
            </Link>
            <NavLinks onLinkClick={() => setIsSheetOpen(false)} />
            <div className="pt-4 border-t">
                <SocialLinks />
            </div>
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4 justify-end md:hidden">
        <Link href="/" className="font-bold text-foreground">Mary Kay</Link>
      </div>
    </header>
  );
}
import * as React from "react";