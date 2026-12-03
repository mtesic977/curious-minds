import type { Lesson } from "@/features/lessons/types";

export const seedLessons: Lesson[] = [
  {
    id: 1,
    category: "Science",
    readTime: "20 sec read",
    title: "A day on Venus is longer than its year.",
    summary:
      "Venus takes 243 Earth days to rotate once, but only 225 Earth days to travel around the Sun.",
    takeaway: "The planet finishes a whole orbit before one sunrise-to-sunrise rotation ends.",
    source: "NASA Solar System Exploration",
    sourceUrl: "https://science.nasa.gov/venus/",
    accent: "#b7ed64",
    illustration: "orbit",
  },
  {
    id: 2,
    category: "Nature",
    readTime: "15 sec read",
    title: "Trees can share carbon through fungal networks.",
    summary:
      "Fine fungal threads connect with tree roots, helping exchange nutrients and chemical signals.",
    takeaway: "A forest is not only a collection of trees—it is also a network of relationships.",
    source: "Smithsonian Magazine",
    sourceUrl: "https://www.smithsonianmag.com/science-nature/the-whispering-trees-180968084/",
    accent: "#a5d7ff",
    illustration: "leaf",
  },
  {
    id: 3,
    category: "Mind",
    readTime: "18 sec read",
    title: "Your brain predicts the world before you notice it.",
    summary:
      "The brain constantly combines past experience with incoming signals to anticipate what should happen next.",
    takeaway: "This prediction process is one reason you can react quickly—or miss something unexpected.",
    source: "National Institute of Mental Health",
    sourceUrl: "https://www.nimh.nih.gov/health/educational-resources/brain-basics",
    accent: "#c9b6ff",
    illustration: "brain",
  },
  {
    id: 4,
    category: "Technology",
    readTime: "20 sec read",
    title: "The first computer “bug” was literally an insect.",
    summary:
      "In 1947, engineers found a moth stuck in a relay of the Harvard Mark II computer and taped it into their logbook.",
    takeaway: "The word “bug” predates computers, but the famous moth made the idea memorable.",
    source: "National Museum of American History",
    sourceUrl: "https://americanhistory.si.edu/collections/search/object/nmah_334663",
    accent: "#ffbd8f",
    illustration: "network",
  },
  {
    id: 5,
    category: "Health",
    readTime: "15 sec read",
    title: "A short walk can help shift your focus.",
    summary:
      "Gentle physical activity can support mood, attention, and creativity—sometimes in just a brief session.",
    takeaway: "When your thinking feels stuck, changing your physical state can help reset it.",
    source: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/benefitsofexercise.html",
    accent: "#ffb6ca",
    illustration: "pulse",
  },
];
