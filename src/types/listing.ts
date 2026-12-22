export interface ListingImage {
  url?: string
  imageUrl?: string  // field name used by tri_angle/airbnb-rooms-urls-scraper
  caption?: string
  orientation?: string
}

export interface ListingRatings {
  guestSatisfactionOverall?: number
  accuracy?: number
  checkin?: number
  cleanliness?: number
  communication?: number
  location?: number
  value?: number
  reviewsCount?: number
}

export interface AmenityGroup {
  title?: string
  category?: string
  values?: string[]
  amenities?: string[]
  items?: Array<{ title?: string; available?: boolean }>
}

export interface ListingHighlight {
  headline?: string
  message?: string
  title?: string
  subtitle?: string
}

export interface ListingData {
  id?: string
  url?: string
  name?: string
  title?: string
  sharingConfigTitle?: string
  seoTitle?: string
  description?: string
  htmlDescription?: { htmlText?: string; recommendedNumberOfLines?: number } | string
  propertyType?: string
  personCapacity?: number
  reviewsCount?: number
  guestSatisfactionOverall?: number
  rating?: ListingRatings | number
  images?: ListingImage[]
  photos?: ListingImage[]
  imageUrls?: string[]
  amenities?: AmenityGroup[] | string[]
  highlights?: ListingHighlight[] | string[]
  host?: {
    name?: string
    isSuperHost?: boolean
    profilePicture?: string
  }
  isSuperhost?: boolean
  city?: string
  country?: string
  location?: {
    city?: string
    country?: string
  }
  coordinates?: {
    latitude?: number
    longitude?: number
  }
}
