export enum ContentType {
  image = 'image',
  video = 'video',
  shortVideo = 'shortVideo',
}

export class ExternalBlob {
  private url: string;
  private progressCb?: (pct: number) => void;

  constructor(url: string) {
    this.url = url;
  }

  static fromBytes(bytes: Uint8Array): ExternalBlob {
    const blob = new Blob([new Uint8Array(bytes)]);
    const readerUrl = URL.createObjectURL(blob);
    return new ExternalBlob(readerUrl);
  }

  static fromURL(url: string): ExternalBlob {
    return new ExternalBlob(url);
  }

  withUploadProgress(cb: (percentage: number) => void): ExternalBlob {
    this.progressCb = cb;
    cb(100);
    return this;
  }

  getDirectURL(): string {
    if (this.progressCb) this.progressCb(100);
    return this.url;
  }
}

export class PrincipalId {
  constructor(private readonly value: string) {}
  toString(): string {
    return this.value;
  }
}

export interface UserProfile {
  username: string;
  bio: string;
  profilePicture?: ExternalBlob;
}

export interface Post {
  id: bigint;
  author: PrincipalId;
  caption: string;
  contentType: ContentType;
  isVideo: boolean;
  media: ExternalBlob;
  likeCount: bigint;
  commentCount: bigint;
  timestamp: bigint;
}

export interface Comment {
  id: bigint;
  postId: bigint;
  author: PrincipalId;
  content: string;
  timestamp: bigint;
}

export interface Message {
  id: bigint;
  sender: PrincipalId;
  receiver: PrincipalId;
  content: string;
  timestamp: bigint;
}

export interface MediaUploadRequest {
  media: ExternalBlob;
  caption: string;
  contentType: ContentType;
  isVideo: boolean;
}
