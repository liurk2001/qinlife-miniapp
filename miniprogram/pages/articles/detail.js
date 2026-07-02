const { getItemAsync } = require("../../services/content");

function articleBlocks(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("##")) return { type: "heading", text: block.replace(/^##+/, "").trim() };
      if (block.startsWith(">")) return { type: "quote", text: block.replace(/^>+/, "").trim() };
      return { type: "paragraph", text: block.replace(/\n/g, "\n") };
    });
}

function fontClass(font) {
  const value = String(font || "system");
  return ["system", "songti", "kaiti", "lishu"].includes(value) ? `font-${value}` : "font-system";
}

function fontSizeStyle(size) {
  const value = Number(size || 31);
  const safe = Math.max(26, Math.min(value, 42));
  return `font-size:${safe}rpx;`;
}

Page({
  data: {
    article: null,
    title: "",
    meta: "",
    content: "",
    blocks: [],
    articleFontClass: "font-system",
    articleFontSizeStyle: "font-size:31rpx;",
    images: [],
    hasImages: false
  },
  async onLoad(options) {
    const article = await getItemAsync("articles", Number(options.id || 1));
    if (!article) {
      wx.showToast({ title: "文章不存在", icon: "none" });
      return;
    }
    const images = article.images || [];
    this.setData({
      article,
      title: article.title,
      meta: `${article.sourceName} · ${article.publishedAt || ""}`,
      content: article.content || article.description || "",
      blocks: articleBlocks(article.content || article.description || ""),
      articleFontClass: fontClass(article.articleFontFamily),
      articleFontSizeStyle: fontSizeStyle(article.articleFontSize),
      images,
      hasImages: images.length > 0
    });
  },
  goCourse() {
    wx.switchTab({ url: "/pages/courses/index" });
  }
});
