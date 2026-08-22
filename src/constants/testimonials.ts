import type { Testimonial } from '../types/testimonial';

export const testimonials: Testimonial[] = [
  {
    id: 1,
    content: "Netarhat sunrise from Magnolia Point was the calmest morning of the year. Pine wind, no crowds, and the demo booking made it easy to lock seats from Ranchi.",
    author: "Anjali Kujur",
    role: "Traveler",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4"
  },
  {
    id: 2,
    content: "Upper Ghagri trek plus the orchard path was exactly the eco-adventure we wanted. Guide knew every bird call. Will do Lower Ghagri next.",
    author: "Rohit Minz",
    role: "Trekker",
    image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8c9"
  },
  {
    id: 3,
    content: "Hargaddi Chokahatu is staggering — thousands of Munda stones. Our interpreter explained the burial field without turning it into a circus.",
    author: "Priya Munda",
    role: "Heritage walker",
    image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e"
  },
  {
    id: 4,
    content: "Khunti homestay felt like staying with family. Courtyard dinner, farm walk at dawn. Not a hotel, and that is the point.",
    author: "Sameer Toppo",
    role: "Traveler",
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e"
  },
  {
    id: 5,
    content: "Saranda is a sea of sal. Quiet trail, elephants far off, and a naturalist who actually knew the forest. Jharkhand-only was the right call.",
    author: "Neha Tirkey",
    role: "Explorer",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e"
  }
] as const;
