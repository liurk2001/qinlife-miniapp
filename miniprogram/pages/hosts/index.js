const { api } = require("../../services/api");
const { getContentAsync } = require("../../services/content");

Page({
  data: {
    hosts: [],
    section: {}
  },
  async onLoad() {
    const [hosts, content] = await Promise.all([
      api.getHosts(),
      getContentAsync()
    ]);
    this.setData({ hosts, section: content.sections.hosts || {} });
  }
});
