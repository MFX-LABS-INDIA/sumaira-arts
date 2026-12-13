/**
 * EMAIL CONTENT — edit the wording of every email here.
 *
 * How to edit:
 *  - Change only the text between the quotes. Keep the quotes and trailing commas.
 *  - {placeholders} are filled in automatically (for example {name} or {category}).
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
/* Placeholders: {customerName} {total} {artworkItems}                        */
/* -------------------------------------------------------------------------- */
export const orderEmail = {
  clientSubject: "Your Artwork Order Has Been Received | Sumaira Arts",
  adminSubject: "New Artwork Request — {customerName} | Sumaira Arts",
  preheader: "{artworkItems} ({total})",
  eyebrowClient: "ARTWORK ORDER",
  eyebrowAdmin: "New Artwork Request",
  headingClient: "Let's Bring Your Artistic Vision to Life!",
  headingAdmin: "New artwork request",
  introClient:
    "Thank you for your artwork order. We’ve received your request, and our team will review the details and get back to you shortly.",
  introAdmin: "A new artwork request was placed by {*customerName}.",
  metricTotalItems: "Total Items",
  metricPieceSingular: "Piece",
  metricPiecePlural: "Pieces",
  metricTotal: "Request Total",
  sectionTitle: "Client Details",
  itemsTitle: "Selected artworks",
  itemsColumnArtwork: "Artwork",
  itemsColumnAmount: "Amount",
  itemQuantity: "Quantity:",
  totalLabel: "Request Total",
  nextSteps:
    "Your request is a reservation enquiry — no payment has been charged yet. We will reach out shortly to confirm artwork availability, shipping timeline, and payment details.",
  buttonLabel: "Browse Gallery",
  plainTextTitle: "Sumaira Arts — Artwork Request",
  plainTextSelected: "Selected Artworks:",
};

/* -------------------------------------------------------------------------- */
/* 2. LIVE EVENTS                                                             */
/* Placeholders: {category} {name}                                            */
/* -------------------------------------------------------------------------- */
export const eventEmail = {
  clientSubject: "Your Live Event Enquiry Has Been Received | Sumaira Arts",
  adminSubject: "New {category} Request — {name} | Sumaira Arts",
  preheader: "{category} · {name}",
  eyebrow: "LIVE EVENT ENQUIRY",
  headingClient: "Let’s Bring Your Event to Life!",
  headingAdmin: "New live event enquiry",
  introClient:
    "We’ve received your live event request. Our team will review the details and get back to you shortly.",
  introAdmin: "A new {*category} request has been received from {*name}.",
  metricCategory: "Event Category",
  sectionTitle: "Event & Client Details",
  rowCategory: "Event Category",
  nextSteps:
    "Sumaira's live events team will contact you within 24 hours to confirm availability, setup timing, and any custom event requirements.",
  buttonLabel: "View Live Events",
  plainTextTitle: "{category} Booking Request",
};

/* -------------------------------------------------------------------------- */
/* 3. WORKSHOPS                                                               */
/* Placeholders: {format} {name}                                              */
/* -------------------------------------------------------------------------- */
export const workshopEmail = {
  clientSubject: "Your Workshop Enquiry Has Been Received | Sumaira Arts",
  adminSubject: "New Workshop Request — {format} | Sumaira Arts",
  preheader: "Workshop request — {format}",
  eyebrow: "WORKSHOP ENQUIRY",
  headingClient: "Let's Create Something Together!",
  headingAdmin: "New workshop request",
  introClient:
    "We’ve received your workshop enquiry. Our team will review the details and get back to you shortly.",
  introAdmin: "A new workshop enquiry has been received from {*name}.",
  metricSession: "Workshop Session",
  sectionTitle: "Session & Client Details",
  rowSession: "Workshop Session",
  nextSteps:
    "All traditional qalam pens, calligraphic inks, and canvases are prepared by us for in-person UAE sessions (or a curated supply list for online cohorts). We will be in touch shortly to finalize your date.",
  buttonLabel: "Explore Workshops",
  plainTextTitle: "Calligraphy Workshop Booking Request",
};

/* -------------------------------------------------------------------------- */
/* 4. CONTACT US ENQUIRIES                                                    */
/* Placeholders: {name} {email}                                    */
/* -------------------------------------------------------------------------- */
export const enquiryEmail = {
  clientSubject: "Your Enquiry Has Been Received | Sumaira Arts",
  adminSubject: "New Contact Us Enquiry — {name} | Sumaira Arts",
  preheaderClient: "Thank you for contacting Sumaira Arts — we've received your enquiry",
  preheaderAdmin: "New Contact Us enquiry from {name} ({email})",
  eyebrow: "Contact Us Enquiry",
  headingClient: "A conversation worth starting",
  headingAdmin: "New enquiry",
  introClient:
    "Thank you for contacting Sumaira Arts. We’ve received your details and will get back to you shortly.",
  introAdmin: "{*name} sent a new enquiry through the website.",
  sectionTitle: "Contact Details",
  plainTextTitle: "Sumaira Arts — Contact Us Enquiry",
};
