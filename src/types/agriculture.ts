export type Language = 'gu' | 'en';

export type AppView = 'welcome' | 'viewer' | 'admin-login' | 'admin-dashboard';

export type AgricultureCategory =
  | 'groundnut'
  | 'cotton'
  | 'sesame'
  | 'wheat'
  | 'seeds'
  | 'fertilizers'
  | 'irrigation'
  | 'diseases_pests'
  | 'harvesting'
  | 'farming_techniques';

export type CalculatorId =
  | 'seed'
  | 'fertilizer'
  | 'expense'
  | 'irrigation'
  | 'production'
  | 'rainfall';

export interface BaseContentDocument {
  id: string;
  title: string;
  description: string;
  language: Language;
  category: string;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  createdBy: string;
  isDemo?: boolean;
}

export interface WeatherReport extends BaseContentDocument {
  temperatureC: number;
  rainfallMm: number;
  windKmh: number;
  humidityPercent: number;
  warningText: string;
  reportDate: string;
  imageUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
}

export interface AgricultureArticle extends BaseContentDocument {
  category: AgricultureCategory;
  summary: string;
  imageUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
}

export interface GovernmentScheme extends BaseContentDocument {
  eligibility: string;
  requiredDocuments: string[];
  officialUrl: string;
  officialLabel: string;
}

export interface MarketPrice extends BaseContentDocument {
  cropName: string;
  priceInr: number;
  unit: string;
  marketSource: string;
  priceDate: string;
}

export interface Announcement extends BaseContentDocument {
  imageUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
}

export interface AppNotification extends BaseContentDocument {
  priority: 'normal' | 'alert';
}

export interface AttachmentPreview {
  title: string;
  type: 'image' | 'pdf';
  url: string;
  fileName?: string;
}
