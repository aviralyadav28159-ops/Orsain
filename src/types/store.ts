export type Category = 'all' | 'drops' | 'denim' | 'hoodies';

export type FitLabel = 'Boxy' | 'Relaxed' | 'True to Size';

export interface GarmentImage {
  src: string;
  alt: string;
  caption?: string;
  objectPosition?: string;
  filterClass?: string;
  scaleClass?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<Category, 'all'>;
  categoryLabel: string;
  price: number;
  editionNote: string;
  fabricWeight: string;
  colorway: string;
  shortDescription: string;
  craftDetails: string[];
  fit: FitLabel;
  /** 0 = True to Size, 50 = Relaxed, 100 = Boxy */
  fitPosition: number;
  fitAdvice: string;
  sizes: string[];
  outOfStockSizes?: string[];
  modelSpecs: {
    height: string;
    weight: string;
    chestOrWaist: string;
    wearing: string;
  };
  primaryImage: GarmentImage;
  detailImage: GarmentImage;
  hardwareImage: GarmentImage;
  featured?: boolean;
}

export interface LookbookHotspot {
  id: string;
  number: number;
  productId: string;
  label: string;
  /** Percent positions on the 3:4 portrait container */
  xPercent: number;
  yPercent: number;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface CompletedOrder {
  orderId: string;
  placedAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'upi' | 'card';
  paymentDetail: string;
  total: number;
  items: {
    productId: string;
    name: string;
    size: string;
    quantity: number;
    price: number;
    imageSrc: string;
    exchangedFrom?: string;
  }[];
}
