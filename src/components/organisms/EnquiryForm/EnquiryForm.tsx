"use client";

import { useActionState, useEffect } from "react";
import { ModalFooter, modalPrimaryButtonClass } from "@/components/molecules/ModalFooter";
import Link from "next/link";
import { FormSecurityFields } from "@/components/atoms/FormSecurityFields";
import { TimedFormMessage } from "@/components/atoms/TimedFormMessage";
import { FormSuccess } from "@/components/atoms/FormSuccess";
import { CountrySelect } from "@/components/molecules/CountrySelect";
import { useCountryDetection } from "@/components/molecules/CountrySelect/useCountryDetection";
import { idleForm } from "@/lib/forms";
import { submitEnquiry } from "@/lib/actions/enquiry";

const fieldClassName =
  "h-11 w-full rounded-control border border-light bg-white px-3.5 text-sm text-deep transition-all duration-200 hover:border-brand/50 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none sm:h-12";
const labelClassName = "mb-1.5 block text-xs font-medium uppercase tracking-caps text-steel";

export function EnquiryForm({ onSuccess, onClose }: { onSuccess?: () => void; onClose?: () => void }) {
  const [formState, formAction, isPending] = useActionState(submitEnquiry, idleForm);
  const { country, selectCountry } = useCountryDetection();

  useEffect(() => {
    if (formState.status === "success") onSuccess?.();
  }, [formState.status, onSuccess]);

  if (formState.status === "success") {
    return <FormSuccess message={formState.message} onClose={onClose ?? (() => undefined)} />;
  }

  return (
    <form action={formAction} className="relative flex min-h-0 flex-1 flex-col">
      <FormSecurityFields scope="enquiry" />
      <div data-lenis-prevent className="subtle-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
      <div className="space-y-4">
        <div>
          <label htmlFor="enquiry-name" className={labelClassName}>
            Name *
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={120}
            required
            className={fieldClassName}
          />
        </div>

        <div>
          <label htmlFor="enquiry-email" className={labelClassName}>
            Email *
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            className={fieldClassName}
          />
        </div>

        <div>
          <label htmlFor="enquiry-phone" className={labelClassName}>
            Mobile number *
          </label>
          <div className="flex gap-2">
            <div className="w-32 shrink-0">
              <CountrySelect
                value={country.code}
                onChange={selectCountry}
              />
            </div>
            <input type="hidden" name="countryCode" value={country.code} />
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              required
              placeholder={`e.g. ${country.code === "AE" ? "50 123 4567" : "Mobile number"}`}
              className={`${fieldClassName} min-w-0 flex-1`}
            />
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-steel">
        Your details are used to respond to your enquiry. Read our{" "}
        <Link href="/privacy" className="font-medium text-brand underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>

      {formState.message && (
        <p
          role={formState.status === "error" ? "alert" : "status"}
          className="text-sm leading-relaxed text-deep"
        >
          <TimedFormMessage key={formState.message} message={formState.message} />
        </p>
      )}

      </div>

      <ModalFooter>
        <button
          type="submit"
          disabled={isPending}
          className={modalPrimaryButtonClass}
        >
          {isPending ? "Sending..." : "Send enquiry"}
        </button>
      </ModalFooter>
    </form>
  );
}
