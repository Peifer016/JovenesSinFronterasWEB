export interface Team {
  id: number;
  name: string;
  position: string;
  email: string;
  avatar: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
  };
}