"use client";

import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { FormDrawer } from "@/components/molecules/FormDrawer";
import { StickyBookingBar } from "@/components/molecules/StickyBookingBar";
import { site } from "@/constants/site";
import { WorkshopBookingForm } from "@/components/organisms/WorkshopBookingForm";
import { WORKSHOP_FORMATS } from "@/types/workshop-booking";

export function WorkshopBookingSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalFormat, setModalFormat] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#book-workshop") {
        setIsModalOpen(true);
      }
    };
    syncFromHash();

    const handleWorkshopTrigger = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;

      const trigger = event.target.closest("[data-workshop-format], a[href]");
      if (!trigger) return;

      const pickedFormat = trigger.getAttribute("data-workshop-format");
      let isWorkshopAnchor = false;
      if (trigger instanceof HTMLAnchorElement) {
        const url = new URL(trigger.href, window.location.href);
        isWorkshopAnchor =
          url.origin === window.location.origin &&
          url.pathname === window.location.pathname &&
          url.hash === "#book-workshop";
      }

      if (!pickedFormat && !isWorkshopAnchor) return;

      event.preventDefault();
      if (
        pickedFormat &&
        (WORKSHOP_FORMATS as readonly string[]).includes(pickedFormat)
      ) {
        setModalFormat(pickedFormat);
      }
      setIsModalOpen(true);
    };

    document.addEventListener("click", handleWorkshopTrigger, true);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      document.removeEventListener("click", handleWorkshopTrigger, true);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  return (
    <>
      <StickyBookingBar
        buttonLabel="Book a Workshop"
        icon={<Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
        hidden={isModalOpen}
        onAction={() => setIsModalOpen(true)}
        instagramUrl={site.instagram.workshops}
        instagramHandle="@sumaira_workshops"
      />

      <FormDrawer
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setIsSubmitted(false); }}
        success={isSubmitted}
        title="Book a Workshop"
        subtitle="Dubai studio, onsite UAE, or online live sessions"
        icon={<Calendar className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />}
      >
        {isModalOpen && (
          <WorkshopBookingForm
            initialFormat={modalFormat || undefined}
            idPrefix="ws-modal"
            onSuccess={() => setIsSubmitted(true)}
            onClose={() => { setIsModalOpen(false); setIsSubmitted(false); }}
          />
        )}
      </FormDrawer>
    </>
  );
}
