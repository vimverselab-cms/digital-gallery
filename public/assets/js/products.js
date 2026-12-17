/* ============================================================
   PRODUCTS.JS — your catalogue.
   Add a new product by copying one block and editing the values.

   Required fields:
     id         unique string (also used in the WhatsApp order)
     title      product name
     type       "Image" | "3D Design" | "3D Mockup" | "PSD"
     price      number, in BDT (no currency symbol)
     image      preview URL (a local path like "/assets/img/x.jpg" also works)
     tags       array of search keywords
     format     file format(s) the buyer receives
     resolution resolution / technical detail
     fileSize   approximate download size
     license    text shown in the gallery and lightbox
     description short paragraph shown in the preview lightbox
     featured   true = appears in the "Best sellers" strip
     aspect     optional preview ratio (0.68 portrait … 1.4 landscape)
   ============================================================ */

const PRODUCTS = [
  /* ------------------------------ IMAGES ------------------------------ */
  {
    id: "img-01",
    title: "Golden Hour Rooftop",
    type: "Image",
    price: 850,
    image: "https://picsum.photos/seed/dg-img-01/900/1200",
    tags: ["lifestyle", "warm", "editorial", "city"],
    format: "JPG (+ RAW on request)",
    resolution: "6000 × 4000 px",
    fileSize: "42 MB",
    license: "Personal / Commercial",
    description:
      "A warm, sun-washed rooftop frame with soft haze and natural grain. Shot for editorial covers, mood boards and lifestyle campaigns.",
    featured: true,
    aspect: 0.78
  },
  {
    id: "img-02",
    title: "Neon Rain Street",
    type: "Image",
    price: 1100,
    image: "https://picsum.photos/seed/dg-img-02/900/1200",
    tags: ["night", "neon", "cyberpunk", "urban"],
    format: "JPG / TIFF",
    resolution: "5472 × 3648 px",
    fileSize: "58 MB",
    license: "Personal / Commercial",
    description:
      "Reflective wet asphalt, cyan and magenta signage, deep blacks. A cinematic night frame for posters, thumbnails and album art.",
    featured: true,
    aspect: 1.2
  },
  {
    id: "img-03",
    title: "Minimal Concrete Forms",
    type: "Image",
    price: 650,
    image: "https://picsum.photos/seed/dg-img-03/900/1200",
    tags: ["architecture", "minimal", "texture", "grey"],
    format: "JPG",
    resolution: "6000 × 4000 px",
    fileSize: "36 MB",
    license: "Personal / Commercial",
    description:
      "Brutalist geometry in soft daylight — clean negative space that leaves room for your headline and brand mark.",
    featured: false,
    aspect: 0.75
  },
  {
    id: "img-04",
    title: "Portrait Light Study",
    type: "Image",
    price: 950,
    image: "https://picsum.photos/seed/dg-img-04/900/1200",
    tags: ["portrait", "studio", "lighting", "beauty"],
    format: "JPG / PNG",
    resolution: "4480 × 6720 px",
    fileSize: "64 MB",
    license: "Personal / Commercial",
    description:
      "Single-key studio portrait with a sculpted falloff. Retouched skin, neutral grade — ready for beauty and skincare layouts.",
    featured: false,
    aspect: 0.68
  },

  /* ---------------------------- 3D DESIGNS ---------------------------- */
  {
    id: "3d-01",
    title: "Aurum Pendant Concept",
    type: "3D Design",
    price: 1450,
    image: "https://picsum.photos/seed/dg-3d-01/900/1200",
    tags: ["jewellery", "gold", "product", "render"],
    format: "BLEND / OBJ / FBX",
    resolution: "4K renders included",
    fileSize: "180 MB",
    license: "Personal / Commercial",
    description:
      "A gold pendant study with physically based metal and studio HDRI lighting. Editable mesh, clean topology, ready to re-texture.",
    featured: true,
    aspect: 0.9
  },
  {
    id: "3d-02",
    title: "Cyber Console Stand",
    type: "3D Design",
    price: 1800,
    image: "https://picsum.photos/seed/dg-3d-02/900/1200",
    tags: ["gaming", "hardware", "sci-fi", "render"],
    format: "BLEND / GLB",
    resolution: "4K + 8K renders",
    fileSize: "240 MB",
    license: "Personal / Commercial",
    description:
      "Angular tech hardware with emissive accents and brushed metal shaders. Built for hero shots of gaming and hardware brands.",
    featured: false,
    aspect: 1.1
  },
  {
    id: "3d-03",
    title: "Chrome Bloom Sculpture",
    type: "3D Design",
    price: 2100,
    image: "https://picsum.photos/seed/dg-3d-03/900/1200",
    tags: ["abstract", "chrome", "sculpture", "luxury"],
    format: "BLEND / OBJ",
    resolution: "5K renders included",
    fileSize: "310 MB",
    license: "Personal / Commercial",
    description:
      "Liquid chrome petals arranged as an abstract bloom. A statement object for luxury packaging, cosmetics and editorial covers.",
    featured: true,
    aspect: 0.82
  },
  {
    id: "3d-04",
    title: "Nebula Product Stage",
    type: "3D Design",
    price: 1250,
    image: "https://picsum.photos/seed/dg-3d-04/900/1200",
    tags: ["stage", "product", "lighting", "scene"],
    format: "BLEND / GLB",
    resolution: "4K renders included",
    fileSize: "150 MB",
    license: "Personal / Commercial",
    description:
      "A reusable studio stage with softbox rig, gradient backdrop and reflection floor. Drop any product in and render.",
    featured: false,
    aspect: 1.3
  },

  /* ---------------------------- 3D MOCKUPS ---------------------------- */
  {
    id: "mock-01",
    title: "Apparel Ghost Mockup",
    type: "3D Mockup",
    price: 950,
    image: "https://picsum.photos/seed/dg-mock-01/900/1200",
    tags: ["tshirt", "apparel", "ghost", "branding"],
    format: "PSD / BLEND",
    resolution: "4000 × 5000 px",
    fileSize: "210 MB",
    license: "Personal / Commercial",
    description:
      "Invisible-mannequin tee with fabric folds and a smart-object print zone. Swap your artwork and export a studio-grade shot.",
    featured: true,
    aspect: 0.8
  },
  {
    id: "mock-02",
    title: "Cosmetic Bottle Duo",
    type: "3D Mockup",
    price: 1150,
    image: "https://picsum.photos/seed/dg-mock-02/900/1200",
    tags: ["cosmetic", "bottle", "skincare", "packaging"],
    format: "PSD / BLEND",
    resolution: "4500 × 4500 px",
    fileSize: "260 MB",
    license: "Personal / Commercial",
    description:
      "Two frosted bottles on a stone plinth with refracted liquid shaders. Includes label smart objects and three light setups.",
    featured: false,
    aspect: 1
  },
  {
    id: "mock-03",
    title: "Box Packaging Trio",
    type: "3D Mockup",
    price: 1350,
    image: "https://picsum.photos/seed/dg-mock-03/900/1200",
    tags: ["packaging", "box", "branding", "print"],
    format: "PSD / OBJ",
    resolution: "5000 × 3500 px",
    fileSize: "290 MB",
    license: "Personal / Commercial",
    description:
      "Three carton formats with accurate die lines, matte stock texture and editable print panels. Perfect for brand presentations.",
    featured: false,
    aspect: 1.25
  },
  {
    id: "mock-04",
    title: "Device Screen Mockup",
    type: "3D Mockup",
    price: 800,
    image: "https://picsum.photos/seed/dg-mock-04/900/1200",
    tags: ["device", "ui", "laptop", "phone"],
    format: "PSD",
    resolution: "6000 × 4000 px",
    fileSize: "175 MB",
    license: "Personal / Commercial",
    description:
      "Laptop and phone pair on a dark desk with screen reflections and depth blur. Drop in a UI screenshot and present your app.",
    featured: true,
    aspect: 1.35
  },

  /* ------------------------------- PSD -------------------------------- */
  {
    id: "psd-01",
    title: "Layered Poster Template",
    type: "PSD",
    price: 700,
    image: "https://picsum.photos/seed/dg-psd-01/900/1200",
    tags: ["poster", "print", "layout", "template"],
    format: "PSD (layered)",
    resolution: "300 DPI · A2",
    fileSize: "95 MB",
    license: "Personal / Commercial",
    description:
      "A typographic poster system with smart-object image slots, editable type styles and print-ready bleed.",
    featured: false,
    aspect: 0.7
  },
  {
    id: "psd-02",
    title: "Magazine Spread PSD",
    type: "PSD",
    price: 900,
    image: "https://picsum.photos/seed/dg-psd-02/900/1200",
    tags: ["editorial", "magazine", "layout", "print"],
    format: "PSD (layered)",
    resolution: "300 DPI · A4 spread",
    fileSize: "120 MB",
    license: "Personal / Commercial",
    description:
      "A 12-page editorial system with grid-based columns, pull quotes and image masks. Restyle the whole issue in minutes.",
    featured: true,
    aspect: 1.15
  },
  {
    id: "psd-03",
    title: "Business Card Smart Object",
    type: "PSD",
    price: 450,
    image: "https://picsum.photos/seed/dg-psd-03/900/1200",
    tags: ["business card", "identity", "print", "smart object"],
    format: "PSD (smart objects)",
    resolution: "300 DPI · 3.5 × 2 in",
    fileSize: "48 MB",
    license: "Personal / Commercial",
    description:
      "Front and back card layouts with foil, emboss and spot-UV layer styles. Edit text, swap logo, export print PDF.",
    featured: false,
    aspect: 0.95
  },
  {
    id: "psd-04",
    title: "Social Story Kit",
    type: "PSD",
    price: 600,
    image: "https://picsum.photos/seed/dg-psd-04/900/1200",
    tags: ["social", "instagram", "story", "template"],
    format: "PSD (layered)",
    resolution: "1080 × 1920 px",
    fileSize: "72 MB",
    license: "Personal / Commercial",
    description:
      "Twenty story layouts with bold type pairings, texture overlays and animated-ready layers for launches and promos.",
    featured: false,
    aspect: 0.62
  }
];
