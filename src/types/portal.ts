export type Role = 'warga' | 'admin';
export type ElectionType = 'RT' | 'RW';
export type ComplaintCategory = 'Keamanan' | 'Kebersihan' | 'Fasum & Jalan' | 'Ketertiban' | 'Lainnya';
export type ComplaintStatus = 'Menunggu' | 'Diproses' | 'Selesai';

export interface House {
  id: string;
  house_code: string;
  resident_name: string;
  pin?: string;
  role: Role;
  has_voted_rt: boolean;
  has_voted_rw: boolean;
  voted_rt_at: string | null;
  voted_rw_at: string | null;
  created_at: string;
}

export interface ElectionSettings {
  id: number;
  cluster_name: string;
  is_rt_open: boolean;
  is_rw_open: boolean;
  show_live_results: boolean;
  updated_at: string;
}

export interface Candidate {
  id: string;
  election_type: ElectionType;
  candidate_number: number;
  name: string;
  house_code: string;
  photo_url: string | null;
  vision: string;
  mission: string;
  created_at: string;
}

export interface VoteRecord {
  id: string;
  election_type: ElectionType;
  candidate_id: string;
  receipt_code: string;
  comment?: string | null;
  created_at: string;
}

export interface Complaint {
  id: string;
  house_code: string;
  reporter_name: string;
  category: ComplaintCategory;
  title: string;
  description: string;
  location: string;
  is_public: boolean;
  status: ComplaintStatus;
  photo_urls: string[];
  resolution_note: string | null;
  resolution_photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebNotification {
  id: string;
  target_house_code: string; // 'ALL', 'ADMIN', atau kode rumah spesifik
  title: string;
  message: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export type CashType = 'Masuk' | 'Keluar';

export interface CashEntry {
  id: string;
  type: CashType;
  title: string;
  category: string;
  amount: number;
  transaction_date: string;
  note: string | null;
  receipt_url: string | null;
  created_at: string;
}
