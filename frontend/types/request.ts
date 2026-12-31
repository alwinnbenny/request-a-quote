export interface ServiceRequest {
  id: number;
  title: string;
  category: string;
  budget: string;
  city: string;
  createdAt: string;
  _count: { quotes: number };
}

export const endpoint = "/api/requests";
