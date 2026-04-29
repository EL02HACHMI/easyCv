// Frontend localStorage helpers for CV persistence (mock backend)
const KEY = 'easycv_cvs';

export const getAllCVs = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const getCV = (id) => {
  const all = getAllCVs();
  return all.find((c) => c.id === id) || null;
};

export const saveCV = (cv) => {
  const all = getAllCVs();
  const idx = all.findIndex((c) => c.id === cv.id);
  const next = { ...cv, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    all[idx] = next;
  } else {
    all.push({ ...next, createdAt: new Date().toISOString() });
  }
  localStorage.setItem(KEY, JSON.stringify(all));
  return next;
};

export const deleteCV = (id) => {
  const all = getAllCVs().filter((c) => c.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
};

export const generateCVId = () => `builder_${Date.now()}`;
