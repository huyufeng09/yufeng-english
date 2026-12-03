import listeningData from "./listening.json";
import type { ListeningTrack } from "../types";

export const listeningTracks = listeningData as ListeningTrack[];

export function getListeningTrack(trackId: string): ListeningTrack | undefined {
  return listeningTracks.find((track) => track.id === trackId);
}
