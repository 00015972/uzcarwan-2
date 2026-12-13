/**
 * One spelling for matching. Product names are typed in the ERP in Cyrillic
 * Uzbek and Russian ("Мехмаш саморез кора 3,5х30"), while customers search in
 * Latin ("samorez 3,5"). `fold` writes both the same way: lowercase Latin
 * without apostrophes or hard/soft signs, x = h, q = k, o' = u ("ko'k" and
 * "кук" are the same word), w = v, doubled letters single, "×" between sizes
 * = h, decimal comma. Only for comparing, never for showing.
 */

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "k",
  л: "l", м: "m", н: "n", о: "o", ў: "u", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ҳ: "h", ц: "s",
  ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
};

export function fold(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/o'/g, "u")
    .replace(/'/g, "")
    .replace(/[а-яёўқғҳ]/g, (letter) => CYRILLIC[letter] ?? "")
    .replace(/ts(?=[aeiou])/g, "s")
    .replace(/q/g, "k")
    .replace(/w/g, "v")
    .replace(/[x×]/g, "h")
    .replace(/c(?!h)/g, "k")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/(\d)\.(?=\d)/g, "$1,")
    .replace(/\s+/g, " ")
    .trim();
}
