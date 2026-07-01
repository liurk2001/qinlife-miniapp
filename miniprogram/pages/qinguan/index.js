const { getContentAsync } = require("../../services/content");

function doubled(list) {
  return list.concat(list);
}

Page({
  data: {
    section: {},
    intro: "",
    imagesA: [],
    imagesB: [],
    imagesLoopA: [],
    imagesLoopB: [],
    videos: [],
    videosLoop: [],
    showVideo: false,
    currentVideo: ""
  },
  async onLoad() {
    const content = await getContentAsync();
    const media = (content.qinguanMedia || []).slice().sort((a, b) => Number(a.sortOrder || a.id || 0) - Number(b.sortOrder || b.id || 0));
    const images = media.filter((item) => item.mediaType !== "video" && item.imageUrl);
    const videos = media.filter((item) => item.mediaType === "video" && item.videoUrl);
    const imagesA = images.filter((_, index) => index % 2 === 0);
    const imagesB = images.filter((_, index) => index % 2 === 1);
    this.setData({
      section: content.sections.qinguan || {},
      intro: content.home.qinguanIntro || "",
      imagesA,
      imagesB,
      imagesLoopA: doubled(imagesA),
      imagesLoopB: doubled(imagesB.length ? imagesB : imagesA),
      videos,
      videosLoop: doubled(videos)
    });
  },
  previewImage(event) {
    const url = event.currentTarget.dataset.url;
    const urls = this.data.imagesA.concat(this.data.imagesB).map((item) => item.imageUrl).filter(Boolean);
    if (urls.length) wx.previewImage({ current: url, urls });
  },
  openVideo(event) {
    const url = event.currentTarget.dataset.url;
    if (!url) return;
    this.setData({ showVideo: true, currentVideo: url });
  },
  closeVideo() {
    this.setData({ showVideo: false, currentVideo: "" });
  },
  noop() {
    // keep video tap from closing the floating layer
  }
});
