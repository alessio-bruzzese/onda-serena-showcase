export interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    priceType: "FIXED" | "PERCENTAGE" | "QUOTE";
    category: string;
    imageUrl: string | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UserProfile {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: "ADMIN" | "CLIENT";
    image?: string | null;
    createdAt: Date;
    updatedAt?: Date;
    phone: string | null;
    profile: { tags: string[] } | null;
    _count: { bookings: number };
    bookings?: Booking[];
    marketingOptOut?: boolean;
    termsAccepted?: boolean;
    preferences?: string;
    lifestyleNotes?: string;
    vipStatus?: string;
    favoriteServices?: string[];
    tags?: string[];
}

export interface Booking {
    id: string;
    userId: string;
    serviceId: string;
    date: Date;
    status: "PENDING" | "CONFIRMED" | "CANCELLED";
    notes: string | null;
    adminNotes: string | null;
    user?: UserProfile;
    service?: Service;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    date: string;
    coverImage?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ListingRecord {
    id: string;
    url: string;
    title: string;
    coverImage: string;
    rating: number | null;
    reviewsCount: number;
    propertyType: string;
    personCapacity: number | null;
    city: string;
    // Full scraped payload stored as serialised JSON string
    data: string;
    status: "pending" | "ready" | "error";
    errorMessage?: string;
    createdAt: string;
    updatedAt: string;
}

export interface PropertyOwner {
    id: string;
    name: string; // Nom/Prénom ou Société
    address: string; // Adresse postale
    email: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}

export interface PropertyStay {
    id: string;
    ownerId: string;
    dateStart: Date | string;
    dateEnd: Date | string;
    clientName: string;
    guestCount: number;
    platform: string; // Airbnb, Booking, Direct, etc.
    rentAmount: number;
    platformCommission: number;
    priceAdjustment: number;
    touristTax: number;
    cleaningFee: number;
    // Calculated fields
    netOwner: number;
    ondaSerenaCommission: number;
    totalToRemit: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    owner?: PropertyOwner; // For UI relationships
}
