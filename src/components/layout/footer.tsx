import Link from "next/link";
import { Instagram, Mail } from "lucide-react";
import { WhatsappIcon } from "@/components/icons/whatsapp-icon";

const phoneNumber = "5491122334455"; // Use a real number here
const mailAddress = "sabri.zarco@example.com";
const instagramUrl = "https://instagram.com/sabri.zarco";

export function Footer() {
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent("Hola Sabri, te contacto desde tu página web.")}`;

  return (
    <footer className="bg-muted/50 border-t">
      <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center">
        <p className="text-sm text-muted-foreground mb-4 sm:mb-0">
          &copy; {new Date().getFullYear()} Mary Kay By Sabri Zarco. Todos los derechos reservados.
        </p>
        <div className="flex items-center space-x-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar por WhatsApp"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <WhatsappIcon className="h-6 w-6" />
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visitar Instagram"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Instagram className="h-6 w-6" />
          </a>
          <a
            href={`mailto:${mailAddress}`}
            aria-label="Enviar un correo"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Mail className="h-6 w-6" />
          </a>
        </div>
      </div>
    </footer>
  );
}
