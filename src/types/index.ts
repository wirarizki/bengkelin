export interface Location {
  id: string
  name: string
  created_at: string
}

// =====================
// AUTH & PROFILES
// =====================
export interface Profile {
  id: string
  full_name: string
  phone: string | null
  avatar_url: string | null
  role: 'customer' | 'workshop_owner' | 'mechanic' | 'admin'
  created_at: string
}

// =====================
// WORKSHOPS
// =====================
export interface Workshop {
  id: string
  owner_id: string
  name: string
  description: string | null
  address: string
  city: string
  lat: number | null
  lng: number | null
  category: string[]
  services: string[] | null
  is_verified: boolean
  is_active: boolean
  rating_avg: number
  review_count: number
  created_at: string
  // joins
  owner?: Profile
  reviews?: Review[]
}

// =====================
// VEHICLES
// =====================
export interface Vehicle {
  id: string
  owner_id: string
  type: 'motor' | 'mobil'
  brand: string
  model: string
  year: number | null
  plate_no: string
  created_at: string
}

// =====================
// SERVICE ORDERS
// =====================
export type OrderStatus =
  | 'antrian'
  | 'diagnosa'
  | 'menunggu_approval'
  | 'pengerjaan'
  | 'qc'
  | 'selesai'
  | 'dibatalkan'

export type OrderType = 'walk_in' | 'pickup' | 'roadside'

export interface ServiceOrder {
  id: string
  customer_id: string
  workshop_id: string
  vehicle_id: string
  order_type: OrderType
  status: OrderStatus
  complaint: string | null
  pickup_address: string | null
  scheduled_at: string | null
  base_cost: number
  total_cost: number
  notes: string | null
  guest_name: string | null
  guest_whatsapp: string | null
  created_at: string
  updated_at: string
  // joins
  customer?: Profile
  workshop?: Workshop
  vehicle?: Vehicle
  service_items?: ServiceItem[]
}

// =====================
// SERVICE ITEMS
// =====================
export type ApprovalStatus = 'approved' | 'pending' | 'rejected'
export type ItemType = 'jasa' | 'sparepart'

export interface ServiceItem {
  id: string
  order_id: string
  item_name: string
  item_type: ItemType
  quantity: number
  unit_price: number
  total_price: number
  approval_status: ApprovalStatus
  added_by: string | null
  created_at: string
}

// =====================
// REVIEWS
// =====================
export interface Review {
  id: string
  order_id: string
  customer_id: string
  workshop_id: string
  rating: number
  comment: string | null
  created_at: string
  customer?: Profile
}

// =====================
// APP NOTIFICATION
// =====================
export interface AppNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  actionLabel?: string
  actionPayload?: Record<string, string>
  read: boolean
  createdAt: string
}
