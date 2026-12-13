"use client";

import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { FormDrawer } from "@/components/molecules/FormDrawer";
import { EnquiryForm } from "@/components/organisms/EnquiryForm";

export function ContactDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const handleContactClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;

      const url = new URL(link.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.hash !== "#contact" ||
        (url.pathname !== "/" && url.pathname !== window.location.pathname)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setIsOpen(true);
    };

    document.addEventListener("click", handleContactClick, true);
    return () => document.removeEventListener("click", handleContactClick, true);
  }, []);

  return (
    <FormDrawer
      isOpen={isOpen}
      onClose={() => { setIsOpen(false); setIsSubmitted(false); }}
      success={isSubmitted}
      title="Contact the Studio"
      subtitle="Share your contact details and the studio will be in touch"
      icon={<MessageSquare className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />}
    >
      {isOpen && <EnquiryForm onSuccess={() => setIsSubmitted(true)} onClose={() => { setIsOpen(false); setIsSubmitted(false); }} />}
    </FormDrawer>
  );
}
