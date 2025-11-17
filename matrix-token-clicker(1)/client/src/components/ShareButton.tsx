import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { shareOnTwitter, shareOnFacebook, shareNative, copyShareText, type ShareData } from "@/lib/social";
import { Share2, Twitter, Facebook, Copy, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface ShareButtonProps {
  data: ShareData;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}

export function ShareButton({ data, variant = "default", size = "default" }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const supportsNativeShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const handleTwitterShare = () => {
    shareOnTwitter(data);
    setIsOpen(false);
    toast.success("Opening Twitter...");
  };

  const handleFacebookShare = () => {
    shareOnFacebook();
    setIsOpen(false);
    toast.success("Opening Facebook...");
  };

  const handleNativeShare = async () => {
    const success = await shareNative(data);
    if (success) {
      toast.success("Shared successfully!");
    }
    setIsOpen(false);
  };

  const handleCopyText = async () => {
    const success = await copyShareText(data);
    if (success) {
      toast.success("Copied to clipboard!");
    } else {
      toast.error("Failed to copy");
    }
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className="gap-2">
          <Share2 className="w-4 h-4" />
          Share Score
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Share your progress</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {supportsNativeShare && (
          <>
            <DropdownMenuItem onClick={handleNativeShare} className="cursor-pointer">
              <Smartphone className="w-4 h-4 mr-2" />
              Share via...
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        
        <DropdownMenuItem onClick={handleTwitterShare} className="cursor-pointer">
          <Twitter className="w-4 h-4 mr-2" />
          Share on Twitter/X
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleFacebookShare} className="cursor-pointer">
          <Facebook className="w-4 h-4 mr-2" />
          Share on Facebook
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleCopyText} className="cursor-pointer">
          <Copy className="w-4 h-4 mr-2" />
          Copy to Clipboard
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
