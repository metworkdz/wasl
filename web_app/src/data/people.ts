// Directory of the (fictional) students shown across the demo, with a placeholder portrait each.
// Portraits are free placeholder photos from randomuser.me, stored in public/photos/people so the demo
// works offline. Lookup is by first name, so every card that shows a name gets the same face.
export interface Person {
  name: string;
  gender: "F" | "M";
  photo: string;
}

const F = ["f02", "f05", "f12", "f17", "f21", "f26", "f31", "f36", "f44", "f48", "f53", "f58", "f63", "f68"];
const M = ["m03", "m08", "m14", "m19", "m24", "m29", "m34", "m41", "m46", "m52", "m57", "m62"];

const WOMEN = ["Amira", "Nadia", "Imane", "Khadija", "Sara", "Meriem", "Lina", "Rym", "Lamia", "Ikram", "Rania", "Samira", "Amel", "Leila", "Houria", "Souad", "Nawel", "Karima", "Fatima", "Salima", "Yasmine", "Yousra"];
const MEN = ["Yacine", "Karim", "Walid", "Amine", "Mehdi", "Anis", "Sofiane", "Yanis", "Hocine", "Brahim", "Mohamed", "Rachid", "Kamel", "Yahia", "Omar", "Djamel", "Adel"];

export const PEOPLE: Person[] = [
  ...WOMEN.map((name, i) => ({ name, gender: "F" as const, photo: `/photos/people/${F[i % F.length]}.jpg` })),
  ...MEN.map((name, i) => ({ name, gender: "M" as const, photo: `/photos/people/${M[i % M.length]}.jpg` })),
];

const BY_NAME = new Map(PEOPLE.map((p) => [p.name.toLowerCase(), p]));

/** "Dr Salima H." -> "salima", "Amira Benali" -> "amira". */
function firstName(full: string) {
  const parts = full
    .replace(/[.,]/g, " ")
    .split(/\s+/)
    .filter((p) => p && !/^(dr|pr|mme|m)$/i.test(p));
  return (parts[0] ?? "").toLowerCase();
}

export function findPerson(fullName: string): Person | undefined {
  return BY_NAME.get(firstName(fullName));
}

export function personPhoto(fullName: string): string | undefined {
  return findPerson(fullName)?.photo;
}

/** "Dr Salima H." -> "Salima", "Sara M." -> "Sara": the name used to start a conversation. */
export function displayFirstName(full: string): string {
  const f = firstName(full);
  return f ? f[0].toUpperCase() + f.slice(1) : full;
}
