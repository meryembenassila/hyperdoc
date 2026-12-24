/*
 * The elements of the Hyperdoc, in the order they turn around the circle.
 *
 * type "link"   opens a page or a file. For a local file, check: true shows
 *               "coming soon" as long as the file is not in the folder.
 * type "video"  src is a file in /videos, or a YouTube link.
 *               portrait: true is for a video filmed with the phone upright.
 * type "panel"  opens the <template> with the same id in index.html.
 */
const ELEMENTS = [
  {
    id: "application",
    icon: "letter",
    title: "Job application",
    text: "My application for the Oracle PFE 2027 internship",
    type: "panel",
  },
  {
    id: "video-cv",
    icon: "play",
    title: "My CV in one minute",
    text: "A short video where I present my CV",
    type: "video",
    src: "videos/cv.mp4",
    poster: "videos/cv.jpg",
    portrait: true,
  },
  {
    id: "resume",
    icon: "file",
    title: "Resume",
    text: "My resume in English, as a PDF",
    type: "link",
    href: "documents/Meryem_BEN_ASSILA_Resume.pdf",
    check: true,
  },
  {
    id: "portfolio",
    icon: "grid",
    title: "Portfolio",
    text: "My projects, skills and experience",
    type: "link",
    href: "portfolio/index.html",
  },
  {
    id: "video-project",
    icon: "play",
    title: "Project pitch",
    text: "A video where I pitch one of my projects",
    type: "video",
    src: "videos/project.mp4",
    poster: "videos/project.jpg",
    portrait: true,
  },
  {
    id: "github",
    icon: "code",
    title: "GitHub",
    text: "My code, on GitHub",
    type: "link",
    href: "https://github.com/meryembenassila",
  },
  {
    id: "video-hyperdoc",
    icon: "play",
    title: "Inside this Hyperdoc",
    text: "A video that introduces this Hyperdoc",
    type: "video",
    src: "videos/hyperdoc.mp4",
    poster: "videos/hyperdoc.jpg",
    portrait: true,
  },
];
