export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  collectionId?: number;
  collectionName?: string;
  imageUrl?: string;
}

export interface Collection {
  id: number;
  name: string;
  description: string;
  imageUrl?: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  type: string;
  category?: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  email: string;
  roles: string[];
}
