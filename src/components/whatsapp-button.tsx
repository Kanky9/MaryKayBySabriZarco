import { Button } from "@/components/ui/button";
import { WhatsappIcon } from "@/components/icons/whatsapp-icon";

interface WhatsappButtonProps {
  productName: string;
  phoneNumber: string;
  className?: string;
}

export default function WhatsappButton({ productName, phoneNumber, className }: WhatsappButtonProps) {
  const message = encodeURIComponent(`Hola Sabri, me interesa el producto: ${productName}`);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <Button asChild className={`w-full ${className}`}>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        <WhatsappIcon className="mr-2 h-5 w-5" />
        Consultar por WhatsApp
      </a>
    </Button>
  );
}
