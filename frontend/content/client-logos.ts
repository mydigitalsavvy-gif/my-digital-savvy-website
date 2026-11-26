/**
 * Client logos for the homepage marquee (components/sections/ClientLogoMarquee.tsx),
 * in the order the client supplied them.
 *
 * The files in public/images/client-logos/ are the supplied PNGs, byte for
 * byte: never edit, re-export or recompress them. Each is a 5000×5000 white
 * canvas with the logo in the middle and blank white around it.
 *
 * `art` is the box, in percent of the canvas (left, top, right, bottom), that
 * holds EVERY non-white pixel of the logo, measured from the files
 * themselves. The marquee frames each card to this box, so only blank canvas
 * is left outside the card and no part of a logo is ever cut off. If a file
 * is replaced, measure its box again.
 *
 * One exception: 07-ashirwad-realty.png also carries a small "02" page number
 * in the bottom-right corner of the canvas (left 78.6%, top 93.7%). It is not
 * part of the logo, so its box covers the logo alone and the "02" stays
 * outside the card.
 */
export type ClientLogo = {
  /** Brand name, used as the image's alt text. */
  name: string;
  src: string;
  /** Logo artwork box on the canvas, in percent: left, top, right, bottom. */
  art: readonly [number, number, number, number];
};

/** Width and height of every supplied logo file, in pixels. */
export const CLIENT_LOGO_CANVAS = 5000;

export const CLIENT_LOGOS: readonly ClientLogo[] = [
  {
    name: "Tattva",
    src: "/images/client-logos/01-tattva.png",
    art: [26.46, 15.84, 73.48, 84.02],
  },
  {
    name: "Ujjwal Sports",
    src: "/images/client-logos/02-ujjwal-sports.png",
    art: [26.36, 27.8, 72.2, 71.08],
  },
  {
    name: "Suzuki",
    src: "/images/client-logos/03-suzuki.png",
    art: [26.74, 45.42, 73.18, 54.56],
  },
  {
    name: "Empire Infrastructure",
    src: "/images/client-logos/04-empire-infrastructure.png",
    art: [28.8, 32.44, 71.32, 68.2],
  },
  {
    name: "AKSH Wellness",
    src: "/images/client-logos/05-aksh-wellness.png",
    art: [26.62, 37.46, 73.38, 62.36],
  },
  {
    name: "AG Elements",
    src: "/images/client-logos/06-ag-elements.png",
    art: [26.78, 30.88, 74.04, 69.08],
  },
  {
    name: "Ashirwad Realty",
    src: "/images/client-logos/07-ashirwad-realty.png",
    art: [27.06, 34.42, 72.98, 66.3],
  },
  {
    name: "Breezee Pure Harvest",
    src: "/images/client-logos/08-breezee-pure-harvest.png",
    art: [26.96, 36.02, 73.72, 63.88],
  },
  {
    name: "Creative Homes Developers",
    src: "/images/client-logos/09-creative-homes-developers.png",
    art: [26.48, 39.16, 72.8, 61.06],
  },
  {
    name: "Chandra Admission Consultants",
    src: "/images/client-logos/10-chandra-admission-consultants.png",
    art: [26.32, 42.92, 73.92, 57.06],
  },
  {
    name: "IT Campus Guru",
    src: "/images/client-logos/11-it-campus-guru.png",
    art: [26.26, 38.82, 73.72, 61.18],
  },
  {
    name: "Mahalaxmi Jewellers & Gemstones",
    src: "/images/client-logos/12-mahalaxmi-jewellers-gemstones.png",
    art: [26.58, 35.96, 73.44, 63.54],
  },
  {
    name: "Nilawar Farms",
    src: "/images/client-logos/13-nilawar-farms.png",
    art: [26.36, 33.44, 73.78, 66.54],
  },
  {
    name: "Sansa The Fabric Store",
    src: "/images/client-logos/14-sansa-the-fabric-store.png",
    art: [26.36, 41.64, 73.78, 58.36],
  },
  {
    name: "Garbha Sanskar Academy",
    src: "/images/client-logos/15-garbha-sanskar-academy.png",
    art: [26.36, 26.46, 73.78, 73.52],
  },
];
