import type { ServiceDetail } from "@/types/services";

/**
 * Repository editorial copy for the nine service landing pages.
 *
 * Role: completes a service page that WordPress has published. It never
 * creates a page by itself (see lib/content/service-landing.ts), and any
 * field the owner fills in the WordPress `service` post type replaces the
 * matching field here.
 *
 * Rules this copy follows (keep them when editing):
 *  - Capabilities and tools come from the agency's own published service
 *    pages (wordpress/migration/batch-1/*.json) and the homepage catalogue.
 *    Nothing here claims a platform, tool or deliverable they don't list.
 *  - No rankings, lead volumes, returns, prices or turnaround times are
 *    promised. No client names, numbers or results are invented.
 *  - No em dashes (pnpm check:em-dash).
 */

export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  /* ── 01 ─────────────────────────────────────────────────────────── */
  "local-seo-gmb-optimization": {
    slug: "local-seo-gmb-optimization",
    title: "Local SEO & Google Business Profile Optimization",
    category: "Local search",
    headline: "Show up when nearby customers search for you",
    intro:
      "When someone in your area searches for what you sell, Google shows a map and three businesses before any website. We optimise your Google Business Profile and local listings so your business is a complete, trustworthy option in those results.",
    challenge: {
      heading: "Nearby customers can't choose a business they can't find",
      body: [
        "Most local buying journeys now start on Google Maps or with a “near me” search. The businesses in that map pack get the calls, the direction requests and the walk-ins, often before anyone visits a website.",
        "Many good businesses are missing from it for fixable reasons: a half-filled profile, the wrong primary category, an address that reads differently on every directory, or months without a new photo, post or review reply.",
      ],
      signs: [
        "Competitors appear on the map for searches you should own",
        "Your address, phone or hours differ across Google, Justdial and other listings",
        "Reviews arrive slowly and many sit unanswered",
        "Your profile has few photos and no recent posts",
        "You can't tell how many calls or direction requests Google sends you",
      ],
    },
    approach: {
      heading: "How Local SEO works",
      intro:
        "Google ranks local results on three things: how relevant your business is to the search, how close it is to the searcher, and how prominent it looks online. We work on the two you can influence.",
      pillars: [
        {
          title: "Relevance",
          body: "The right primary and secondary categories, services and products listed in full, and a description written around the words your customers actually search.",
        },
        {
          title: "Consistency",
          body: "Your business name, address and phone number (NAP) matching exactly across Google, directories and your own website, so Google trusts the details.",
        },
        {
          title: "Prominence",
          body: "Regular photos and posts, a steady flow of genuine reviews with replies, and local citations that show your business is active and established.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Google Business Profile optimisation",
          body: "Categories, services, attributes, hours, description and photos completed and checked against Google's guidelines.",
        },
        {
          title: "Local keyword research",
          body: "The searches people in your area use for your services, mapped to your profile, posts and website pages.",
        },
        {
          title: "Citations and listings",
          body: "Your NAP details cleaned up and kept consistent across relevant directories and local listing sites.",
        },
        {
          title: "Map visibility signals",
          body: "Geo-tagged photos, location details and website signals that support how Google places you on the map.",
        },
        {
          title: "Posting plan",
          body: "Regular Google posts for offers, updates and events, so the profile shows a business that is open and active.",
        },
        {
          title: "Review guidance",
          body: "A simple routine for asking happy customers for reviews and help drafting replies, positive or negative. No fake or paid reviews, ever.",
        },
        {
          title: "Local performance tracking",
          body: "Calls, direction requests, website clicks and search views from your profile, reported in plain language.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Shops and showrooms",
          body: "Jewellers, retailers and traders who rely on walk-in customers from their own city.",
        },
        {
          title: "Hotels, cafés and stays",
          body: "Hospitality businesses competing for direct bookings and visits from people already nearby.",
        },
        {
          title: "Clinics, academies and tutors",
          body: "Service businesses where the closest credible option often gets the first call.",
        },
        {
          title: "Multi-location businesses",
          body: "Brands with more than one branch, where every location needs its own accurate, verified profile.",
        },
      ],
    },
    process: {
      heading: "From audit to steady upkeep",
      intro:
        "Local SEO is front-loaded: most of the fixing happens early, then it becomes a light monthly routine that keeps the profile active.",
      shape: "sequence",
      steps: [
        {
          title: "Listing audit",
          body: "We review your Google Business Profile, your main competitors in the map pack and your listings across the web.",
          when: "Start",
        },
        {
          title: "Fix the foundations",
          body: "Categories, services, description, hours and NAP details corrected so every source tells Google the same story.",
          when: "Early weeks",
        },
        {
          title: "Build local signals",
          body: "Photos, posts, citations and website location signals added in a planned order, not all at once.",
          when: "Next",
        },
        {
          title: "Start the review routine",
          body: "A request process your team can actually keep up, plus reply templates for every kind of review.",
          when: "Next",
        },
        {
          title: "Track and refine",
          body: "Monthly check of calls, direction requests and search views, with the next month's posts and fixes planned from what we see.",
          when: "Monthly",
        },
      ],
      note: "After setup, the work continues monthly: posts, photos, review replies and listing checks.",
    },
    distinction: {
      heading: "Local SEO or SEO?",
      body: "Both improve how you appear on Google, but they target different results. Many local businesses need Local SEO first; businesses that sell beyond their city usually need both.",
      compareSlug: "search-engine-optimization",
      thisPoints: [
        "Targets the Google Maps pack and “near me” searches",
        "Centred on your Google Business Profile",
        "Results tied to a physical location or service area",
        "Measured in calls, directions and profile visits",
      ],
      otherPoints: [
        "Targets the regular organic results under the map",
        "Centred on your website's pages and content",
        "Can reach searchers anywhere, not just nearby",
        "Measured in organic traffic and enquiries from the site",
      ],
    },
    tools: [
      "Google Business Profile",
      "Google Maps",
      "Google Search Console",
      "Google Analytics",
    ],
    related: [
      {
        slug: "search-engine-optimization",
        reason:
          "Your website's own rankings support how Google judges your local relevance.",
      },
      {
        slug: "search-engine-marketing",
        reason:
          "Google Ads can put you in front of local searchers while organic visibility builds.",
      },
      {
        slug: "website-development",
        reason:
          "A fast site with clear location pages gives your profile somewhere strong to send people.",
      },
    ],
    faqs: [
      {
        question: "Can you guarantee a top position on Google Maps?",
        answer:
          "No, and nobody honest can. Google decides local rankings, and distance from the searcher is part of that decision. What we can do is make sure your profile is complete, accurate and active, which are the factors you actually control.",
      },
      {
        question: "Do I need a shop or office address to appear on Maps?",
        answer:
          "You need a real location or a defined service area that follows Google's guidelines. Businesses that visit customers, rather than receive them, can hide their address and show a service area instead.",
      },
      {
        question: "Will you reply to our reviews for us?",
        answer:
          "We set up the review routine and draft replies for you to approve, or handle replies directly if you prefer. We never post fake reviews or offer incentives for reviews, because that breaks Google's rules and puts your profile at risk.",
      },
      {
        question: "We have more than one branch. Is that a problem?",
        answer:
          "Not at all. Each branch needs its own verified profile with its own details, photos and reviews. We plan the work so every location is handled consistently.",
      },
      {
        question: "What do you need from us to start?",
        answer:
          "Manager access to your Google Business Profile, your correct business details, and some real photos of your premises, team or work. We'll ask for anything else during the audit.",
      },
    ],
    seo: {
      title:
        "Local SEO & Google Business Profile Optimization - My Digital Savvy",
      description:
        "Local SEO and Google Business Profile optimisation in Nagpur: categories, listings, reviews and posts handled so nearby customers can find and choose your business.",
    },
  },

  /* ── 02 ─────────────────────────────────────────────────────────── */
  "social-media-management": {
    slug: "social-media-management",
    title: "Social Media Management",
    category: "Organic social",
    headline: "Stay consistent on social without it taking over your week",
    intro:
      "We plan, create, publish and look after your organic social media, so your profiles stay active, on-brand and responsive while you run the business. This is your everyday presence, not paid advertising.",
    challenge: {
      heading: "Inconsistent profiles quietly cost you trust",
      body: [
        "Customers check your Instagram or Facebook before they message, visit or buy. A profile that was last updated months ago, or that looks different every week, makes a good business look unsure of itself.",
        "Keeping it up is the hard part. Posting needs ideas, design, captions, timing and someone to answer comments and messages, and that work usually lands on whoever is least busy that day.",
      ],
      signs: [
        "Posting happens in bursts, then stops for weeks",
        "Each post looks different, with no clear brand style",
        "Comments and messages wait too long for a reply",
        "Nobody is sure which posts actually work",
        "Your profiles don't reflect what the business offers today",
      ],
    },
    approach: {
      heading: "How we manage your social media",
      intro:
        "Management is about consistency and care. We plan the month ahead, make the content in your brand's style, and look after the community it brings in.",
      pillars: [
        {
          title: "Plan",
          body: "A monthly content calendar built around your offers, seasons and the questions customers ask, shared with you before anything goes live.",
        },
        {
          title: "Create and publish",
          body: "Posts, carousels, stories and captions designed to a consistent style, then scheduled at times your audience is active.",
        },
        {
          title: "Look after the community",
          body: "Comments and messages answered within the agreed scope, with sales or service questions passed straight to your team.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Social media strategy",
          body: "Which platforms matter for your business, what to post on each, and the tone your brand should take.",
        },
        {
          title: "Profile optimisation",
          body: "Bios, highlights, links, contact buttons and cover images set up so a new visitor understands you in seconds.",
        },
        {
          title: "Content calendar",
          body: "A monthly plan of posts, reels and stories, agreed with you in advance.",
        },
        {
          title: "Content creation",
          body: "Designed posts and carousels, captions and hashtag research, all matched to your brand.",
        },
        {
          title: "Publishing and scheduling",
          body: "Content scheduled and published on time across your agreed platforms.",
        },
        {
          title: "Community management",
          body: "Replies to comments and messages within the agreed scope and hours.",
        },
        {
          title: "Monthly reporting",
          body: "Reach, engagement and follower trends explained in plain language, with what we'll change next month.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Businesses with no time to post",
          body: "Owners who know social media matters but can't give it a few hours every week.",
        },
        {
          title: "Brands that look inconsistent",
          body: "Businesses whose profiles have grown without a plan and need one clear, recognisable style.",
        },
        {
          title: "Visual businesses",
          body: "Hospitality, jewellery, real estate and retail brands where people judge you by what they see.",
        },
        {
          title: "Businesses preparing to advertise",
          body: "An active, credible profile makes paid campaigns work harder when you start them.",
        },
      ],
    },
    process: {
      heading: "A monthly rhythm",
      intro:
        "Social media management runs as a loop. Each month's results shape the next month's plan.",
      shape: "cycle",
      steps: [
        {
          title: "Plan the month",
          body: "Themes, offers and key dates turned into a content calendar.",
        },
        {
          title: "Create",
          body: "Posts, carousels, stories and captions designed in your brand style.",
        },
        {
          title: "Approve",
          body: "You review the calendar and content before anything goes live.",
        },
        {
          title: "Publish",
          body: "Content scheduled and posted at the right times on each platform.",
        },
        {
          title: "Engage",
          body: "Comments and messages answered, questions passed to your team.",
        },
        {
          title: "Review",
          body: "What worked, what didn't, and what changes next month.",
        },
      ],
      note: "The review at the end of each month feeds straight into the next month's plan.",
    },
    distinction: {
      heading: "Management or marketing?",
      body: "People often use the two terms interchangeably. On our side they are separate services, because the work, the budget and the way we measure them are different.",
      compareSlug: "social-media-marketing",
      thisPoints: [
        "Organic posting on your own profiles",
        "No ad budget needed",
        "Builds consistency, trust and community over time",
        "Measured in reach, engagement and audience growth",
      ],
      otherPoints: [
        "Paid campaigns on Meta (Instagram and Facebook)",
        "Needs an ad budget, paid to Meta",
        "Reaches new, targeted people quickly",
        "Measured in leads, enquiries and cost per result",
      ],
    },
    tools: [
      "Meta Business Suite",
      "Instagram",
      "Facebook",
      "Canva",
      "Hootsuite",
      "Buffer",
    ],
    related: [
      {
        slug: "social-media-marketing",
        reason:
          "Paid campaigns put your best organic content in front of new, targeted audiences.",
      },
      {
        slug: "graphic-designing",
        reason: "A clear visual system keeps every post recognisably yours.",
      },
      {
        slug: "video-editing",
        reason:
          "Reels and short videos are often the most watched content on a profile.",
      },
    ],
    faqs: [
      {
        question: "Which platforms do you manage?",
        answer:
          "Mostly Instagram and Facebook, plus LinkedIn and others where your customers actually spend time. We recommend platforms during the audit rather than spreading your brand thin across all of them.",
      },
      {
        question: "Do we see the content before it goes live?",
        answer:
          "Yes. The monthly calendar and the content are shared with you for approval before publishing.",
      },
      {
        question: "Does this include running ads?",
        answer:
          "No. Paid campaigns are our Social Media Marketing service and need a separate ad budget. Many clients run both, with organic content and ads planned together.",
      },
      {
        question: "Will you reply to comments and messages?",
        answer:
          "Yes, within the scope and hours we agree. General questions get a reply from us, and anything about orders, pricing or service is passed straight to your team.",
      },
      {
        question: "How do we know it's working?",
        answer:
          "You get a monthly report covering reach, engagement and follower trends, with notes on which content performed and what we'll change next.",
      },
    ],
    seo: {
      title: "Social Media Management Services - My Digital Savvy",
      description:
        "Organic social media management: content calendars, design, publishing, community replies and monthly reporting for Instagram, Facebook and LinkedIn.",
    },
  },

  /* ── 03 ─────────────────────────────────────────────────────────── */
  "social-media-marketing": {
    slug: "social-media-marketing",
    title: "Social Media Marketing",
    category: "Paid social",
    headline: "Paid social campaigns built around enquiries, not likes",
    intro:
      "We plan, build and run paid campaigns on Instagram and Facebook through Meta Ads: the right audience, a clear objective, creative worth stopping for, and weekly optimisation based on what the numbers show.",
    challenge: {
      heading: "Boosting posts is not a campaign",
      body: [
        "Pressing “Boost” gets a post seen, but rarely by the right people or for the right goal. Without a clear objective, audience and tracking, ad spend turns into reach that never becomes a call, a message or a sale.",
        "Paid social works when every part is connected: who you target, what you show them, where you send them and how you measure what happened next.",
      ],
      signs: [
        "You boost posts but can't tell what they brought in",
        "Leads arrive, but most aren't a good fit",
        "The same ad has been running for months",
        "Nobody checks which audience or creative is working",
        "There is no tracking on your website or lead forms",
      ],
    },
    approach: {
      heading: "How our paid social works",
      intro:
        "Every campaign starts with one business goal and a way to measure it. Everything else, from audience to creative, is built around that.",
      pillars: [
        {
          title: "Objective and tracking first",
          body: "We agree what counts as a result (a lead, a WhatsApp message, a visit) and set up the tracking to see it before spending.",
        },
        {
          title: "Audience and structure",
          body: "Campaigns organised around interests, locations, lookalikes and retargeting audiences, so each budget has one job.",
        },
        {
          title: "Creative testing",
          body: "Several images, videos and messages tested against each other, then budget shifted towards what actually performs.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Paid social strategy",
          body: "Objectives, audiences, budget split and messaging, planned before any ad goes live.",
        },
        {
          title: "Meta Ads campaign setup",
          body: "Campaigns, ad sets and ads built in Meta Ads Manager for Instagram and Facebook placements.",
        },
        {
          title: "Audience targeting",
          body: "Location, interest and behaviour targeting, plus custom and lookalike audiences where they fit.",
        },
        {
          title: "Lead generation campaigns",
          body: "Instant forms, WhatsApp or website lead campaigns set up for the enquiry route that suits your business.",
        },
        {
          title: "Retargeting",
          body: "Ads for people who already visited your site, watched your videos or engaged with your profile, where the audience size allows.",
        },
        {
          title: "Ad creative and copy",
          body: "Static and video ad creative, headlines and copy, made with our design and video team.",
        },
        {
          title: "Monitoring and optimisation",
          body: "Weekly checks on cost, results and creative fatigue, with budget moved to what is working.",
        },
        {
          title: "Performance reporting",
          body: "What we spent, what came back and what changes next, in plain language.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Businesses that need enquiries now",
          body: "Academies before admissions, builders launching a project, hotels filling a season.",
        },
        {
          title: "Visual, local offers",
          body: "Jewellery, real estate, hospitality and retail, where a strong image or video does the selling.",
        },
        {
          title: "Teams with an ad budget",
          body: "Businesses ready to invest a set monthly budget in Meta and wanting it managed properly.",
        },
        {
          title: "Brands that boost but don't track",
          body: "Businesses already spending on boosts who want to know what that spend achieves.",
        },
      ],
    },
    process: {
      heading: "Test, read, adjust",
      intro:
        "Paid social improves through repetition. Each round of testing tells us where the next rupee should go.",
      shape: "sprint",
      steps: [
        {
          title: "Set the goal and tracking",
          body: "One objective, a target audience, and tracking on forms, WhatsApp clicks or website actions.",
          when: "Before launch",
        },
        {
          title: "Build and launch",
          body: "Campaign structure, audiences and several creative variations go live together.",
          when: "Launch",
        },
        {
          title: "Read the results",
          body: "Cost per result, lead quality and creative performance checked against the goal.",
          when: "Weekly",
        },
        {
          title: "Adjust and scale",
          body: "Weak ads and audiences paused, strong ones given more budget, new creative tested.",
          when: "Ongoing",
        },
      ],
      note: "Reading and adjusting repeats for as long as the campaign runs. Creative is refreshed when it tires, not on a fixed calendar.",
    },
    distinction: {
      heading: "Marketing or management?",
      body: "Social Media Marketing is our paid service. It works best alongside an active organic presence, but the two are planned, budgeted and measured differently.",
      compareSlug: "social-media-management",
      thisPoints: [
        "Paid campaigns through Meta Ads",
        "Ad budget paid directly to Meta",
        "Reaches new, targeted audiences quickly",
        "Measured in leads, enquiries and cost per result",
      ],
      otherPoints: [
        "Organic posts on your own profiles",
        "No ad budget needed",
        "Builds consistency and community over time",
        "Measured in reach, engagement and audience growth",
      ],
    },
    tools: [
      "Meta Ads Manager",
      "Meta Business Suite",
      "Instagram Insights",
      "Facebook Insights",
    ],
    related: [
      {
        slug: "social-media-management",
        reason:
          "An active, consistent profile gives the people your ads reach a reason to trust you.",
      },
      {
        slug: "graphic-designing",
        reason:
          "Ad performance depends heavily on creative that stops the scroll.",
      },
      {
        slug: "website-development",
        reason:
          "A fast, focused landing page turns paid clicks into enquiries.",
      },
    ],
    faqs: [
      {
        question: "How much should we spend on ads?",
        answer:
          "It depends on your goal, your location and how competitive your market is. After the audit we recommend a starting budget and explain why. The ad budget is paid directly to Meta and is separate from our management fee.",
      },
      {
        question: "Can you guarantee a number of leads?",
        answer:
          "No. Results depend on your offer, market, budget and creative, and Meta's auction changes constantly. We set clear targets together, report honestly against them and keep improving the campaigns.",
      },
      {
        question: "Who makes the ads?",
        answer:
          "Our own design and video team, working from your brand and offer. If you have photos or footage of your products or premises, they usually make the strongest ads.",
      },
      {
        question: "Where do the leads go?",
        answer:
          "Wherever suits your business: Meta instant forms, a WhatsApp chat or your website. We set up tracking so every lead can be counted and followed up quickly.",
      },
      {
        question: "Do we still need organic posting?",
        answer:
          "It helps. People who see an ad usually check your profile next, and an active, credible profile makes them more likely to enquire.",
      },
    ],
    seo: {
      title: "Social Media Marketing & Meta Ads - My Digital Savvy",
      description:
        "Paid social media marketing on Instagram and Facebook: Meta Ads strategy, audience targeting, creative testing, lead campaigns and weekly optimisation.",
    },
  },

  /* ── 04 ─────────────────────────────────────────────────────────── */
  "search-engine-optimization": {
    slug: "search-engine-optimization",
    title: "Search Engine Optimization",
    category: "Organic search",
    headline: "Search visibility that keeps working month after month",
    intro:
      "SEO makes your website easier for Google to understand and more useful for the people searching. We fix the technical foundations, improve your pages and build content around what your customers actually search, then measure what changes.",
    challenge: {
      heading: "A good website can still be invisible",
      body: [
        "A website that looks great but doesn't appear for the searches your customers make is a brochure nobody picks up. Paid ads stop the moment you stop paying; organic visibility keeps bringing visitors once it is earned.",
        "The obstacles are usually a mix: technical issues that stop Google crawling pages properly, pages that don't target any real search, thin content, weak internal linking and a site structure that grew without a plan.",
      ],
      signs: [
        "Your site rarely shows up for the services you offer",
        "Organic traffic has been flat or falling",
        "Pages load slowly, especially on mobile",
        "You don't know which keywords bring visitors today",
        "Competitors with weaker businesses outrank you",
      ],
    },
    approach: {
      heading: "How our SEO works",
      intro:
        "SEO is three connected layers. Skipping one usually undermines the other two.",
      pillars: [
        {
          title: "Technical",
          body: "Crawling, indexing, site speed, mobile usability, structured data and site architecture, so Google can read every important page.",
        },
        {
          title: "On-page and content",
          body: "Keyword research, page titles, headings, copy and new content planned around real search intent, with internal links connecting it.",
        },
        {
          title: "Authority",
          body: "Quality backlinks and mentions from relevant sites, earned steadily rather than bought in bulk.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Technical SEO audit",
          body: "Crawl errors, indexing, speed, mobile issues and structured data checked and prioritised.",
        },
        {
          title: "Keyword research",
          body: "The searches that matter for your business, grouped by intent and matched to the right pages.",
        },
        {
          title: "On-page optimisation",
          body: "Titles, meta descriptions, headings, copy and images improved page by page.",
        },
        {
          title: "Website architecture",
          body: "A clear page structure, so every service and topic has one strong page instead of several weak ones.",
        },
        {
          title: "Internal linking",
          body: "Links between related pages that help visitors and spread ranking strength through the site.",
        },
        {
          title: "Content strategy and creation",
          body: "New pages and articles planned around questions your customers search for.",
        },
        {
          title: "Off-page SEO",
          body: "Quality backlinks and listings from relevant, trustworthy sites.",
        },
        {
          title: "Monitoring and reporting",
          body: "Rankings, organic traffic and enquiries tracked in Search Console and Analytics, reported monthly.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Businesses with a website that underperforms",
          body: "A site exists but brings in few visitors or enquiries from Google.",
        },
        {
          title: "Businesses selling beyond their city",
          body: "Brands reaching customers across Maharashtra, India or online, not only nearby.",
        },
        {
          title: "Businesses tired of paying for every click",
          body: "Teams that want a steady source of traffic alongside or instead of ads.",
        },
        {
          title: "New or rebuilt websites",
          body: "Sites that need the right structure and content from the start.",
        },
      ],
    },
    process: {
      heading: "From audit to monthly growth",
      intro:
        "The first months fix and build. After that, SEO becomes a steady monthly cycle of content, improvements and measurement.",
      shape: "sequence",
      steps: [
        {
          title: "Plan requirements and audit",
          body: "Your goals, your market and a full technical and content audit of the website.",
          when: "Start",
        },
        {
          title: "Keyword research",
          body: "Searches grouped by intent and mapped to existing pages or new ones.",
          when: "Start",
        },
        {
          title: "Technical and on-page fixes",
          body: "The issues holding pages back are fixed in priority order.",
          when: "Early months",
        },
        {
          title: "Content and internal links",
          body: "New and improved pages published and linked into the site structure.",
          when: "Ongoing",
        },
        {
          title: "Authority building",
          body: "Relevant backlinks and listings added steadily.",
          when: "Ongoing",
        },
        {
          title: "Measure and report",
          body: "Rankings, traffic and enquiries reviewed, next month's priorities set.",
          when: "Monthly",
        },
      ],
      note: "SEO builds over months. Early fixes can show sooner, but lasting gains come from consistent monthly work.",
    },
    distinction: {
      heading: "SEO or SEM?",
      body: "Both get you onto Google's results page. SEO earns a place in the free results over time; SEM pays for a place at the top now. Many businesses use ads for speed while SEO builds.",
      compareSlug: "search-engine-marketing",
      thisPoints: [
        "Free, organic listings",
        "Builds over months",
        "Traffic continues without paying per click",
        "Strengthens your website itself",
      ],
      otherPoints: [
        "Paid Google Ads placements",
        "Can start as soon as campaigns are approved",
        "Traffic stops when spend stops",
        "Precise control over keywords and budget",
      ],
    },
    tools: [
      "Google Search Console",
      "Google Analytics",
      "Google Keyword Planner",
      "SEMrush",
      "Ahrefs",
    ],
    related: [
      {
        slug: "local-seo-gmb-optimization",
        reason:
          "If you serve customers in one city, map visibility matters as much as website rankings.",
      },
      {
        slug: "website-development",
        reason:
          "A fast, well-structured site gives SEO a stronger foundation to build on.",
      },
      {
        slug: "search-engine-marketing",
        reason:
          "Google Ads can bring in traffic for important keywords while organic rankings grow.",
      },
    ],
    faqs: [
      {
        question: "How long does SEO take to show results?",
        answer:
          "It varies with your website's current state, your competition and how much content is needed. Technical fixes can help fairly quickly, but meaningful, lasting growth usually takes several months of consistent work. We'd rather set that expectation honestly than promise a shortcut.",
      },
      {
        question: "Can you guarantee a number one ranking?",
        answer:
          "No. Google controls its rankings and changes them often. Anyone promising a guaranteed position is guessing or using tactics that can get a site penalised. We focus on the work that steadily improves visibility.",
      },
      {
        question: "Do you write the content too?",
        answer:
          "Yes. Content strategy and creation are part of the service: service pages, articles and updates written around what your customers search for.",
      },
      {
        question: "Is this different from Local SEO?",
        answer:
          "Yes. SEO focuses on your website's organic rankings. Local SEO focuses on Google Maps and your Google Business Profile. Businesses serving one city often need both.",
      },
      {
        question: "What access do you need?",
        answer:
          "Access to your website's admin, Google Search Console and Google Analytics. If those aren't set up yet, we set them up first.",
      },
    ],
    seo: {
      title: "Search Engine Optimization (SEO) Services - My Digital Savvy",
      description:
        "SEO services covering technical SEO, keyword research, on-page optimisation, content, internal linking and monthly reporting, built for lasting organic visibility.",
    },
  },

  /* ── 05 ─────────────────────────────────────────────────────────── */
  "search-engine-marketing": {
    slug: "search-engine-marketing",
    title: "Search Engine Marketing",
    category: "Paid search",
    headline: "Reach people at the moment they search for what you offer",
    intro:
      "Search engine marketing puts your business at the top of Google when someone is actively looking for your service. We plan, build and manage Google Ads campaigns with tight budget control, proper conversion tracking and clear monthly reporting.",
    challenge: {
      heading: "Google Ads can burn a budget quietly",
      body: [
        "Google Ads looks simple to set up, which is exactly why so much budget is wasted. Broad keywords, no negative keywords and no conversion tracking mean you pay for clicks from people who were never going to buy.",
        "Done well, it is one of the most direct ways to win customers: the searcher has already told Google what they want. The work is in matching that intent precisely and measuring what each rupee brings back.",
      ],
      signs: [
        "Clicks are coming in, but enquiries aren't",
        "You can't see which keywords produce leads",
        "Your ads show for searches unrelated to your business",
        "Cost per click keeps rising without explanation",
        "Ads send people to your homepage instead of a relevant page",
      ],
    },
    approach: {
      heading: "How our Google Ads management works",
      intro:
        "We build campaigns around search intent, then let real conversion data, not guesswork, decide where budget goes.",
      pillars: [
        {
          title: "Intent research",
          body: "Keywords grouped by what the searcher wants, with negative keywords that filter out irrelevant searches before they cost you.",
        },
        {
          title: "Tracking before spending",
          body: "Calls, form submissions and other conversions tracked through Google Ads, Analytics and Tag Manager from day one.",
        },
        {
          title: "Continuous optimisation",
          body: "Search terms, bids, ad copy and budgets reviewed regularly and adjusted towards the campaigns that convert.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Google Ads strategy",
          body: "Which campaign types, locations, schedules and budgets fit your goals.",
        },
        {
          title: "Keyword and intent research",
          body: "Search terms researched, grouped by intent and filtered with negative keywords.",
        },
        {
          title: "Campaign setup",
          body: "Search campaigns, plus Display, YouTube and remarketing campaigns where they suit the goal.",
        },
        {
          title: "Ad copy development",
          body: "Headlines, descriptions and assets written to match each keyword group and landing page.",
        },
        {
          title: "Conversion tracking",
          body: "Calls, forms and key actions tracked with Google Tag Manager and Analytics.",
        },
        {
          title: "Landing page guidance",
          body: "Recommendations so the page each ad sends people to matches the ad's promise.",
        },
        {
          title: "Budget and bid optimisation",
          body: "Spend shifted towards what converts, with waste cut as soon as we see it.",
        },
        {
          title: "Monthly reporting",
          body: "Spend, conversions and cost per result, explained clearly.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Businesses people search for",
          body: "Services with clear search demand, like coaching, real estate, clinics, hotels and local trades.",
        },
        {
          title: "Businesses that need results soon",
          body: "Teams that can't wait months for organic rankings to build.",
        },
        {
          title: "Advertisers wasting spend",
          body: "Anyone already running Google Ads without clear tracking or regular optimisation.",
        },
        {
          title: "Seasonal or launch campaigns",
          body: "Admissions, project launches, sales and peak seasons that need visibility on specific dates.",
        },
      ],
    },
    process: {
      heading: "Test, read, adjust",
      intro:
        "Google Ads rewards steady attention. Search terms and conversion data show what to keep, cut and expand.",
      shape: "sprint",
      steps: [
        {
          title: "Research and tracking",
          body: "Keywords, negatives, locations and conversion tracking set up before launch.",
          when: "Before launch",
        },
        {
          title: "Build and launch",
          body: "Tightly themed campaigns and ad groups go live with ad copy matched to each.",
          when: "Launch",
        },
        {
          title: "Review search terms",
          body: "Real searches checked, irrelevant ones excluded, promising ones added.",
          when: "Weekly",
        },
        {
          title: "Optimise budget",
          body: "Bids, budgets and ads adjusted towards the campaigns that convert.",
          when: "Ongoing",
        },
      ],
      note: "Review and optimisation continue for as long as the campaigns run, with a full report every month.",
    },
    distinction: {
      heading: "SEM or SEO?",
      body: "SEM buys a position on Google now; SEO earns one over time. They work well together: ads can show you which keywords convert, and SEO can lower how much you rely on ads.",
      compareSlug: "search-engine-optimization",
      thisPoints: [
        "Paid Google Ads placements",
        "Can start as soon as campaigns are approved",
        "Stops when the budget stops",
        "Exact control over keywords, locations and spend",
      ],
      otherPoints: [
        "Free, organic listings",
        "Builds over months",
        "Keeps bringing traffic without paying per click",
        "Strengthens the website itself",
      ],
    },
    tools: [
      "Google Ads",
      "Google Keyword Planner",
      "Google Analytics",
      "Google Tag Manager",
      "SEMrush",
      "Ahrefs",
    ],
    related: [
      {
        slug: "search-engine-optimization",
        reason:
          "Organic rankings reduce how much you depend on paid clicks over time.",
      },
      {
        slug: "website-development",
        reason:
          "Focused, fast landing pages turn more paid clicks into enquiries.",
      },
      {
        slug: "local-seo-gmb-optimization",
        reason:
          "Local businesses win more when ads and their map listing work together.",
      },
    ],
    faqs: [
      {
        question: "How much budget do we need?",
        answer:
          "It depends on how competitive your keywords are and how many locations you target. After the audit we recommend a realistic starting budget. Ad spend is paid directly to Google and is separate from our management fee.",
      },
      {
        question: "How quickly can ads start running?",
        answer:
          "Once research, tracking and campaign setup are done and Google approves the ads, they can start showing. How quickly they bring enquiries depends on your market and budget, so we don't promise a date for results.",
      },
      {
        question: "Can you guarantee leads or a return?",
        answer:
          "No. We control the setup, targeting and optimisation, but not the market, your competitors' bids or the final sale. What we do guarantee is honest reporting of what your spend did.",
      },
      {
        question: "Do you run Display and YouTube ads too?",
        answer:
          "Yes, where they suit the goal. Search campaigns usually come first because they reach people already looking; Display, YouTube and remarketing are added when they make sense.",
      },
      {
        question: "What's the difference between SEM and SEO?",
        answer:
          "SEM is paid placement in Google's results through Google Ads. SEO improves your free, organic rankings over time. Many businesses use both.",
      },
    ],
    seo: {
      title:
        "Search Engine Marketing & Google Ads Management - My Digital Savvy",
      description:
        "Google Ads management: keyword and intent research, campaign setup, ad copy, conversion tracking, budget optimisation and clear monthly reporting.",
    },
  },

  /* ── 06 ─────────────────────────────────────────────────────────── */
  "graphic-designing": {
    slug: "graphic-designing",
    title: "Graphic Designing",
    category: "Creative",
    headline: "Design that makes every channel look like one brand",
    intro:
      "From brand identity to social posts, ad creatives and print, we design visuals that are sharp, on-brand and adapted properly for every place your customers see you.",
    challenge: {
      heading: "Inconsistent visuals make a brand forgettable",
      body: [
        "Customers meet your brand in many places: an Instagram post, an ad, a brochure, a signboard, your website. When each one looks different, the brand never builds recognition, and good offers get overlooked.",
        "The fix isn't more design, it's a consistent visual language applied with care to every format, so people recognise you before they read a word.",
      ],
      signs: [
        "Your posts, ads and print materials don't look related",
        "Designs are made in a rush by whoever is free",
        "Ads use the same tired template every time",
        "Your logo or brand colours vary from file to file",
        "Creative doesn't adapt well to different sizes and platforms",
      ],
    },
    approach: {
      heading: "How we design",
      intro:
        "Good design starts with the brand and the message, not the template. We work from both to every format you need.",
      pillars: [
        {
          title: "Brand first",
          body: "Colours, typography, logo use and tone defined or respected, so every design belongs to the same family.",
        },
        {
          title: "Message clarity",
          body: "One clear idea per design, with a visual hierarchy that tells people where to look first.",
        },
        {
          title: "Built for each format",
          body: "Every design adapted to the size and context of each platform, print or screen.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Brand identity assets",
          body: "Logo design, colour palettes, typography and brand guidelines to keep everything consistent.",
        },
        {
          title: "Social media creatives",
          body: "Posts, carousels, stories and highlight covers designed for your feeds.",
        },
        {
          title: "Advertising creatives",
          body: "Static ad designs for Meta and Google campaigns, made in variations for testing.",
        },
        {
          title: "Campaign and promotional graphics",
          body: "Offer, festival, launch and event creatives that share one campaign look.",
        },
        {
          title: "Print and business collateral",
          body: "Brochures, flyers, standees, visiting cards and corporate materials.",
        },
        {
          title: "Website and UI graphics",
          body: "Banners, section graphics and visuals for your website and landing pages.",
        },
        {
          title: "YouTube thumbnails",
          body: "Thumbnails designed to be clear and clickable at small sizes.",
        },
        {
          title: "Infographics",
          body: "Information and data turned into visuals that are easy to scan and share.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "New businesses",
          body: "Brands that need an identity and starter set of designs that look established.",
        },
        {
          title: "Growing brands",
          body: "Businesses whose visuals have drifted and need one consistent system.",
        },
        {
          title: "Teams running campaigns",
          body: "Businesses that need regular creatives for social media, ads and offers.",
        },
        {
          title: "Businesses with print needs",
          body: "Showrooms, academies, hotels and builders who still rely on brochures and on-site materials.",
        },
      ],
    },
    process: {
      heading: "From brief to final files",
      intro:
        "Design moves through clear stages, with your input at the points where it matters most.",
      shape: "pipeline",
      steps: [
        {
          title: "Brief",
          body: "Goal, audience, message, formats and deadline agreed.",
          you: "Share your brand files, references and the message.",
        },
        {
          title: "Direction",
          body: "Concepts and drafts created around your brand and the brief.",
          you: "Pick the direction that feels right.",
        },
        {
          title: "Design and refine",
          body: "The chosen direction refined for typography, layout and colour.",
          you: "Give clear, consolidated feedback.",
        },
        {
          title: "Adapt and deliver",
          body: "Final designs sized for every platform and print, delivered in the right formats.",
          you: "Approve and publish.",
        },
      ],
      note: "Revision rounds are agreed in the brief, so feedback stays focused and timelines stay clear.",
    },
    tools: [
      "Adobe Photoshop",
      "Adobe Illustrator",
      "Adobe XD",
      "Figma",
      "CorelDRAW",
      "Canva",
    ],
    related: [
      {
        slug: "social-media-management",
        reason: "Your design system shows up in every post we publish.",
      },
      {
        slug: "social-media-marketing",
        reason: "Ad creative is often what decides whether a campaign works.",
      },
      {
        slug: "video-editing",
        reason:
          "Motion and still design that share one look make the brand recognisable.",
      },
    ],
    faqs: [
      {
        question: "Can you work with our existing brand guidelines?",
        answer:
          "Yes. If you already have a logo, colours and fonts, we design within them. If you don't, we can create brand identity assets first.",
      },
      {
        question: "Do you design for print?",
        answer:
          "Yes: brochures, flyers, standees, visiting cards and other business materials, prepared as print-ready files.",
      },
      {
        question: "How many revisions do we get?",
        answer:
          "Revision rounds are agreed in the brief before work starts, so both sides know what to expect.",
      },
      {
        question: "What file formats will we receive?",
        answer:
          "The formats each use needs: web-ready images for social and websites, and print-ready files for printers. Ask for any specific format in the brief.",
      },
      {
        question: "Where can we see your design work?",
        answer:
          "Our portfolio site shows work across our services. We're also happy to walk you through relevant examples on a call.",
      },
    ],
    seo: {
      title: "Graphic Designing Services - My Digital Savvy",
      description:
        "Graphic design for brand identity, social media, ads, campaigns, print and websites: consistent, on-brand visuals adapted for every platform.",
    },
  },

  /* ── 07 ─────────────────────────────────────────────────────────── */
  "website-development": {
    slug: "website-development",
    title: "Website Development",
    category: "Web",
    headline:
      "A fast, mobile-first website built to turn visits into enquiries",
    intro:
      "We design and build business websites on WordPress and Elementor, and online stores on WooCommerce or Shopify: fast, responsive, structured for search and tracked from the day they go live.",
    challenge: {
      heading: "Your website is where every channel sends people",
      body: [
        "Your ads, Google profile and social posts all point to one place. If the website is slow, hard to use on a phone or unclear about what to do next, every channel underperforms, however good it is.",
        "A business website doesn't need to be complicated. It needs to load fast, explain clearly, look credible and make enquiring easy, with tracking so you can see what it brings in.",
      ],
      signs: [
        "The site is slow, especially on mobile data",
        "It looks outdated next to your competitors",
        "Visitors can't quickly see how to call, message or enquire",
        "You can't update text or images without help",
        "There's no way to tell how many enquiries the site produces",
      ],
    },
    approach: {
      heading: "How we build websites",
      intro:
        "We plan the site around what visitors need to do, then build it on a platform your team can manage.",
      pillars: [
        {
          title: "Structure that converts",
          body: "Pages planned around your services and customer questions, with clear calls to action on every page.",
        },
        {
          title: "Fast and mobile-first",
          body: "Responsive layouts designed for phones first, with images and code optimised for speed.",
        },
        {
          title: "Ready for search and tracking",
          body: "SEO-friendly page structure, clean headings and analytics tracking in place before launch.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Business websites",
          body: "Custom-designed websites for service businesses, built on WordPress.",
        },
        {
          title: "WordPress and Elementor builds",
          body: "Sites built so your team can edit text and images from the WordPress dashboard.",
        },
        {
          title: "E-commerce stores",
          body: "Online stores on WooCommerce or Shopify, depending on your products and needs.",
        },
        {
          title: "Landing pages",
          body: "Focused pages for ad campaigns, launches and offers.",
        },
        {
          title: "Responsive design",
          body: "Layouts that work properly on phones, tablets and desktops.",
        },
        {
          title: "Speed and performance optimisation",
          body: "Image optimisation, caching and clean builds for faster loading.",
        },
        {
          title: "SEO-friendly structure and tracking",
          body: "Search-ready page structure plus analytics and conversion tracking set up before launch.",
        },
        {
          title: "Security, maintenance and updates",
          body: "SSL, backups, updates and ongoing changes to keep the site secure and current.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Businesses with an outdated site",
          body: "Websites that are slow, hard to update or no longer reflect the business.",
        },
        {
          title: "Businesses without a website",
          body: "Brands relying only on social media that need a credible home online.",
        },
        {
          title: "Businesses running ads",
          body: "Teams that need landing pages that turn paid clicks into enquiries.",
        },
        {
          title: "Retailers going online",
          body: "Shops and brands ready to sell through their own online store.",
        },
      ],
    },
    process: {
      heading: "From plan to launch, and after",
      intro:
        "Websites are built in stages, with your review at each milestone so the final site holds no surprises.",
      shape: "pipeline",
      steps: [
        {
          title: "Discovery and sitemap",
          body: "Goals, audience, pages and functionality planned, with a clear sitemap.",
          you: "Share your goals, content and examples you like.",
        },
        {
          title: "Design",
          body: "Page layouts designed for mobile and desktop in your brand style.",
          you: "Review and approve the design direction.",
        },
        {
          title: "Build",
          body: "The site developed on WordPress, WooCommerce or Shopify with speed in mind.",
          you: "Provide final text, images and product details.",
        },
        {
          title: "Tracking and testing",
          body: "Analytics, conversion tracking, forms and devices tested before launch.",
          you: "Test the site and send any last changes.",
        },
        {
          title: "Launch and care",
          body: "The site goes live, followed by maintenance and updates if you choose them.",
          you: "Start sending your customers to it.",
        },
      ],
      note: "Nothing goes live until tracking is working, so you can measure the site from its first day.",
    },
    tools: ["WordPress", "Elementor", "WooCommerce", "Shopify", "SEMrush"],
    related: [
      {
        slug: "search-engine-optimization",
        reason: "SEO brings ongoing organic traffic to the site we build.",
      },
      {
        slug: "search-engine-marketing",
        reason:
          "Google Ads and focused landing pages work best when planned together.",
      },
      {
        slug: "graphic-designing",
        reason:
          "Strong brand visuals make a new website look established from day one.",
      },
    ],
    faqs: [
      {
        question: "Which platform will our website be built on?",
        answer:
          "Most business websites we build use WordPress with Elementor. For online stores we use WooCommerce or Shopify, depending on your products and how you want to manage them.",
      },
      {
        question: "Will we be able to update the website ourselves?",
        answer:
          "Yes. WordPress lets your team edit text, images and pages from a dashboard. Larger changes can be handled by us as part of maintenance.",
      },
      {
        question: "Will the website work well on mobile?",
        answer:
          "Yes. We design mobile-first and test on phones, tablets and desktops before launch.",
      },
      {
        question: "Does a new website include SEO?",
        answer:
          "Every site is built with an SEO-friendly structure: clean headings, page titles, fast loading and analytics. Ongoing SEO, like content and link building, is a separate service.",
      },
      {
        question: "Do you maintain websites after launch?",
        answer:
          "Yes. We offer maintenance and updates covering security, backups, plugin updates and content changes.",
      },
    ],
    seo: {
      title: "Website Development Services - My Digital Savvy",
      description:
        "Website development on WordPress and Elementor, plus WooCommerce and Shopify stores: fast, mobile-first, SEO-friendly and tracked from launch.",
    },
  },

  /* ── 08 ─────────────────────────────────────────────────────────── */
  "video-editing": {
    slug: "video-editing",
    title: "Video Editing",
    category: "Video",
    headline: "Edits that hold attention from the first second to the last",
    intro:
      "Short-form reels, YouTube videos, promotional films and ad creatives, edited for the platform they're going on and matched to your brand's tone. You bring the footage; we shape it into something people watch.",
    challenge: {
      heading: "Good footage still needs a good edit",
      body: [
        "People decide in the first few seconds whether to keep watching. Raw footage, slow openings, missing captions and a format that doesn't fit the platform lose viewers before your message arrives.",
        "Editing is where pacing, story, sound, colour and text come together. It's also where one shoot becomes many pieces of content for different platforms.",
      ],
      signs: [
        "You have footage sitting unused on phones and drives",
        "Videos lose viewers in the first few seconds",
        "The same video is posted unchanged on every platform",
        "Most people watch without sound, but your videos have no captions",
        "Editing takes your team far longer than it should",
      ],
    },
    approach: {
      heading: "How we edit",
      intro:
        "Each edit is built for where it will be watched, with a clear hook, a clear message and a clean finish.",
      pillars: [
        {
          title: "Hook and pacing",
          body: "Strong openings and tight pacing that keep viewers watching to the end.",
        },
        {
          title: "Brand and polish",
          body: "Colour grading, sound, typography overlays and motion graphics matched to your brand.",
        },
        {
          title: "Platform-ready",
          body: "Vertical, horizontal and square versions, captioned and exported for each platform.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Short-form editing",
          body: "Instagram Reels, YouTube Shorts and other vertical videos edited for fast-scrolling feeds.",
        },
        {
          title: "YouTube video editing",
          body: "Long-form videos edited for structure, pacing and viewer retention.",
        },
        {
          title: "Promotional and corporate videos",
          body: "Brand films, launches, testimonials and business explainers.",
        },
        {
          title: "Ad creatives",
          body: "Video ads cut in variations for testing on Meta and YouTube.",
        },
        {
          title: "UGC and social edits",
          body: "Creator-style and user-generated footage edited into native-feeling social content.",
        },
        {
          title: "Event edits",
          body: "Event and on-location footage edited into highlights and social clips.",
        },
        {
          title: "Captions and on-screen text",
          body: "Captions, titles and typography overlays styled to your brand.",
        },
        {
          title: "Motion graphics and colour grading",
          body: "Animated text and graphics, plus colour correction for a consistent look.",
        },
        {
          title: "Platform formatting and repurposing",
          body: "One video adapted into versions for Reels, YouTube, ads and more.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Brands posting video regularly",
          body: "Businesses that need a steady flow of reels and short-form content.",
        },
        {
          title: "Creators and educators",
          body: "Coaches, academies and experts publishing YouTube videos.",
        },
        {
          title: "Businesses running video ads",
          body: "Teams that need ad cuts in several variations for testing.",
        },
        {
          title: "Businesses with unused footage",
          body: "Events, shoots and recordings that have never been turned into content.",
        },
      ],
    },
    process: {
      heading: "From footage to final export",
      intro:
        "Editing runs as a production line, with one clear feedback point so videos move quickly without endless back-and-forth.",
      shape: "pipeline",
      steps: [
        {
          title: "Brief and footage",
          body: "Purpose, platform, length, tone and references agreed.",
          you: "Share the footage, logo, fonts and any must-have points.",
        },
        {
          title: "First cut",
          body: "Story, pacing and structure assembled into a rough cut.",
          you: "Review the flow and message.",
        },
        {
          title: "Feedback round",
          body: "Changes made from your consolidated feedback.",
          you: "Send all changes together in one list.",
        },
        {
          title: "Polish",
          body: "Colour, sound, captions, graphics and music finished.",
        },
        {
          title: "Export",
          body: "Final versions delivered in the right formats for each platform.",
          you: "Publish, or hand over to us to schedule.",
        },
      ],
      note: "Revision rounds are agreed upfront, so every video has a clear path to done.",
    },
    distinction: {
      heading: "Video editing or YouTube management?",
      body: "Video editing is the craft applied to each video. YouTube management is the strategy and operation of a whole channel. Many channels use both, but they solve different problems.",
      compareSlug: "youtube-management",
      thisPoints: [
        "Focused on individual videos",
        "Pacing, story, captions, colour and sound",
        "For any platform: Reels, ads, YouTube, websites",
        "Delivered as finished video files",
      ],
      otherPoints: [
        "Focused on the whole channel",
        "Topics, titles, thumbnails, SEO and schedule",
        "Specific to YouTube",
        "Measured in channel growth and watch time",
      ],
    },
    tools: [
      "Adobe Premiere Pro",
      "After Effects",
      "Final Cut Pro",
      "CapCut Pro",
    ],
    related: [
      {
        slug: "youtube-management",
        reason: "Strong edits perform best inside a channel with a clear plan.",
      },
      {
        slug: "social-media-management",
        reason:
          "Reels and short videos keep your profiles active and engaging.",
      },
      {
        slug: "social-media-marketing",
        reason: "Video ads usually need several cuts to test what works.",
      },
    ],
    faqs: [
      {
        question: "Do you shoot the footage too?",
        answer:
          "This service is editing: you share the footage and we turn it into finished videos. If you need help with filming, mention it on your audit call and we'll talk through options.",
      },
      {
        question: "Which formats do you deliver?",
        answer:
          "Whatever the platform needs: vertical 9:16 for Reels and Shorts, horizontal 16:9 for YouTube and websites, and square or other sizes for ads.",
      },
      {
        question: "Do you add captions and subtitles?",
        answer:
          "Yes. Captions and on-screen text are part of most edits, especially for social media, where many people watch without sound.",
      },
      {
        question: "How many changes can we ask for?",
        answer:
          "Revision rounds are agreed before work starts. Sending feedback together in one list keeps things moving quickly.",
      },
      {
        question: "Can one video become several pieces of content?",
        answer:
          "Yes. A longer video or event recording can be repurposed into reels, short clips and ad versions for different platforms.",
      },
    ],
    seo: {
      title: "Video Editing Services: Reels, YouTube & Ads - My Digital Savvy",
      description:
        "Video editing for Instagram Reels, YouTube, promotional videos and ads: pacing, captions, motion graphics, colour grading and platform-ready exports.",
    },
  },

  /* ── 09 ─────────────────────────────────────────────────────────── */
  "youtube-management": {
    slug: "youtube-management",
    title: "YouTube Management",
    category: "YouTube",
    headline: "A YouTube channel with a plan behind every upload",
    intro:
      "We manage the strategy and day-to-day operation of your YouTube channel: what to make, how to title and package it, when to publish and what the analytics say to do next.",
    challenge: {
      heading: "Uploading regularly isn't the same as growing",
      body: [
        "Many channels publish good videos that few people find. Titles that nobody searches for, thumbnails that don't stand out, irregular uploads and no look at the analytics keep a channel stuck.",
        "YouTube is a search engine and a recommendation system. Growing on it takes topic research, strong packaging, consistency and steady adjustment based on what viewers actually watch.",
      ],
      signs: [
        "Views stay low even when the content is good",
        "Uploads happen whenever someone finds time",
        "Titles and thumbnails are decided at the last minute",
        "Nobody reviews watch time, click-through or traffic sources",
        "The channel's look and description are out of date",
      ],
    },
    approach: {
      heading: "How we manage YouTube channels",
      intro:
        "We treat the channel as one system: what you make, how it's packaged and what the numbers say all feed each other.",
      pillars: [
        {
          title: "Strategy and topics",
          body: "Topic and keyword research, so each video answers something your audience is looking for.",
        },
        {
          title: "Packaging",
          body: "Titles, descriptions, tags and thumbnail concepts planned to earn the click.",
        },
        {
          title: "Consistency and analysis",
          body: "A reliable publishing schedule and regular review of YouTube Studio data.",
        },
      ],
    },
    included: {
      heading: "What's included",
      items: [
        {
          title: "Channel audit and optimisation",
          body: "Channel name, banner, about section, playlists and settings reviewed and improved.",
        },
        {
          title: "Channel strategy",
          body: "Who the channel is for, what it covers and how it supports your business.",
        },
        {
          title: "Content planning",
          body: "A topic calendar built from keyword research and audience interest.",
        },
        {
          title: "YouTube SEO",
          body: "Titles, descriptions, tags and chapters written for search and discovery.",
        },
        {
          title: "Thumbnail planning and design",
          body: "Thumbnail concepts and designs that stay clear at small sizes.",
        },
        {
          title: "Publishing workflow",
          body: "Uploads, scheduling, end screens, cards and playlists managed consistently.",
        },
        {
          title: "Performance analysis",
          body: "Watch time, retention, click-through rate and traffic sources reviewed regularly.",
        },
        {
          title: "Audience growth strategy",
          body: "Engagement, community and cross-promotion ideas to grow your subscriber base.",
        },
      ],
    },
    audience: {
      heading: "Who it's for",
      items: [
        {
          title: "Educators and coaching academies",
          body: "Institutes and teachers using YouTube to reach and convert students.",
        },
        {
          title: "Experts and consultants",
          body: "Professionals building authority through useful videos.",
        },
        {
          title: "Brands with a stalled channel",
          body: "Channels that publish regularly but aren't growing.",
        },
        {
          title: "Businesses starting a channel",
          body: "Teams that want to start with the right setup and plan.",
        },
      ],
    },
    process: {
      heading: "A monthly channel cycle",
      intro:
        "Channel management runs in a loop. Every month's analytics shape the next month's topics and packaging.",
      shape: "cycle",
      steps: [
        {
          title: "Research topics",
          body: "Keywords, trends and audience questions turned into video ideas.",
        },
        {
          title: "Plan the calendar",
          body: "Topics scheduled into a realistic upload plan.",
        },
        {
          title: "Package",
          body: "Titles, descriptions and thumbnail concepts prepared.",
        },
        {
          title: "Publish",
          body: "Uploads, end screens, cards and playlists handled on schedule.",
        },
        {
          title: "Analyse",
          body: "Retention, click-through and traffic sources reviewed in YouTube Studio.",
        },
        {
          title: "Adjust",
          body: "What worked is repeated, what didn't is changed.",
        },
      ],
      note: "Analysis at the end of each month feeds straight into the next month's topics.",
    },
    distinction: {
      heading: "YouTube management or video editing?",
      body: "YouTube management runs the channel; video editing finishes the videos. You can use either on its own, or both together for a fully handled channel.",
      compareSlug: "video-editing",
      thisPoints: [
        "Focused on the whole channel",
        "Topics, titles, thumbnails, SEO and schedule",
        "Specific to YouTube",
        "Measured in channel growth and watch time",
      ],
      otherPoints: [
        "Focused on individual videos",
        "Pacing, story, captions, colour and sound",
        "For any platform, not only YouTube",
        "Delivered as finished video files",
      ],
    },
    tools: [
      "YouTube Studio",
      "TubeBuddy",
      "VidIQ",
      "Google Trends",
      "Google Keyword Planner",
      "SEMrush",
      "AnswerThePublic",
      "Canva",
    ],
    related: [
      {
        slug: "video-editing",
        reason: "Well-edited videos give a managed channel its best chance.",
      },
      {
        slug: "graphic-designing",
        reason: "Thumbnails and channel art are design work at heart.",
      },
      {
        slug: "search-engine-optimization",
        reason:
          "YouTube videos can also appear in Google search and support your website.",
      },
    ],
    faqs: [
      {
        question: "Do you edit the videos as well?",
        answer:
          "Editing is our separate Video Editing service. You can use YouTube management on its own with your own edits, or combine both for a fully handled channel.",
      },
      {
        question: "Can you guarantee subscribers or monetisation?",
        answer:
          "No. Growth depends on your content, your niche and how viewers respond, and YouTube sets its own monetisation rules. We focus on the parts that consistently help: topics, packaging, consistency and learning from the data.",
      },
      {
        question: "What access do you need?",
        answer:
          "Manager access to your channel through YouTube Studio, so we can upload, edit details and read analytics without needing your password.",
      },
      {
        question: "Do you plan YouTube Shorts too?",
        answer:
          "Yes. Shorts can be planned alongside long-form videos when they suit the channel's goals.",
      },
      {
        question: "How often should we upload?",
        answer:
          "As often as you can sustain with good quality. Consistency matters more than volume, so we plan a schedule you can actually keep.",
      },
    ],
    seo: {
      title: "YouTube Channel Management & YouTube SEO - My Digital Savvy",
      description:
        "YouTube channel management: strategy, topic planning, YouTube SEO, titles, thumbnails, publishing and analytics to grow your channel consistently.",
    },
  },
};

/** Display order and grouping for the /services/ hub. */
export const SERVICE_GROUPS: {
  title: string;
  body: string;
  slugs: string[];
}[] = [
  {
    title: "Get found on Google",
    body: "Appear on Maps, in organic results and in paid search when people look for what you offer.",
    slugs: [
      "local-seo-gmb-optimization",
      "search-engine-optimization",
      "search-engine-marketing",
    ],
  },
  {
    title: "Grow on social media",
    body: "Keep your profiles active and reach new customers with paid campaigns.",
    slugs: ["social-media-management", "social-media-marketing"],
  },
  {
    title: "Create the content",
    body: "Design, video and YouTube work that make your brand recognisable everywhere.",
    slugs: ["graphic-designing", "video-editing", "youtube-management"],
  },
  {
    title: "Build the foundation",
    body: "The website every channel sends people to.",
    slugs: ["website-development"],
  },
];

/** The three pairs people most often mix up, for the hub's "which one" guide. */
export const SERVICE_COMPARISONS: { a: string; b: string; summary: string }[] =
  [
    {
      a: "search-engine-optimization",
      b: "search-engine-marketing",
      summary:
        "SEO earns free rankings over months. SEM buys a place at the top of Google now.",
    },
    {
      a: "social-media-management",
      b: "social-media-marketing",
      summary:
        "Management keeps your profiles active organically. Marketing runs paid Meta campaigns.",
    },
    {
      a: "video-editing",
      b: "youtube-management",
      summary:
        "Editing finishes individual videos. YouTube management runs the whole channel.",
    },
    {
      a: "local-seo-gmb-optimization",
      b: "search-engine-optimization",
      summary:
        "Local SEO targets Google Maps nearby. SEO targets your website's organic rankings anywhere.",
    },
  ];
