export interface User {
  id: string;
  name: string;
  email: string;
}

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
