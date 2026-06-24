import { api } from "../../services/api";
Page({
  data: {
    home: null as any,
    gallery: [
      "/assets/gallery/qinguan-01.jpg",
      "/assets/gallery/qinguan-02.jpg",
      "/assets/gallery/qinguan-03.jpg",
      "/assets/gallery/qinguan-04.jpg",
      "/assets/gallery/qinguan-05.jpg",
      "/assets/gallery/qinguan-06.jpg",
      "/assets/gallery/qinguan-07.jpg",
      "/assets/gallery/qinguan-08.jpg",
      "/assets/gallery/qinguan-09.jpg"
    ],
    qinguanIntro: "和合琴馆是一处以古琴为核心的东方文人生活空间。这里既有琴课、雅集与诗文，也有书房、庭院、民宿与山水行走，让学习古琴回到安静、审美与日常生活之中。",
    hostIntro: "琴馆由哲学家、诗人、旅行者与古琴家、诗人、教育者共同经营。一位以思想、诗文和山河路线打开远方，一位以古琴教学、考级辅导和琴学美育照亮近处。"
  },
  async onLoad() {
    const home = await api.getHome();
    this.setData({ home });
  },
  go(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: event.currentTarget.dataset.url });
  },
  switchTab(event: WechatMiniprogram.TouchEvent) {
    wx.switchTab({ url: event.currentTarget.dataset.url });
  }
});
