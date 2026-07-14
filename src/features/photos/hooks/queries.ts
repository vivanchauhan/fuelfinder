import { useQuery } from "@tanstack/react-query";

import { PhotosService } from "@/services";

import { photoKeys } from "./query-keys";

export function usePumpPhotos(pumpId: string) {
  return useQuery({
    queryKey: photoKeys.pump(pumpId),
    queryFn: () => PhotosService.getPumpPhotos(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useCoverPhoto(pumpId: string) {
  return useQuery({
    queryKey: photoKeys.cover(pumpId),
    queryFn: () => PhotosService.getCoverPhoto(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function usePhoto(id: string) {
  return useQuery({
    queryKey: photoKeys.detail(id),
    queryFn: () => PhotosService.getPhotoById(id),
    enabled: Boolean(id),
  });
}
