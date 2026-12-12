(function () {
  const storageKey = 'golden-trip-favorites';

  function getAll() {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];

    try {
      const favorites = JSON.parse(stored);
      return Array.isArray(favorites)
        ? [...new Set(favorites.filter(id => typeof id === 'string'))]
        : [];
    } catch (error) {
      console.error('Không thể đọc danh sách tour yêu thích đã lưu.', error);
      return [];
    }
  }

  function has(id) {
    return getAll().includes(id);
  }

  function toggle(id) {
    const favorites = getAll();
    const isSaved = favorites.includes(id);
    const updated = isSaved
      ? favorites.filter(favoriteId => favoriteId !== id)
      : [...favorites, id];

    localStorage.setItem(storageKey, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('goldentrip:favoriteschange'));
    return !isSaved;
  }

  window.GoldenTripFavorites = { getAll, has, toggle };
})();
