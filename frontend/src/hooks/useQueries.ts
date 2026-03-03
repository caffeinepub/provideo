import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Gender, type UserView, type Metadata, ExternalBlob } from '../backend';

// ─── Profile Queries ───────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserView | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getCallerUserProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCreateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ displayName, gender }: { displayName: string; gender: Gender }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createUser(displayName, gender);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      displayName,
      gender,
      bio,
      profilePhotos,
    }: {
      displayName: string;
      gender: Gender;
      bio: string;
      profilePhotos: string[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(displayName, gender, bio, profilePhotos);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Match Queue ───────────────────────────────────────────────────────────────

export function useJoinMatchQueue() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      await actor.joinMatchQueue();
    },
  });
}

// ─── Discovery Feed ────────────────────────────────────────────────────────────

export function useGetMostLikedPosts() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['mostLikedPosts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMostLikedPosts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      await actor.likePost(postId);
    },
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['mostLikedPosts'] });
      const previous = queryClient.getQueryData(['mostLikedPosts']);
      queryClient.setQueryData(['mostLikedPosts'], (old: any) => {
        if (!old) return old;
        return old.map((post: any, idx: number) => {
          if (BigInt(idx) === postId) {
            return [post[0], post[1], post[2] + BigInt(1), post[3], post[4]];
          }
          return post;
        });
      });
      return { previous };
    },
    onError: (_err, _postId, context: any) => {
      if (context?.previous) {
        queryClient.setQueryData(['mostLikedPosts'], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['mostLikedPosts'] });
    },
  });
}

export function useCreateVideoPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      metadata,
      videoBlob,
    }: {
      metadata: Metadata;
      videoBlob: ExternalBlob;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createVideoPost(metadata, videoBlob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mostLikedPosts'] });
    },
  });
}

// ─── Comments ──────────────────────────────────────────────────────────────────

export function useGetComments(postId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['comments', postId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getComments(postId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, comment }: { postId: bigint; comment: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addComment(postId, comment);
    },
    onSuccess: (_data, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId.toString()] });
    },
  });
}
