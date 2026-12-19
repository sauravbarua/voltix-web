type NamePart = string | null | undefined;

/** "Camille Martin", or whatever part of the name exists. */
export function displayName(firstName: NamePart, lastName: NamePart): string {
  return [firstName, lastName]
    .map((part) => part?.trim() ?? '')
    .filter((part) => part !== '')
    .join(' ');
}

/** Up to two capital letters for the avatar; "A" when there is no name at all. */
export function initials(firstName: NamePart, lastName: NamePart): string {
  const letters = [firstName, lastName]
    .map((part) => part?.trim().charAt(0) ?? '')
    .join('')
    .toUpperCase();
  return letters === '' ? 'A' : letters;
}
