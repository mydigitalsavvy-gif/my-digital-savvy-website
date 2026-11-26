/**
 * The services overview copy, taken verbatim from the CMS page that is its
 * authoritative source:
 *   https://cms.mydigitalsavvy.com/best-digital-marketing-services-in-nagpur/
 *   (CMS page 7305, last modified 8 May 2026, read 19 Nov 2026)
 *
 * The overview (components/sections/services/ServicesOverview.tsx) is the
 * page at that established URL, which is its canonical address. /services/
 * shows the same overview for the header menu and points its canonical here.
 *
 * Wording and punctuation are exactly the CMS's, including the nine em
 * dashes in the service copy below. The CMS intro is one block split by a
 * line break into two paragraphs; it is kept as those two paragraphs. The
 * CMS closing call-to-action sentence is kept too (above the audit button). Only
 * the decorative 🔹 icon before each closing line and the intro's bold
 * emphasis are left out (formatting, not text).
 *
 * EM DASH EXCEPTION (approved 19 Nov 2026): the sitewide no-em-dash rule
 * does not apply to the nine CMS strings below that contain one. They are
 * listed, character for character, in APPROVED_EXCEPTIONS in
 * scripts/checks/em-dash.mjs, which exempts only those exact string
 * literals in this file. Any other em dash here still fails the check, and
 * so does editing one of the nine strings: if the CMS copy changes, update
 * both places together.
 *
 * Keyed by catalogue slug (content/home.ts). `cmsName` is the CMS heading,
 * kept for reference; the overview shows the site's display name (the
 * catalogue name used in the menus) so navigation and page names stay
 * consistent.
 */
export interface ServiceOverview {
  cmsName: string;
  headline: string;
  description: string;
  closing: string;
}

export const SERVICE_OVERVIEW_SOURCE =
  "https://cms.mydigitalsavvy.com/best-digital-marketing-services-in-nagpur/";

/** The overview's canonical URL: the established WordPress page's path. */
export const SERVICE_OVERVIEW_PATH =
  "/best-digital-marketing-services-in-nagpur/";

/** The overview's hero: the CMS page's eyebrow, H1 and two intro paragraphs. */
export const SERVICE_OVERVIEW_HERO: {
  eyebrow: string;
  heading: string;
  intro: readonly string[];
} = {
  eyebrow: "Our services",
  heading: "Best Digital Marketing Services in Nagpur",
  intro: [
    "At My Digital Savvy, we offer a complete range of digital solutions designed to elevate your brand and drive measurable results. Our services include Search Engine Optimization (SEO), Search Engine Marketing (SEM), Social Media Optimization (SMO), Social Media Marketing (SMM), Local SEO, Website Development, Graphic Designing, Video Editing & Production, and YouTube SEO.",
    "We combine creativity, strategy, and technology to deliver campaigns that truly make an impact. As a trusted provider of the best digital marketing services in Nagpur, My Digital Savvy is here to help you build a powerful online presence, attract the right audience, and grow your business with purpose.",
  ],
};

/** The CMS page's closing call to action, shown just above the free-audit button. */
export const SERVICE_OVERVIEW_CLOSING =
  "To enhance your average revenue, get in touch with us and receive a free proposal from our digital marketing specialists.";

export const SERVICE_OVERVIEW: Record<string, ServiceOverview> = {
  "search-engine-optimization": {
    cmsName: "Search Engine Optimization (SEO)",
    headline: "Make your brand visible where it matters most — on Google!",
    description:
      "Our SEO strategies are designed to improve rankings, drive organic traffic, and boost conversions. From on-page optimization to backlinks and technical SEO — we ensure your website dominates the search results.",
    closing: "Keywords that rank. Strategies that convert.",
  },
  "search-engine-marketing": {
    cmsName: "Search Engine Marketing (SEM)",
    headline: "Instant visibility, measurable results.",
    description:
      "We design and manage high-performing Google Ads campaigns that maximize your ROI. Our team focuses on keyword targeting, compelling ad copies, and continuous optimization to ensure every click counts.",
    closing: "Turn clicks into customers with data-driven SEM.",
  },
  "social-media-management": {
    cmsName: "Social Media Optimization (SMO)",
    headline: "Let your brand speak louder on social media.",
    description:
      "We enhance your online presence across all social platforms — from optimizing bios and hashtags to increasing engagement and reach organically.",
    closing: "Stay consistent. Stay connected. Stay relevant.",
  },
  "social-media-marketing": {
    cmsName: "Social Media Marketing (SMM)",
    headline: "Connect. Engage. Grow.",
    description:
      "We craft creative ad campaigns and viral content that build communities and boost conversions. From Instagram to LinkedIn, we help you target the right audience with the right message.",
    closing: "Your story deserves attention — we make it trend.",
  },
  "graphic-designing": {
    cmsName: "Graphic Designing",
    headline: "Designs that communicate your brand beautifully.",
    description:
      "Our team creates stunning graphics, logos, social media creatives, posters, and brochures that visually represent your identity. Every design is made to attract, engage, and convert.",
    closing: "Creative visuals that speak your brand language.",
  },
  "video-editing": {
    cmsName: "Video Editing & Production",
    headline: "Transform your content into stories that connect.",
    description:
      "From reels and ads to corporate videos — we edit, color-grade, and enhance your videos to match your brand’s personality and audience expectations.",
    closing: "Because visuals create impact stronger than words.",
  },
  "website-development": {
    cmsName: "Website Development",
    headline: "Build your digital home with confidence.",
    description:
      "We develop fast, responsive, and SEO-friendly websites tailored to your business goals. Whether it’s a landing page or a full-scale eCommerce site — we make your digital presence look and perform at its best.",
    closing: "From concept to code — we make it pixel-perfect.",
  },
  "youtube-management": {
    cmsName: "YouTube SEO & Channel Growth",
    headline: "Grow your YouTube channel the smart way.",
    description:
      "We optimize titles, tags, thumbnails, and metadata — helping your videos reach a wider audience and rank higher in search. Our strategies are designed to grow views, engagement, and subscribers organically.",
    closing: "Get discovered. Get watched. Get monetized.",
  },
  "local-seo-gmb-optimization": {
    cmsName: "Local SEO (Google My Business Optimization)",
    headline: "Get found by customers near you.",
    description:
      "We optimize your Google Business Profile for maximum local visibility — managing reviews, posts, and keywords to bring your brand to the top of local search results.",
    closing: "Be the first name customers see when they search nearby.",
  },
};
