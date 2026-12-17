// user.equipped из API → wear для Character: { hat: { image: 'hat-cap' } } → { hat: 'hat-cap' }
export function getWear(equipped) {
  return {
    hat: equipped?.hat?.image,
    eyes: equipped?.eyes?.image,
    neck: equipped?.neck?.image,
  };
}
