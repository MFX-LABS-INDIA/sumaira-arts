import type { Order } from "@/types/store";
import type { Enquiry } from "@/types/enquiry";
import type { EventBooking } from "@/types/event-booking";
import type { WorkshopBooking } from "@/types/workshop-booking";
import { site } from "@/constants/site";
import {
  emailBrand,
  emailLabels,
  enquiryEmail,
  eventEmail,
  orderEmail,
  workshopEmail,
} from "@/data/email-content";
import { fillText } from "./fill";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "") ||
  "https://sumaira-arts.vercel.app"
).replace(/\/+$/, "");
const BRAND_LOGO_URL = `${SITE_URL}/assets/brand/logo.png`;
const EMAIL_FONT_FAMILY =
  "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, Helvetica, sans-serif";

type EmailAudience = "admin" | "client";

interface SummaryMetric {
  label: string;
  value: string;
}

interface CalloutBlock {
  label: string;
  body: string;
}

interface BrandEmailLayoutOptions {
  preheader: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  audience: EmailAudience;
  greetingName?: string;
  introHtml: string;
  metrics?: SummaryMetric[];
  sectionTitle: string;
  detailRows: Array<[string, string]>;
  middleHtml?: string;
  callout?: CalloutBlock;
  nextSteps?: string;
  primaryLink?: { label: string; href: string };
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

// Fills {placeholders}; {*placeholders} are rendered in bold. All text is HTML-escaped.
const fillHtml = (template: string, vars: Record<string, string | number>): string =>
  escapeHtml(template).replace(/\{(\*?)(\w+)\}/g, (_match, star: string, key: string) => {
    const value = escapeHtml(String(vars[key] ?? ""));
    return star ? `<strong>${value}</strong>` : value;
  });

const mailtoLink = (email: string): string =>
  `<a href="mailto:${encodeURIComponent(email)}" style="color: #1b3a6b; text-decoration: none; font-weight: 600;">${escapeHtml(email)}</a>`;

const telLink = (phone: string): string =>
  `<a href="tel:${escapeHtml(phone)}" style="color: #1b3a6b; text-decoration: none; font-weight: 600;">${escapeHtml(phone)}</a>`;

const formatMultilineHtml = (value: string): string =>
  escapeHtml(value).replace(/\r?\n/g, "<br />");

const formatCurrency = (amount: number): string =>
  `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} USD`;

// Tables and inline styles keep the essential layout usable without embedded CSS.
function renderEmailButton(label: string, href: string): string {
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" class="email-button" style="border-collapse: separate; margin-top: 20px;">
      <tr>
        <td align="center" bgcolor="#1b3a6b" style="border: 1px solid #1b3a6b; border-radius: 6px; mso-padding-alt: 14px 24px;">
          <a href="${escapeHtml(href)}" style="display: block; padding: 14px 24px; color: #ffffff; font-size: 14px; line-height: 20px; font-weight: 700; text-align: center; text-decoration: none; mso-padding-alt: 0;">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>`;
}

function renderSummaryMetrics(metrics: SummaryMetric[]): string {
  if (metrics.length === 0) return "";

  return `
    <tr>
      <td class="email-pad-x" style="padding: 0 40px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout: fixed; border: 1px solid #dce5ef; background: #f3f6fa; border-radius: 8px;">
          <tr>${metrics.map((metric, index) => `
            <td width="${100 / metrics.length}%" class="metric-cell" style="padding: 16px; vertical-align: top; ${index ? "border-left: 1px solid #dce5ef;" : ""} word-wrap: break-word; overflow-wrap: anywhere;">
              <div class="metric-label" style="color: #3d5a80; font-size: 11px; line-height: 18px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">${escapeHtml(metric.label)}</div>
              <div class="metric-value" style="padding-top: 6px; color: #0d182a; font-size: 15px; line-height: 22px; font-weight: 700;">${escapeHtml(metric.value)}</div>
            </td>`).join("")}
          </tr>
        </table>
      </td>
    </tr>`;
}

function renderDetailRows(rows: Array<[string, string]>): string {
  return rows.map(([label, htmlValue], index) => `
    <tr>
      <th scope="row" class="detail-label" style="width: 34%; padding: 14px 16px; ${index ? "border-top: 1px solid #e2e8f0;" : ""} color: #3d5a80; font-size: 13px; line-height: 21px; font-weight: 400; text-align: left; vertical-align: top;">
        ${escapeHtml(label)}
      </th>
      <td class="detail-value" style="padding: 14px 16px; ${index ? "border-top: 1px solid #e2e8f0;" : ""} color: #0d182a; font-size: 14px; line-height: 21px; text-align: left; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere;">
        ${htmlValue}
      </td>
    </tr>`).join("");
}

function renderBrandEmailLayout(options: BrandEmailLayoutOptions): string {
  const {
    preheader, eyebrow, heading, subheading, audience, greetingName, introHtml,
    metrics = [], sectionTitle, detailRows, middleHtml = "", callout,
    nextSteps: nextStepsText, primaryLink,
  } = options;
  const isAdmin = audience === "admin";
  const greetingLine = isAdmin
    ? escapeHtml(emailBrand.adminGreeting)
    : fillHtml(emailBrand.clientGreeting, { name: greetingName || emailBrand.guestName });
  const nextSteps = escapeHtml(nextStepsText || emailBrand.defaultNextSteps);

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(heading)} | ${escapeHtml(emailBrand.name)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
    <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
    <!--[if mso]><style>body, table, td, th, h1, h2, p, a, div, span { font-family: Arial, Helvetica, sans-serif !important; }</style><![endif]-->
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap');
      body, table, td, th, a, h1, h2, p, div, span { font-family: ${EMAIL_FONT_FAMILY}; }
      body, table, td, th, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
      table, td, th { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
      table { border-spacing: 0; }
      img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
      a:focus-visible { outline: 2px solid #b69252; outline-offset: 4px; }
      @media only screen and (max-width: 600px) {
        .email-outer { padding: 16px 8px !important; }
        .email-pad-x { padding-left: 22px !important; padding-right: 22px !important; }
        .email-masthead { padding-top: 20px !important; padding-bottom: 20px !important; }
        .email-hero { padding-top: 28px !important; padding-bottom: 28px !important; }
        .email-title { font-size: 29px !important; line-height: 35px !important; }
        .masthead-note { font-size: 10px !important; letter-spacing: 0.08em !important; }
        .metric-cell { display: block !important; width: auto !important; padding: 12px 14px !important; border-left: 0 !important; border-top: 1px solid #dce5ef !important; }
        .metric-cell:first-child { border-top: 0 !important; }
        .metric-label { display: inline-block !important; width: 40% !important; vertical-align: top !important; letter-spacing: 0 !important; }
        .metric-value { display: inline-block !important; width: 57% !important; padding-top: 0 !important; font-size: 14px !important; vertical-align: top !important; }
        .detail-label { display: block !important; width: auto !important; padding: 12px 14px 3px !important; font-size: 12px !important; }
        .detail-value { display: block !important; padding: 0 14px 12px !important; border-top: 0 !important; }
        .email-button { width: 100% !important; }
        .email-panel { padding: 20px !important; }
        .item-cell { padding: 12px 8px !important; }
        .item-title { width: 58% !important; }
        .item-amount { width: 42% !important; }
        .item-total { font-size: 16px !important; line-height: 23px !important; }
      }
    </style>
  </head>
  <body style="margin: 0; padding: 0; width: 100%; background: #ebf1f7; color: #0d182a; font-family: ${EMAIL_FONT_FAMILY};">
    <div aria-hidden="true" style="display: none; font-size: 1px; line-height: 1px; max-height: 0; max-width: 0; overflow: hidden; opacity: 0; mso-hide: all;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ebf1f7">
      <tr>
        <td align="center" class="email-outer" style="padding: 40px 16px;">
          <!--[if mso]><table role="presentation" width="640" align="center" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 640px; table-layout: fixed; margin: 0 auto; background: #ffffff; border: 1px solid #dce5ef; border-radius: 12px;">
            <tr>
              <td class="email-pad-x email-masthead" style="padding: 26px 40px; border-bottom: 3px solid #b69252;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td width="128" style="vertical-align: middle;">
                      <a href="${SITE_URL}" style="text-decoration: none; color: #1b3a6b;">
                        <img src="${BRAND_LOGO_URL}" alt="${escapeHtml(emailBrand.name)}" width="112" height="70" style="display: block; width: 112px; height: 70px; color: #1b3a6b; font-size: 14px;">
                      </a>
                    </td>
                    <td align="right" class="masthead-note" style="vertical-align: middle; color: #3d5a80; font-size: 11px; line-height: 19px; letter-spacing: 0.12em; text-transform: uppercase;">
                      ${escapeHtml(emailBrand.headerTagline)}<br><span style="letter-spacing: 0; text-transform: none;">${escapeHtml(emailBrand.headerLocation)}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td bgcolor="#1b3a6b" class="email-pad-x email-hero" style="padding: 34px 40px 36px; background: #1b3a6b;">
                <p style="margin: 0 0 14px; color: #e4cfa8; font-size: 11px; line-height: 18px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;">${escapeHtml(eyebrow)}</p>
                <h1 class="email-title" style="margin: 0; color: #ffffff; font-family: ${EMAIL_FONT_FAMILY}; font-size: 36px; line-height: 43px; font-weight: 400; word-wrap: break-word; overflow-wrap: anywhere;">${escapeHtml(heading)}</h1>
                <p style="margin: 16px 0 0; color: #dce5ef; font-size: 14px; line-height: 22px; word-wrap: break-word; overflow-wrap: anywhere;">${escapeHtml(subheading)}</p>
              </td>
            </tr>
            <tr>
              <td class="email-pad-x" style="padding: 30px 40px 26px;">
                <p style="margin: 0 0 10px; color: #0d182a; font-size: 16px; line-height: 24px; font-weight: 700; overflow-wrap: anywhere;">${greetingLine}</p>
                <p style="margin: 0; color: #3d5a80; font-size: 15px; line-height: 25px; overflow-wrap: anywhere;">${introHtml}</p>
              </td>
            </tr>
            ${renderSummaryMetrics(metrics)}
            ${middleHtml}
            <tr>
              <td class="email-pad-x" style="padding: 0 40px 28px;">
                <h2 style="margin: 0 0 12px; color: #0d182a; font-size: 17px; line-height: 24px; font-weight: 700;">${escapeHtml(sectionTitle)}</h2>
                <table aria-label="${escapeHtml(sectionTitle)}" width="100%" cellspacing="0" cellpadding="0" style="table-layout: fixed; border: 1px solid #dce5ef; border-radius: 8px; background: #ffffff;">
                  ${renderDetailRows(detailRows)}
                </table>
              </td>
            </tr>
            ${callout ? `
            <tr>
              <td class="email-pad-x" style="padding: 0 40px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout: fixed; background: #f8f6f1; border-left: 3px solid #b69252;">
                  <tr><td style="padding: 18px 20px;">
                    <h2 style="margin: 0 0 8px; color: #3d5a80; font-size: 12px; line-height: 18px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;">${escapeHtml(callout.label)}</h2>
                    <p style="margin: 0; color: #0d182a; font-size: 14px; line-height: 23px; word-wrap: break-word; overflow-wrap: anywhere;">${formatMultilineHtml(callout.body)}</p>
                  </td></tr>
                </table>
              </td>
            </tr>` : ""}
            ${isAdmin ? "" : `
            <tr>
              <td class="email-pad-x" style="padding: 0 40px 30px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout: fixed; background: #f3f6fa; border: 1px solid #dce5ef; border-radius: 8px;">
                  <tr><td class="email-panel" style="padding: 24px;">
                    <h2 style="margin: 0 0 10px; color: #1b3a6b; font-size: 18px; line-height: 25px; font-weight: 700;">${escapeHtml(emailBrand.nextStepsHeading)}</h2>
                    <p style="margin: 0; color: #3d5a80; font-size: 14px; line-height: 24px;">${nextSteps}</p>
                    ${primaryLink ? renderEmailButton(primaryLink.label, primaryLink.href) : ""}
                  </td></tr>
                </table>
              </td>
            </tr>`}
            <tr>
              <td class="email-pad-x" style="padding: 0 40px 30px;">
                ${isAdmin ? `<p style="margin: 0; color: #3d5a80; font-size: 12px; line-height: 20px;">${escapeHtml(emailBrand.adminFooterNote)}</p>` : `
                <p style="margin: 0; color: #3d5a80; font-size: 14px; line-height: 23px;">${escapeHtml(emailBrand.signOffLine)}</p>
                <p style="margin: 4px 0 0; color: #1b3a6b; font-family: ${EMAIL_FONT_FAMILY}; font-size: 21px; line-height: 28px; font-weight: 600;">${escapeHtml(emailBrand.signOffName)}</p>`}
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 640px; table-layout: fixed; margin: 0 auto;">
            <tr>
              <td align="center" style="padding: 26px 20px 0;">
                <p style="margin: 0; color: #1b3a6b; font-size: 12px; line-height: 20px; font-weight: 700; letter-spacing: 0.1em;">${escapeHtml(emailBrand.footerName)}</p>
                <p style="margin: 6px 0 12px; color: #3d5a80; font-size: 12px; line-height: 20px;">${escapeHtml(emailBrand.footerTagline)}</p>
                <p style="margin: 0; font-size: 12px; line-height: 28px;">
                  <a href="${SITE_URL}/products" style="display: inline-block; padding: 6px 8px; color: #1b3a6b; text-decoration: underline;">${escapeHtml(emailBrand.footerLinkArtworks)}</a>
                  <a href="${SITE_URL}/live-events" style="display: inline-block; padding: 6px 8px; color: #1b3a6b; text-decoration: underline;">${escapeHtml(emailBrand.footerLinkLiveEvents)}</a>
                  <a href="${SITE_URL}/workshops" style="display: inline-block; padding: 6px 8px; color: #1b3a6b; text-decoration: underline;">${escapeHtml(emailBrand.footerLinkWorkshops)}</a>
                </p>
                <p style="margin: 4px 0 0; color: #3d5a80; font-size: 12px; line-height: 24px;">
                  <a href="${site.instagram.main}" style="display: inline-block; padding: 6px; color: #3d5a80; text-decoration: underline;">@sumaira_arts</a>
                  &middot;
                  <a href="${site.instagram.events}" style="display: inline-block; padding: 6px; color: #3d5a80; text-decoration: underline;">@sumaira_calligraphy</a>
                  &middot;
                  <a href="${site.instagram.workshops}" style="display: inline-block; padding: 6px; color: #3d5a80; text-decoration: underline;">@sumaira_workshops</a>
                </p>
                <p style="margin: 12px 0 0; color: #3d5a80; font-size: 11px; line-height: 18px;">${escapeHtml(isAdmin ? emailBrand.footerAdminNote : emailBrand.footerClientNote)}</p>
              </td>
            </tr>
          </table>
          <!--[if mso]></td></tr></table><![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/* -------------------------------------------------------------------------- */
/* 1. ORDERS                                                                  */
/* -------------------------------------------------------------------------- */

export const getOrderPlainText = (order: Order): string => {
  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.title} (${item.category}) — Qty: ${item.quantity} — ${formatCurrency(
          item.priceUSD * item.quantity,
        )}`,
    )
    .join("\n");

  return [
    fillText(orderEmail.plainTextTitle, { id: order.id }),
    "",
    `${emailLabels.customerName}: ${order.customerName}`,
    `${emailLabels.email}: ${order.email}`,
    `${emailLabels.mobileNumber}: ${order.phoneNumber}`,
    "",
    orderEmail.plainTextSelected,
    itemsText,
    "",
    `${orderEmail.totalLabel}: ${formatCurrency(order.total)}`,
  ].join("\n");
};

export const getOrderEmailTemplate = (
  order: Order,
  audience: EmailAudience = "client",
): string => {
  const totalPieces = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const itemsHtml = order.items
    .map(
      (item, idx) => `
        <tr>
          <td class="item-cell" style="padding: 16px; ${
            idx < order.items.length - 1 ? "border-bottom: 1px solid #dce8f5;" : ""
          } color: #0d182a; font-size: 14px; line-height: 22px;">
            <strong style="color: #0d182a;">${escapeHtml(item.title)}</strong>
            <div style="margin-top: 3px; font-size: 12px; line-height: 19px; color: #3d5a80;">
              ${escapeHtml(item.category)}
            </div>
            <div style="margin-top: 3px; font-size: 12px; line-height: 19px; color: #3d5a80;">${escapeHtml(orderEmail.itemQuantity)} ${item.quantity}</div>
          </td>
          <td class="item-cell" style="padding: 16px; ${
            idx < order.items.length - 1 ? "border-bottom: 1px solid #dce8f5;" : ""
          } text-align: right; color: #0d182a; font-size: 14px; line-height: 22px; font-weight: 600;">
            ${formatCurrency(item.priceUSD * item.quantity)}
          </td>
        </tr>`,
    )
    .join("");

  const itemsTableHtml = `
    <tr>
      <td class="email-pad-x" style="padding: 0 40px 28px;">
        <h2 style="margin: 0 0 12px; color: #0d182a; font-size: 17px; line-height: 24px; font-weight: 700;">${escapeHtml(orderEmail.itemsTitle)}</h2>
        <table aria-label="${escapeHtml(orderEmail.itemsTitle)}" width="100%" cellspacing="0" cellpadding="0" style="table-layout: fixed; border-collapse: separate; word-wrap: break-word; overflow-wrap: anywhere; border: 1px solid #cde1f2; border-radius: 8px; overflow: hidden; background: #ffffff;">
          <thead>
            <tr style="background: #ebf1fa;">
              <th scope="col" width="62%" class="item-cell item-title" style="padding: 12px 16px; color: #1b3a6b; font-size: 11px; line-height: 18px; font-weight: 700; letter-spacing: 0.03em; text-align: left; text-transform: uppercase;">${escapeHtml(orderEmail.itemsColumnArtwork)}</th>
              <th scope="col" width="38%" class="item-cell item-amount" style="padding: 12px 16px; color: #1b3a6b; font-size: 11px; line-height: 18px; font-weight: 700; letter-spacing: 0.03em; text-align: right; text-transform: uppercase;">${escapeHtml(orderEmail.itemsColumnAmount)}</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr style="background: #f7fafe;">
              <td class="item-cell" style="padding: 16px; border-top: 1px solid #cde1f2; color: #3d5a80; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; text-align: left;">
                ${escapeHtml(orderEmail.totalLabel)}
              </td>
              <td class="item-cell item-total" style="padding: 16px; border-top: 1px solid #cde1f2; color: #1b3a6b; font-size: 18px; line-height: 25px; font-weight: 700; text-align: right;">
                ${formatCurrency(order.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </td>
    </tr>`;

  const vars = {
    id: order.id,
    customerName: order.customerName,
    total: formatCurrency(order.total),
    items: `${totalPieces} item${totalPieces === 1 ? "" : "s"}`,
    artworkItems: `${totalPieces} artwork item${totalPieces === 1 ? "" : "s"}`,
  };
  const isAdmin = audience === "admin";

  return renderBrandEmailLayout({
    preheader: fillText(orderEmail.preheader, vars),
    eyebrow: isAdmin ? orderEmail.eyebrowAdmin : orderEmail.eyebrowClient,
    heading: isAdmin ? orderEmail.headingAdmin : orderEmail.headingClient,
    subheading: fillText(orderEmail.subheading, vars),
    audience,
    greetingName: order.customerName,
    introHtml: fillHtml(isAdmin ? orderEmail.introAdmin : orderEmail.introClient, vars),
    metrics: [
      { label: orderEmail.metricReference, value: order.id },
      {
        label: orderEmail.metricTotalItems,
        value: `${totalPieces} ${totalPieces === 1 ? orderEmail.metricPieceSingular : orderEmail.metricPiecePlural}`,
      },
      { label: orderEmail.metricTotal, value: formatCurrency(order.total) },
    ],
    sectionTitle: orderEmail.sectionTitle,
    detailRows: [
      [emailLabels.customerName, escapeHtml(order.customerName)],
      [emailLabels.email, mailtoLink(order.email)],
      [emailLabels.mobileNumber, telLink(order.phoneNumber)],
    ],
    middleHtml: itemsTableHtml,
    nextSteps: orderEmail.nextSteps,
    primaryLink: { label: orderEmail.buttonLabel, href: `${SITE_URL}/products` },
  });
};

/* -------------------------------------------------------------------------- */
/* 2. LIVE EVENTS                                                             */
/* -------------------------------------------------------------------------- */

export const getEventBookingPlainText = (booking: EventBooking): string => {
  return [
    fillText(eventEmail.plainTextTitle, { category: booking.categoryTitle, bookingId: booking.bookingId }),
    "",
    "",
    `${emailLabels.fullName}: ${booking.name}`,
    `${emailLabels.email}: ${booking.email}`,
    `${emailLabels.mobileNumber}: ${booking.phoneNumber}`,
    `${eventEmail.rowCategory}: ${booking.categoryTitle}`,
  ].join("\n");
};

export const getEventBookingEmailTemplate = (
  booking: EventBooking,
  audience: EmailAudience,
): string => {
  const isAdmin = audience === "admin";
  const vars = {
    category: booking.categoryTitle,
    bookingId: booking.bookingId,
    name: booking.name,
  };

  return renderBrandEmailLayout({
    preheader: fillText(eventEmail.preheader, vars),
    eyebrow: eventEmail.eyebrow,
    heading: isAdmin ? eventEmail.headingAdmin : eventEmail.headingClient,
    subheading: booking.categoryTitle,
    audience,
    greetingName: booking.name,
    introHtml: fillHtml(isAdmin ? eventEmail.introAdmin : eventEmail.introClient, vars),
    metrics: [
      { label: eventEmail.metricBookingId, value: booking.bookingId },
      { label: eventEmail.metricCategory, value: booking.categoryTitle },
    ],
    sectionTitle: eventEmail.sectionTitle,
    detailRows: [
      [eventEmail.rowCategory, `<strong>${escapeHtml(booking.categoryTitle)}</strong>`],
      [emailLabels.contactName, escapeHtml(booking.name)],
      [emailLabels.email, mailtoLink(booking.email)],
      [emailLabels.mobileNumber, telLink(booking.phoneNumber)],
    ],
    nextSteps: eventEmail.nextSteps,
    primaryLink: { label: eventEmail.buttonLabel, href: `${SITE_URL}/live-events` },
  });
};

/* -------------------------------------------------------------------------- */
/* 3. BOOK WORKSHOPS                                                          */
/* -------------------------------------------------------------------------- */

export const getWorkshopBookingPlainText = (booking: WorkshopBooking): string =>
  [
    fillText(workshopEmail.plainTextTitle, { bookingId: booking.bookingId }),
    "",
    "",
    `${emailLabels.fullName}: ${booking.name}`,
    `${emailLabels.email}: ${booking.email}`,
    `${emailLabels.mobileNumber}: ${booking.phoneNumber}`,
    `${workshopEmail.rowSession}: ${booking.workshopFormat}`,
  ].join("\n");

export const getWorkshopBookingEmailTemplate = (
  booking: WorkshopBooking,
  audience: EmailAudience,
): string => {
  const isAdmin = audience === "admin";
  const vars = {
    format: booking.workshopFormat,
    bookingId: booking.bookingId,
    name: booking.name,
  };

  return renderBrandEmailLayout({
    preheader: fillText(workshopEmail.preheader, vars),
    eyebrow: workshopEmail.eyebrow,
    heading: isAdmin ? workshopEmail.headingAdmin : workshopEmail.headingClient,
    subheading: booking.workshopFormat,
    audience,
    greetingName: booking.name,
    introHtml: fillHtml(isAdmin ? workshopEmail.introAdmin : workshopEmail.introClient, vars),
    metrics: [
      { label: workshopEmail.metricBookingId, value: booking.bookingId },
      { label: workshopEmail.metricSession, value: booking.workshopFormat },
    ],
    sectionTitle: workshopEmail.sectionTitle,
    detailRows: [
      [workshopEmail.rowSession, `<strong>${escapeHtml(booking.workshopFormat)}</strong>`],
      [emailLabels.contactName, escapeHtml(booking.name)],
      [emailLabels.email, mailtoLink(booking.email)],
      [emailLabels.mobileNumber, telLink(booking.phoneNumber)],
    ],
    nextSteps: workshopEmail.nextSteps,
    primaryLink: { label: workshopEmail.buttonLabel, href: `${SITE_URL}/workshops` },
  });
};

/* -------------------------------------------------------------------------- */
/* 4. CONTACT US                                                              */
/* -------------------------------------------------------------------------- */

export const getEnquiryPlainText = (enquiry: Enquiry): string =>
  [
    enquiryEmail.plainTextTitle,
    "",
    `${emailLabels.fullName}: ${enquiry.name}`,
    `${emailLabels.email}: ${enquiry.email}`,
    `${emailLabels.mobileNumber}: ${enquiry.phoneNumber}`,
  ].join("\n");

export const getEnquiryEmailTemplate = (
  enquiry: Enquiry,
  audience: EmailAudience = "admin",
): string => {
  const isAdmin = audience === "admin";
  const vars = { name: enquiry.name, email: enquiry.email };

  return renderBrandEmailLayout({
    preheader: fillText(isAdmin ? enquiryEmail.preheaderAdmin : enquiryEmail.preheaderClient, vars),
    eyebrow: enquiryEmail.eyebrow,
    heading: isAdmin ? enquiryEmail.headingAdmin : enquiryEmail.headingClient,
    subheading: fillText(enquiryEmail.subheading, vars),
    audience,
    greetingName: enquiry.name,
    introHtml: fillHtml(isAdmin ? enquiryEmail.introAdmin : enquiryEmail.introClient, vars),
    sectionTitle: enquiryEmail.sectionTitle,
    detailRows: [
      [emailLabels.fullName, `<strong>${escapeHtml(enquiry.name)}</strong>`],
      [emailLabels.email, mailtoLink(enquiry.email)],
      [emailLabels.mobileNumber, telLink(enquiry.phoneNumber)],
    ],
    nextSteps: enquiryEmail.nextSteps,
    primaryLink: { label: enquiryEmail.buttonLabel, href: SITE_URL },
  });
};
