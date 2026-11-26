/**
 * The visuals for each service, keyed by catalogue slug (content/home.ts).
 * All images are original illustrations made for this site
 * (scripts/illustrations/build-service-art.mjs → public/images/services/).
 * They contain no figures, people or third-party logos.
 *
 * `image`: the service's identifying picture. Shown on the services
 * overview card and in the service page's "At a glance" panel.
 *
 * `challenge`: the problem the service solves, shown in "The challenge"
 * beside "Signs you need this".
 *
 * `process`: how the work runs, shown beside the process intro.
 *
 * `lottie`: an existing site animation (public/lottie, scripts/lottie), set
 * beside "How it works" only where its story genuinely matches the
 * service. Services without a matching animation keep the illustrations
 * alone; see the report for the animations that don't exist yet.
 */
export interface ServiceImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface ServiceVisual {
  image: ServiceImage;
  challenge?: ServiceImage;
  process?: ServiceImage;
  lottie?: { name: string; width: number; height: number; still: number };
}

const art = (file: string, alt: string): ServiceImage => ({
  src: `/images/services/${file}.svg`,
  width: 640,
  height: 400,
  alt,
});

export const SERVICE_VISUALS: Record<string, ServiceVisual> = {
  "local-seo-gmb-optimization": {
    image: art(
      "local-seo-gmb-optimization",
      "Local map with a highlighted business pin, a nearby search bar and a ranked list of local business listings with star ratings"
    ),
    challenge: art(
      "local-seo-gmb-optimization-challenge",
      "Business Profile card with missing opening hours, website and photos flagged, beside a profile audit checklist"
    ),
    process: art(
      "local-seo-gmb-optimization-process",
      "Local visibility grid over a map, strongest around the business pin, beside a list of consistent business directory listings"
    ),
  },
  "social-media-management": {
    image: art(
      "social-media-management",
      "Monthly content calendar with planned posts, linked to a scheduled social media post shown on a phone"
    ),
    challenge: art(
      "social-media-management-challenge",
      "Three social accounts with irregular posting days and unanswered messages, beside a feed with gaps and mismatched posts"
    ),
    process: art(
      "social-media-management-process",
      "Content workflow from draft to review, approval, scheduling and publishing, above a queue of scheduled posts"
    ),
  },
  "social-media-marketing": {
    image: art(
      "social-media-marketing",
      "Sponsored social media ad creative beside an audience targeting diagram and a rising engagement trend line"
    ),
    challenge: art(
      "social-media-marketing-challenge",
      "A boosted post spread across a broad audience where only a few people are relevant, with targeting left unset"
    ),
    process: art(
      "social-media-marketing-process",
      "Campaign structure from one objective to three audiences, each testing two ad creatives, with the winning creative marked"
    ),
  },
  "search-engine-optimization": {
    image: art(
      "search-engine-optimization",
      "Search results page with the top organic result highlighted, next to keyword research and site audit panels"
    ),
    challenge: art(
      "search-engine-optimization-challenge",
      "Website crawl map with issues flagged on several pages and an orphan page, beside page speed gauges and an issue list"
    ),
    process: art(
      "search-engine-optimization-process",
      "Organic traffic trend rising after fixes, with top landing pages and keyword positions moving up"
    ),
    // A search is typed, results load, the listing climbs to #1 and is clicked.
    lottie: { name: "growth-ads", width: 400, height: 300, still: 140 },
  },
  "search-engine-marketing": {
    image: art(
      "search-engine-marketing",
      "Paid search ad at the top of the results being clicked, with a campaign performance chart and a conversion funnel"
    ),
    challenge: art(
      "search-engine-marketing-challenge",
      "Search terms report with irrelevant searches excluded and wasted spend highlighted, beside a budget split chart"
    ),
    process: art(
      "search-engine-marketing-process",
      "Conversion report with calls, forms and purchases tracked, a rising conversions trend and budget moving to the best campaign"
    ),
    // Spend bars grow and the return line climbs past them.
    lottie: { name: "hero-roi", width: 360, height: 320, still: 160 },
  },
  "graphic-designing": {
    image: art(
      "graphic-designing",
      "Design workspace with a brand mark being drawn on an artboard, a colour palette, a type specimen and social media creatives"
    ),
    challenge: art(
      "graphic-designing-challenge",
      "Mismatched design assets turned into a consistent set of branded social media creatives"
    ),
    process: art(
      "graphic-designing-process",
      "Brand identity board with logo versions, a colour palette, typography and branded applications"
    ),
  },
  "website-development": {
    image: art(
      "website-development",
      "Website layout in a desktop browser and the same layout reflowed on a phone, with a code editor panel"
    ),
    challenge: art(
      "website-development-challenge",
      "Phone stuck loading a page, beside a slow loading waterfall, a low speed gauge and a list of usability issues"
    ),
    process: art(
      "website-development-process",
      "Code editor with a project file tree and passing build checks, beside a component library and the live site"
    ),
    // The page assembles block by block and a visitor's enquiry lands.
    lottie: { name: "growth-website", width: 400, height: 300, still: 150 },
  },
  "video-editing": {
    image: art(
      "video-editing",
      "Video editing workspace with a preview monitor, colour grading controls and a multi-track timeline"
    ),
    challenge: art(
      "video-editing-challenge",
      "Bin of raw, unedited clips beside a viewer retention curve that drops early"
    ),
    process: art(
      "video-editing-process",
      "Before and after colour grade with scopes and curves, and the final video exported in landscape, vertical and square formats"
    ),
  },
  "youtube-management": {
    image: art(
      "youtube-management",
      "Video channel page with a banner, a subscribe button, a row of video thumbnails and a rising trend line"
    ),
    challenge: art(
      "youtube-management-challenge",
      "Video upload with a dull automatic thumbnail and an empty description and tags, beside a flat views trend"
    ),
    process: art(
      "youtube-management-process",
      "Video pipeline from idea to script, edit and publish, with two thumbnail options tested and the upload scheduled"
    ),
  },
};
