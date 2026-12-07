import projectAssets, { imageDimensions } from "virtual:ashiq-project-assets";

const heroPortrait = "/ashiq/Hero/ashiq-hero.png";
const projectPlaceholder = "/images/graphic-design-placeholder.svg";

const assetPath = (folder, filename) => (
  `/ashiq/${encodeURIComponent(folder)}/${encodeURIComponent(filename)}`
);

const pdfPreviewPath = (folder, filename, width) => {
  const basename = filename.replace(/\.pdf$/i, "");
  return `/ashiq-preview-pdf/${encodeURIComponent(folder)}/${encodeURIComponent(`${basename}-${width}.jpg`)}`;
};

function getImagePreview(folder, filename) {
  const dimensions = imageDimensions[`${folder}/${filename}`];
  if (!dimensions) return {};

  const basename = filename.replace(/\.[^.]+$/, "");
  const previewPath = (width) => (
    `/ashiq-preview/${encodeURIComponent(folder)}/${encodeURIComponent(`${basename}-${width}.jpg`)}`
  );
  const candidates = [480, 960]
    .map((width) => ({
      width: Math.min(width, dimensions.width),
      src: previewPath(width),
    }))
    .filter((candidate, index, previews) => (
      index === previews.findIndex((preview) => preview.width === candidate.width)
    ));

  return {
    aspectRatio: `${dimensions.width} / ${dimensions.height}`,
    previewImage: previewPath(960),
    previewSrcSet: candidates.map(({ src, width }) => `${src} ${width}w`).join(", "),
  };
}

function createImageProjects(categoryId, categoryName, folder, filenames) {
  return filenames.map((filename, index) => {
    const title = `${categoryName} Poster-${index + 1}`;
    const imagePreview = getImagePreview(folder, filename);

    return {
      id: `${categoryId}-${String(index + 1).padStart(2, "0")}`,
      type: "image",
      categoryIds: [categoryId],
      categoryId,
      title,
      category: categoryName,
      description: "",
      image: assetPath(folder, filename),
      ...imagePreview,
      imageAlt: title,
      mediaType: "image",
      year: null,
      externalLink: null,
      additionalImages: [],
      services: [],
      isPlaceholder: false,
    };
  });
}

function createPdfProjects(categoryId, categoryName, folder, filenames) {
  return filenames.map((filename, index) => {
    const title = `PDF-${index + 1}`;
    const documentTitle = filename.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
    const previewWidths = [480, 960];

    return {
      id: `${categoryId}-${String(index + 1).padStart(2, "0")}`,
      type: "brochure",
      categoryIds: [categoryId],
      categoryId,
      title,
      category: categoryName,
      description: "",
      documentTitle,
      coverImage: pdfPreviewPath(folder, filename, 960),
      coverSrcSet: previewWidths
        .map((width) => `${pdfPreviewPath(folder, filename, width)} ${width}w`)
        .join(", "),
      coverAlt: `${documentTitle} PDF cover`,
      pdfPath: assetPath(folder, filename),
      year: null,
      externalLink: null,
      isPlaceholder: false,
    };
  });
}

const projectCategoryDefinitions = [
  { id: "logos", name: "Logos", folder: "Logos", type: "image" },
  { id: "branding", name: "Branding", folder: "Branding", type: "pdf" },
  { id: "realestate", name: "Realestate", folder: "Realestate", type: "image" },
  { id: "jwellery", name: "Gold", folder: "Jwellery", type: "image" },
  { id: "automobiles", name: "Automobile", folder: "Automobiles", type: "image" },
  { id: "resort", name: "Resort", folder: "Haydays resort", type: "image" },
  { id: "brochure", name: "Brochure", folder: "Brochure", type: "pdf" },
  { id: "hoardings", name: "Hoarding", folder: "Hoardings", type: "image" },
  { id: "special-day-poster", name: "Special Day Posters", folder: "Special day poster", type: "image" },
];

const imageExtensions = new Set([
  ".avif",
  ".bmp",
  ".gif",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".tif",
  ".tiff",
  ".webp",
]);

const compareFilenames = (first, second) => (
  first.localeCompare(second, "en", { numeric: true, sensitivity: "base" })
  || first.localeCompare(second, "en")
);

export const projectCategories = projectCategoryDefinitions.map((category) => {
  const sourceFiles = projectAssets[category.folder];
  if (!sourceFiles) {
    throw new Error(`Missing project asset folder: public/ashiq/${category.folder}`);
  }

  const matchingFiles = sourceFiles
    .filter((filename) => (
      category.type === "pdf"
        ? filename.toLowerCase().endsWith(".pdf")
        : imageExtensions.has(filename.slice(filename.lastIndexOf(".")).toLowerCase())
    ))
    .sort(compareFilenames);

  if (matchingFiles.length === 0) {
    throw new Error(`No ${category.type} project assets found in public/ashiq/${category.folder}`);
  }

  const projects = category.type === "pdf"
    ? createPdfProjects(category.id, category.name, category.folder, matchingFiles)
    : createImageProjects(category.id, category.name, category.folder, matchingFiles);
  const cover = projects[0];

  return {
    id: category.id,
    name: category.name,
    projects,
    coverImage: category.type === "image" ? cover.previewImage || cover.image : null,
    coverSrcSet: category.type === "image" ? cover.previewSrcSet : null,
    coverAlt: category.type === "image" ? cover.imageAlt : cover.coverAlt,
    coverPdfPath: category.type === "pdf" ? cover.pdfPath : null,
    coverTitle: category.type === "pdf" ? cover.documentTitle : null,
  };
});

export const projects = projectCategories.flatMap((category) => category.projects);

export function getProjectGalleryImages(project) {
  if (project?.type !== "image" || !project.image) return [];

  const projectImages = [{
    ...project,
    galleryProjectId: project.id,
    imageIndex: 0,
  }];

  (project.additionalImages || []).forEach((image, index) => {
    if (!image?.src) return;

    const imageIndex = index + 1;
    projectImages.push({
      ...project,
      id: `${project.id}-image-${imageIndex}`,
      galleryProjectId: project.id,
      imageIndex,
      image: image.src,
      imageAlt: image.alt || `${project.title} additional image ${imageIndex}`,
      aspectRatio: image.aspectRatio || project.aspectRatio,
      title: image.title || project.title,
    });
  });

  return projectImages;
}

export const aboutPortraits = [
  {
    src: heroPortrait,
    alt: "Muhammed Ashiq",
  },
];

export const heroFilm = {
  videoUrl: null,
  thumbnail: heroPortrait,
  fallbackImage: heroPortrait,
  fallbackAlt: "Portrait of Muhammed Ashiq",
};

export const mediaFallbackImage = projectPlaceholder;

export const introductionVideo = {
  id: "muhammed-ashiq-introduction",
  title: "Muhammed Ashiq",
  category: "Graphic Designer",
  description: "",
  videoUrl: null,
  mediaType: "image",
  thumbnail: heroPortrait,
  thumbnailAlt: "Portrait of Muhammed Ashiq",
  assetPath: heroPortrait,
  isPlaceholder: false,
};

export const aboutProfile = {
  introduction: "A creative Graphic Designer passionate about transforming ideas into impactful visual experiences. Specializing in brand identity, logo design, posters, brochures, and advertising creatives, with a focus on combining creativity, precision, and visual storytelling.\n\nEvery design is an opportunity to communicate a message, build a connection, and create a lasting impression. Driven by fresh ideas and attention to detail, the goal is to make every visual both meaningful and memorable.",
  philosophy: "Design should be meaningful, memorable, and visually impactful.",
  interests: "Brand identity, poster design, and visual storytelling.",
  approach: "Combining creativity, attention to detail, and fresh ideas to bring every concept to life.",
};

export const featuredShowreel = introductionVideo;

export const creativeTools = [
  {
    id: "illustrator",
    name: "Adobe Illustrator",
    logo: "/tool-logos/adobe-illustrator.svg",
    accent: "#ff9a00",
  },
  {
    id: "photoshop",
    name: "Adobe Photoshop",
    logo: "/tool-logos/adobe-photoshop.svg",
    accent: "#31a8ff",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    logo: "/tool-logos/chatgpt.svg",
    accent: "#10a37f",
  },
  {
    id: "freepik",
    name: "Freepik",
    icon: "freepik",
    accent: "#1273eb",
  },
  {
    id: "gemini",
    name: "Gemini",
    logo: "/tool-logos/gemini.svg",
    accent: "#8e75b2",
  },
  {
    id: "color-hunt",
    name: "Color Hunt",
    logo: "/tool-logos/color-hunt.svg",
    accent: "#ff6868",
  },
  {
    id: "canva",
    name: "Canva",
    logo: "/tool-logos/canva.svg",
    accent: "#7d2ae8",
  },
];

export const designSkills = [
  { id: "brand-identity", name: "Brand Identity", accent: "#e52b47" },
  { id: "logo-design", name: "Logo Design", accent: "#e5aa54" },
  { id: "poster-design", name: "Poster Design", accent: "#a486e8" },
  { id: "social-media-creatives", name: "Social Media Creatives", accent: "#68b9ce" },
  { id: "advertising-creatives", name: "Advertising Creatives", accent: "#ef7657" },
  { id: "marketing-materials", name: "Marketing Materials", accent: "#8ebd91" },
];

export const contactPhone = "+91 90489 31795";
export const contactEmail = "ashiqashimd@gmail.com";
export const contactWhatsApp = "919048931795";
export const contactInstagram = {
  href: "https://www.instagram.com/ashiq_c_muhammed?gwpx=NzR0Y3Q4ZHFhb3Mw&utm_source=qr",
  handle: "@ashiq_c_muhammed",
};

export const socialLinks = [
  { id: "instagram", label: "Instagram", href: "" },
  { id: "behance", label: "Behance", href: "" },
  { id: "linkedin", label: "LinkedIn", href: "" },
  { id: "portfolio", label: "Other portfolio link", href: "" },
];

export const services = [
  {
    id: "design-service-placeholder-01",
    number: "01",
    title: "Service title placeholder",
    description: "[Add an approved design service here.]",
  },
];

export const aboutAreas = [
  "[Add approved design specialism]",
  "[Add approved design specialism]",
  "[Add approved design specialism]",
];
