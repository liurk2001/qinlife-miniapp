const { getContentAsync } = require("../../services/content");

Page({
  data: {
    articles: [],
    titleImage: "/assets/titles/library-white.png"
  },
  async onShow() {
    const articles = (await getContentAsync()).articles || [];
    const viewArticles = articles.map((article) => ({
      id: article.id,
      title: article.title,
      sourceName: article.sourceName,
      summary: article.summary,
      category: article.category,
      articleType: article.articleType,
      typeText: article.articleType === "original" ? "原创" : "外部导读"
    }));
    this.setData({ articles: viewArticles });
  },
  open(event) {
    const id = event.currentTarget.dataset.id;
    const type = event.currentTarget.dataset.type;
    const page = type === "original" ? "detail" : "external-guide";
    wx.navigateTo({ url: `/pages/articles/${page}?id=${id}` });
  }
});
