export interface ApiResponse<T> {
  data: T
  message?: string
  timestamp: string
  status: number
}

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number // current page
  size: number // page size
  first: boolean
  last: boolean
  empty: boolean
}

export interface ApiError {
  message: string
  code: string
  status: number
  timestamp: string
  errors?: ValidationError[]
}

export interface ValidationError {
  field: string
  message: string
  code: string
}

export interface PageRequest {
  page?: number
  size?: number
  sort?: string
  direction?: 'ASC' | 'DESC'
}

export interface SearchRequest {
  query: string
  page?: number
  size?: number
}
