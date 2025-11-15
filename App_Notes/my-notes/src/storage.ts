import { Preferences } from "@capacitor/preferences";

const NOTES_KEY = "notes";
const TRASH_KEY = "trash";

export const loadNotes = async () => {
  const result = await Preferences.get({ key: NOTES_KEY });
  return result.value ? JSON.parse(result.value) : [];
};


export const saveNotes = async (notes: any[]) => {
  await Preferences.set({
    key: NOTES_KEY,
    value: JSON.stringify(notes),
  });
};



export const loadTrash = async () => {
  const result = await Preferences.get({ key: TRASH_KEY });
  return result.value ? JSON.parse(result.value) : [];
};


export const saveTrash = async (trash: any[]) => {
  await Preferences.set({
    key: TRASH_KEY,
    value: JSON.stringify(trash),
  });
};
