import moon from "./Drawings/IMG_6104-800.webp";
import moonLarge from "./Drawings/IMG_6104-1600.webp";
import bloom from "./Drawings/IMG_0017-800.webp";
import bloomLarge from "./Drawings/IMG_0017-1600.webp";
import toucan from "./Drawings/IMG_6105-800.webp";
import toucanLarge from "./Drawings/IMG_6105-1600.webp";
import deku from "./Drawings/IMG_0046-800.webp";
import dekuLarge from "./Drawings/IMG_0046-1600.webp";
import pikachu from "./Drawings/IMG_3745-800.webp";
import pikachuLarge from "./Drawings/IMG_3745-1600.webp";

export const paintings = [
  {
    id: "moon", featured: true, scrapbookOrder: 1, rotation: -4, decoration: "tape",
    image: moon, large: moonLarge, width: 800, height: 600,
    title: "Under a Crescent Moon",
    label: "Digital illustration",
    alt: "Black line drawing of eyes beneath a crescent moon, with clouds and tiny stars.",
    caption: "I tucked a little night sky between the lashes.",
  },
  {
    id: "bloom", featured: true, scrapbookOrder: 3, rotation: -2,
    image: bloom, large: bloomLarge, width: 800, height: 600,
    title: "In Bloom",
    label: "Monochrome illustration",
    alt: "A pencil-style sketch of two eyes, with a flower framing one eye and leaves tracing the brows.",
    caption: "A little botanical twist on a portrait study.",
  },
  {
    id: "toucan", featured: true, scrapbookOrder: 2, rotation: 2,
    image: toucan, large: toucanLarge, width: 600, height: 800,
    title: "A Splash of Yellow",
    label: "Acrylic on board",
    alt: "A black toucan with a bright yellow bill perched among broad green leaves.",
    caption: "My favorite part is how that yellow beak cuts through all the green.",
  },
  {
    id: "deku", featured: true, scrapbookOrder: 4, rotation: 3,
    image: deku, large: dekuLarge, width: 600, height: 800,
    title: "Deku",
    label: "Digital illustration",
    alt: "A tiny, smiling Deku with tousled green hair against a wash of pink.",
    caption: "I gave him tiny boots and a whole lot of hair.",
  },
  {
    id: "pikachu", featured: true, scrapbookOrder: 5, rotation: -3, decoration: "tape",
    image: pikachu, large: pikachuLarge, width: 600, height: 800,
    title: "Pikachu",
    label: "Childhood drawing · Age 3",
    alt: "A yellow pencil drawing of Pikachu with red cheeks and PI KACHOO written underneath.",
    caption: "I was three. Back then, I spelled it “PI KACHOO.”",
  },
];
