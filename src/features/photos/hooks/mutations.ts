import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PhotosService } from "@/services";

import { photoKeys } from "./query-keys";

export function useUploadPhoto() {
  return useMutation({
    mutationFn: ({ path, file }: { path: string; file: File }) =>
      PhotosService.uploadFile(path, file),
  });
}

export function useCreatePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PhotosService.createPhoto,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: photoKeys.all,
      });
    },
  });
}

export function useUpdatePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof PhotosService.updatePhoto>[1];
    }) => PhotosService.updatePhoto(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: photoKeys.all,
      });
    },
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PhotosService.deletePhoto,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: photoKeys.all,
      });
    },
  });
}

export function useDeletePhotoFile() {
  return useMutation({
    mutationFn: PhotosService.deleteFile,
  });
}
