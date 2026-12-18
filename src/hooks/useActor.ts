import { useMemo } from 'react';
import {
  ContentType,
  ExternalBlob,
  PrincipalId,
  type Comment,
  type MediaUploadRequest,
  type Message,
  type Post,
  type UserProfile,
} from '../backend';
import { useInternetIdentity } from './useInternetIdentity';

const DEMO_SVG_1 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect width="800" height="800" fill="url(#g1)"/><circle cx="400" cy="340" r="140" fill="rgba(255,255,255,0.18)"/><text x="400" y="360" text-anchor="middle" fill="#fff" font-size="44" font-family="sans-serif" font-weight="bold">Siddhiworld</text><text x="400" y="420" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-size="24" font-family="sans-serif">Welcome to the community feed</text></svg>'
  );

const DEMO_SVG_2 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="800" height="800" fill="url(#g2)"/><text x="400" y="390" text-anchor="middle" fill="#fff" font-size="40" font-family="sans-serif" font-weight="bold">AI &amp; Web Engineering</text><text x="400" y="445" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-size="22" font-family="sans-serif">Share snapshots and stories</text></svg>'
  );

let profileStore: UserProfile | null = {
  username: 'siddhinath',
  bio: 'B.Tech CSE (AI & ML) • Building AI & Full-Stack systems',
};

let postsStore: Post[] = [
  {
    id: 1n,
    author: new PrincipalId('siddhi7921-user-principal'),
    caption: 'Launching Siddhiworld — share photos, explore trending posts, and connect!',
    contentType: ContentType.image,
    isVideo: false,
    media: ExternalBlob.fromURL(DEMO_SVG_1),
    likeCount: 18n,
    commentCount: 1n,
    timestamp: BigInt(Date.now() * 1_000_000),
  },
  {
    id: 2n,
    author: new PrincipalId('community-creator-01'),
    caption: 'Building resilient full-stack applications with React & TypeScript.',
    contentType: ContentType.image,
    isVideo: false,
    media: ExternalBlob.fromURL(DEMO_SVG_2),
    likeCount: 12n,
    commentCount: 0n,
    timestamp: BigInt(Date.now() * 1_000_000),
  },
];

let commentsStore: Comment[] = [
  {
    id: 1n,
    postId: 1n,
    author: new PrincipalId('community-creator-01'),
    content: 'Awesome launch! Looking forward to seeing more posts here.',
    timestamp: BigInt(Date.now() * 1_000_000),
  },
];

const messagesStore: Message[] = [];

export function useActor() {
  const { identity } = useInternetIdentity();

  const actor = useMemo(() => {
    const caller = identity?.getPrincipal() ?? new PrincipalId('siddhi7921-user-principal');
    return {
      getCallerUserProfile: async (): Promise<UserProfile | null> => profileStore,
      createOrUpdateProfile: async (username: string, bio: string): Promise<UserProfile> => {
        profileStore = { ...profileStore, username, bio };
        return profileStore;
      },
      saveCallerUserProfile: async (profile: UserProfile): Promise<UserProfile> => {
        profileStore = profile;
        return profileStore;
      },
      getAllPosts: async (): Promise<Post[]> => [...postsStore],
      getTrendingPosts: async (): Promise<Post[]> =>
        [...postsStore].sort((a, b) => Number(b.likeCount - a.likeCount)),
      getShortVideos: async (): Promise<Post[]> =>
        postsStore.filter((p) => p.contentType === ContentType.shortVideo || p.isVideo),
      getUserPosts: async (userPrincipal: PrincipalId): Promise<Post[]> =>
        postsStore.filter((p) => p.author.toString() === userPrincipal.toString()),
      uploadMedia: async (req: MediaUploadRequest): Promise<Post> => {
        const nextPost: Post = {
          id: BigInt(postsStore.length + 1),
          author: caller,
          caption: req.caption,
          contentType: req.contentType,
          isVideo: req.isVideo,
          media: req.media,
          likeCount: 0n,
          commentCount: 0n,
          timestamp: BigInt(Date.now() * 1_000_000),
        };
        postsStore = [nextPost, ...postsStore];
        return nextPost;
      },
      deletePost: async (postId: bigint): Promise<void> => {
        postsStore = postsStore.filter((p) => p.id !== postId);
      },
      likePost: async (postId: bigint): Promise<void> => {
        postsStore = postsStore.map((p) =>
          p.id === postId ? { ...p, likeCount: p.likeCount + 1n } : p
        );
      },
      commentOnPost: async (postId: bigint, content: string): Promise<Comment> => {
        const c: Comment = {
          id: BigInt(commentsStore.length + 1),
          postId,
          author: caller,
          content,
          timestamp: BigInt(Date.now() * 1_000_000),
        };
        commentsStore = [...commentsStore, c];
        postsStore = postsStore.map((p) =>
          p.id === postId ? { ...p, commentCount: p.commentCount + 1n } : p
        );
        return c;
      },
      getPostComments: async (postId: bigint): Promise<Comment[]> =>
        commentsStore.filter((c) => c.postId === postId),
      getMessages: async (_other: PrincipalId): Promise<Message[]> => messagesStore,
      sendMessage: async (receiver: PrincipalId, content: string): Promise<Message> => {
        const m: Message = {
          id: BigInt(messagesStore.length + 1),
          sender: caller,
          receiver,
          content,
          timestamp: BigInt(Date.now() * 1_000_000),
        };
        messagesStore.push(m);
        return m;
      },
    };
  }, [identity]);

  return { actor, isFetching: false };
}
