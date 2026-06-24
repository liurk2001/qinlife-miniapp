App<IAppOption>({
  globalData: {
    apiBaseUrl: "http://localhost:3000/api/v1",
    token: "",
    useMock: true
  },
  onLaunch() {
    const token = wx.getStorageSync("token");
    if (token) {
      this.globalData.token = token;
    }
  }
});
