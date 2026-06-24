export type Status = "published" | "draft" | "active";

export interface Host {
  id: number;
  hostType: "male" | "female";
  name: string;
  title: string;
  tags: string[];
  intro: string;
  detail: string;
  coverImage?: string;
}

export interface Course {
  id: number;
  title: string;
  courseType: string;
  level?: string;
  price: number;
  depositPrice: number;
  summary: string;
  description: string;
  signupCount: number;
  tags?: string[];
}

export interface StayProperty {
  id: number;
  name: string;
  propertyType: string;
  areaText: string;
  summary: string;
  description: string;
  startPrice: number;
  highlights: string[];
}

export interface Room {
  id: number;
  propertyId: number;
  name: string;
  areaText: string;
  bedType: string;
  maxGuests: number;
  breakfastIncluded: boolean;
  price: number;
  depositPrice: number;
  summary: string;
  description: string;
  facilities: string[];
}

export interface TravelRoute {
  id: number;
  title: string;
  routeType: string;
  region: string;
  days: number;
  price: number;
  depositPrice: number;
  summary: string;
  highlights: string[];
  signupCount: number;
}

export interface Article {
  id: number;
  title: string;
  articleType: "original" | "external";
  sourceName: string;
  category: string;
  summary: string;
  content?: string;
  externalUrl?: string;
  guideText?: string;
  publishedAt: string;
}

export interface Order {
  id: number;
  orderNo: string;
  productType: "course" | "room" | "travel" | "activity";
  productId: number;
  productTitle: string;
  amountType: "deposit" | "full";
  totalAmount: number;
  paidAmount: number;
  contactName: string;
  contactPhone: string;
  status: string;
  remark?: string;
  checkInDate?: string;
  checkOutDate?: string;
  createdAt: string;
}
