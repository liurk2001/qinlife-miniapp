const KEY = "qinlife_favorites_v1";

function readFavorites() {
  return wx.getStorageSync(KEY) || {};
}

function favoriteKey(type, id) {
  return `${type}:${id}`;
}

function isFavorite(type, id) {
  return Boolean(readFavorites()[favoriteKey(type, id)]);
}

function toggleFavorite(type, item) {
  const id = item && item.id;
  if (!id) return false;
  const favorites = readFavorites();
  const key = favoriteKey(type, id);
  if (favorites[key]) {
    delete favorites[key];
    wx.setStorageSync(KEY, favorites);
    return false;
  }
  favorites[key] = {
    type,
    id,
    title: item.title || item.name || "",
    summary: item.summary || "",
    coverImage: item.coverImage || (item.images && item.images[0]) || "",
    savedAt: new Date().toISOString()
  };
  wx.setStorageSync(KEY, favorites);
  return true;
}

module.exports = {
  isFavorite,
  toggleFavorite
};
