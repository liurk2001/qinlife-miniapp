import { api } from "../../services/api";

Page({
  data: {
    hosts: [] as any[]
  },
  async onLoad() {
    this.setData({ hosts: await api.getHosts() });
  }
});
