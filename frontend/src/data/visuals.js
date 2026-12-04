import {
  Carrot,
  Citrus,
  Wheat,
  Flame,
  TreePalm,
  Salad,
  Bean,
  Flower2,
  Sprout,
  Leaf,
  Milk,
  ShoppingBasket,
} from 'lucide-react';
import { images, photo } from './catalog';
export const farmHero = '/images/farm-hero.png';
export const categoryArt = {
  Vegetables: { image: images.hero, icon: Carrot },
  Fruits: { image: images.mango, icon: Citrus },
  'Rice & Grains': { image: images.rice, icon: Wheat },
  Spices: { image: images.spices, icon: Flame },
  'Coconut Products': { image: images.coconut, icon: TreePalm },
  'Leafy Greens': { image: images.greens, icon: Salad },
  Pulses: { image: photo('photo-1515543904379-3d757afe72e4'), icon: Bean },
  Herbs: { image: images.greens, icon: Flower2 },
  Seeds: { image: images.rice, icon: Sprout },
  'Organic Products': { image: photo('photo-1416879595882-3373a0480b5b'), icon: Leaf },
  Dairy: { image: photo('photo-1563636619-e9143da7973b'), icon: Milk },
  'Other Farm Products': { image: images.hero, icon: ShoppingBasket },
};
