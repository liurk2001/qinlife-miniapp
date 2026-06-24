const { api } = require("../../services/api");

Page({
  data: {
    hosts: []
  },
  async onLoad() {
    this.setData({ hosts: await api.getHosts() });
  }
});
