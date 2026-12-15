export const siteConfig = {
  title: "Hyuto's Blog",
  description: "Wahyu Setianto Personal Blog.",
  url: "https://hyuto.github.io",
  author: {
    name: "Wahyu Setianto",
    summary: "a Data Enthusiast who love building a website.",
  },
  social: {
    github: "https://github.com/Hyuto",
    kaggle: "https://www.kaggle.com/wahyusetianto",
    linkedin: "https://www.linkedin.com/in/wahyu-setianto/",
  },
  analytics: { gaId: "G-L2769CGXGX" },
  disqus: { shortname: "hyuto" },
  manifest: {
    name: "Hyuto's Blog",
    shortName: "Hyuto",
    backgroundColor: "#ffffff",
    themeColor: "#663399",
    display: "minimal-ui",
  },
  rssTitle: "Hyuto's Blog Contents",
} as const;
