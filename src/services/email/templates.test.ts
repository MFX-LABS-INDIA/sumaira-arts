import { describe, expect, it } from "vitest";
import {
  getEnquiryEmailTemplate,
  getEnquiryPlainText,
  getEventBookingEmailTemplate,
  getEventBookingPlainText,
  getOrderEmailTemplate,
  getOrderPlainText,
  getWorkshopBookingEmailTemplate,
  getWorkshopBookingPlainText,
} from "./templates";
import type { Order } from "@/types/store";
import type { EventBooking } from "@/types/event-booking";
import type { WorkshopBooking } from "@/types/workshop-booking";
import type { Enquiry } from "@/types/enquiry";

const sampleOrder: Order = {
  id: "MOID-5664-SA-ORD-001",
  customerName: "Moideen Mashad",
  email: "moideen@example.com",
  phoneNumber: "+91 9544345664",
  orderDate: "2026-12-13T04:39:00.000Z",
  status: "pending",
  subtotal: 640,
  total: 640,
  currency: "USD",
  items: [
    {
      id: "prod-1",
      productId: "prod-1",
      slug: "adaptable",
      title: "Adaptable",
      category: "Mixed_Media_Canvas",
      priceUSD: 160,
      image: "/assets/images/mixed-media-samples/adaptable/1.webp",
      quantity: 4,
    },
  ],
};

const sampleEvent: EventBooking = {
  bookingId: "MOID-5664-SA-LVE-001",
  submittedAt: "2026-12-13T04:39:00.000Z",
  categoryId: "live-calligraphy-station",
  categoryTitle: "Live Calligraphy Station",
  name: "Moideen Mashad",
  email: "moideen@example.com",
  phoneNumber: "+91 9544345664",
};

const sampleWorkshop: WorkshopBooking = {
  bookingId: "MOID-5664-SA-WRK-001",
  submittedAt: "2026-12-13T04:39:00.000Z",
  name: "Moideen Mashad",
  email: "moideen@example.com",
  phoneNumber: "+91 9544345664",
  workshopFormat: "Private Group Session",
};

const sampleEnquiry: Enquiry = {
  name: "Moideen Mashad",
  email: "moideen@example.com",
  phoneNumber: "+91 9544345664",
};

describe("Email templates content hygiene", () => {
  it("omits Submitted At, Received At, timestamps, Dubai location, and Studio wording across all email outputs", () => {
    const outputs = [
      getOrderEmailTemplate(sampleOrder, "client"),
      getOrderEmailTemplate(sampleOrder, "admin"),
      getOrderPlainText(sampleOrder),
      getEventBookingEmailTemplate(sampleEvent, "client"),
      getEventBookingEmailTemplate(sampleEvent, "admin"),
      getEventBookingPlainText(sampleEvent),
      getWorkshopBookingEmailTemplate(sampleWorkshop, "client"),
      getWorkshopBookingEmailTemplate(sampleWorkshop, "admin"),
      getWorkshopBookingPlainText(sampleWorkshop),
      getEnquiryEmailTemplate(sampleEnquiry, "client"),
      getEnquiryEmailTemplate(sampleEnquiry, "admin"),
      getEnquiryPlainText(sampleEnquiry),
    ];

    for (const content of outputs) {
      expect(content).not.toMatch(/Submitted At/i);
      expect(content).not.toMatch(/Received At/i);
      expect(content).not.toMatch(/Submitted\s+\d/i);
      expect(content).not.toMatch(/\(Dubai\)/i);
      expect(content).not.toMatch(/Dubai/i);
      expect(content).not.toMatch(/Studio/i);
      expect(content).not.toMatch(/Reply to client/i);
    }
  });
});
