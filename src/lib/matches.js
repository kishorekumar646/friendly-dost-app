export function matchIdFor(uidA, uidB) {
  return [uidA, uidB].sort().join('_');
}
