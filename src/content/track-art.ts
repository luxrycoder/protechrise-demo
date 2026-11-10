// Presentation art for the track cards. The API does not send images, so each track gets one of these abstract
// Pexels photos (no faces) by its position in the list. Replace with real track art when it exists.
const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900&h=1200&fit=crop`;

export const TRACK_ART: readonly string[] = [30547584, 40849227, 9667550, 28494632, 10653941, 12696432, 28589369, 13216333, 16237351, 31032753, 12627677, 7505924, 30412656].map(pexels);

export function trackArt(position: number): string {
  return TRACK_ART[position % TRACK_ART.length] as string;
}
