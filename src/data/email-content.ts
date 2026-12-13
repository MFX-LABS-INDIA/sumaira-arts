/**
 * EMAIL CONTENT — edit the wording of every email here.
 *
 * How to edit:
 *  - Change only the text between the quotes. Keep the quotes and trailing commas.
 *  - {placeholders} are filled in automatically (for example {name} or {bookingId}).
 *    Keep them exactly as written, you can move them around inside the sentence.
 *  - {*placeholders} (with a star) are filled in and shown in bold.
 *  - Do not add HTML tags. Layout, colours and links are handled by the system.
 *  - Customers can use their mail app's built-in Reply button, so no reply wording is needed.
 *
 * Available placeholders are listed above each section.
 */

/* -------------------------------------------------------------------------- */
/* SHARED (appears in every email)                                            */
/* Placeholders: {name} in clientGreeting                                     */
/* -------------------------------------------------------------------------- */
export const emailBrand = {
  name: "Sumaira Arts",
  headerTagline: "Art with meaning",
  headerLocation: "Dubai, UAE",
  adminGreeting: "Hello Sumaira Arts team,",
  clientGreeting: "Dear {name},",
  guestName: "Guest",
  nextStepsHeading: "What happens next",
  defaultNextSteps:
    "Sumaira Arts will review your request and contact you using the details you shared.",
  signOffLine: "With appreciation,",
  signOffName: "Sumaira Arts",
  adminFooterNote: "Admin notification · Sumaira Arts Website",
  footerName: "SUMAIRA ARTS",
  footerTagline: "Calligraphy, art & meaningful experiences.",
  footerClientNote: "Sent in response to your request at Sumaira Arts.",
  footerAdminNote: "A website request for the Sumaira Arts team.",
  footerLinkArtworks: "Artworks",
  footerLinkLiveEvents: "Live events",
  footerLinkWorkshops: "Workshops",
};

/* -------------------------------------------------------------------------- */
/* LABELS used in detail tables (same in every email)                         */
/* -------------------------------------------------------------------------- */
export const emailLabels = {
  customerName: "Customer Name",
  contactName: "Contact Name",
  fullName: "Full Name",
  email: "Email",
  mobileNumber: "Mobile Number",
};

/* -------------------------------------------------------------------------- */
/* 1. ARTWORK ORDERS                                                          */
/* Placeholders: {id} {customerName} {total}                       */
/*   {artworkItems} (e.g. "2 artwork items")  {items} (e.g. "2 items")        */
/* -------------------------------------------------------------------------- */
export const orderEmail = {
  clientSubject: "Order ID {id} - Artwork Request Received | Sumaira Arts",
  adminSubject: "New Artwork Order ({id}) — {customerName} | Sumaira Arts",
  preheader: "Order {id} — {artworkItems} ({total})",
  eyebrowClient: "Order Request Received",
  eyebrowAdmin: "New Order Request",
  headingClient: "Your artwork request is with us",
  headingAdmin: "New artwork request",
  subheading: "{items}",
  introClient:
    "Thank you for selecting pieces from Sumaira Arts. We are verifying artwork availability and bespoke framing/shipping options before confirming your order.",
  introAdmin: "A new artwork request ({*id}) was placed by {*customerName}.",
  metricReference: "Order Reference",
  metricTotalItems: "Total Items",
  metricPieceSingular: "Piece",
  metricPiecePlural: "Pieces",
  metricTotal: "Request Total",
  sectionTitle: "Client & Delivery Details",
  itemsTitle: "Selected artworks",
  itemsColumnArtwork: "Artwork",
  itemsColumnAmount: "Amount",
  itemQuantity: "Quantity:",
  totalLabel: "Request Total",
  nextSteps:
    "Your submission is a reservation enquiry — no payment has been charged yet. We will reach out shortly to confirm artwork availability, shipping timeline, and payment details.",
  buttonLabel: "Browse Gallery",
  plainTextTitle: "Sumaira Arts — Artwork Order Request ({id})",
  plainTextSelected: "Selected Artworks:",
};

/* -------------------------------------------------------------------------- */
/* 2. LIVE EVENTS                                                             */
/* Placeholders: {category} {bookingId} {name}                                */
/* -------------------------------------------------------------------------- */
export const eventEmail = {
  clientSubject: "{category} Request Received ({bookingId}) | Sumaira Arts",
  adminSubject: "New {category} Request ({bookingId}) | Sumaira Arts",
  preheader: "{category} ({bookingId}) · {name}",
  eyebrow: "Live Event Activation",
  headingClient: "Your event request is with us",
  headingAdmin: "New live event request",
  introClient:
    "Thank you for requesting our {*category} experience. Our live events team will reach out shortly to discuss your event date, setup, and customization details.",
  introAdmin: "A new {*category} request ({*bookingId}) was submitted.",
  metricBookingId: "Booking ID",
  metricCategory: "Event Category",
  sectionTitle: "Event & Client Details",
  rowCategory: "Event Category",
  nextSteps:
    "Sumaira's live events team will contact you within 24 hours to confirm availability, setup timing, and any custom event requirements.",
  buttonLabel: "View Live Events",
  plainTextTitle: "{category} Booking Request ({bookingId})",
};

/* -------------------------------------------------------------------------- */
/* 3. WORKSHOPS                                                               */
/* Placeholders: {format} {bookingId} {name}                                  */
/* -------------------------------------------------------------------------- */
export const workshopEmail = {
  clientSubject: "Workshop Booking Request Received ({bookingId}) | Sumaira Arts",
  adminSubject: "New Workshop Booking ({bookingId}) — {format} | Sumaira Arts",
  preheader: "Workshop request {bookingId} — {format}",
  eyebrow: "Calligraphy & Art Workshops",
  headingClient: "Your workshop request is with us",
  headingAdmin: "New workshop request",
  introClient:
    "Thank you for requesting a calligraphy workshop with Sumaira Arts. We will reach out shortly with upcoming session dates, timing, and material details.",
  introAdmin: "A new workshop enquiry ({*bookingId}) was submitted.",
  metricBookingId: "Booking ID",
  metricSession: "Workshop Session",
  sectionTitle: "Session & Client Details",
  rowSession: "Workshop Session",
  nextSteps:
    "All traditional qalam pens, calligraphic inks, and canvases are prepared by us for in-person UAE sessions (or a curated supply list for online cohorts). We will be in touch shortly to finalize your date.",
  buttonLabel: "Explore Workshops",
  plainTextTitle: "Calligraphy Workshop Booking Request ({bookingId})",
};

/* -------------------------------------------------------------------------- */
/* 4. CONTACT US ENQUIRIES                                                    */
/* Placeholders: {name} {email}                                    */
/* -------------------------------------------------------------------------- */
export const enquiryEmail = {
  clientSubject: "Enquiry Received | Sumaira Arts",
  adminSubject: "New Contact Us Enquiry — {name} | Sumaira Arts",
  preheaderClient: "Thank you for contacting Sumaira Arts — we've received your enquiry",
  preheaderAdmin: "New Contact Us enquiry from {name} ({email})",
  eyebrow: "Contact Us Enquiry",
  headingClient: "A conversation worth starting",
  headingAdmin: "New enquiry",
  subheading: "Sumaira Arts",
  introClient:
    "Thank you for writing to Sumaira Arts. Your contact details have been received, and we will get back to you personally.",
  introAdmin: "{*name} sent a new enquiry through the website.",
  sectionTitle: "Contact Details",
  nextSteps:
    "Whether you're commissioning a bespoke calligraphy canvas or planning a private gathering, Sumaira or a team coordinator will follow up with you shortly.",
  buttonLabel: "Visit Sumaira Arts",
  plainTextTitle: "Sumaira Arts — Contact Us Enquiry",
};
