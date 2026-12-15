import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Plata-Life — Finanzas y bienestar',
    short_name: 'Plata-Life',
    description: 'Organiza tus finanzas, registra tus entrenamientos y construye hábitos sostenibles.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#06110e',
    theme_color: '#06110e',
    orientation: 'portrait-primary',
    categories: ['finance', 'health'],
    prefer_related_applications: false,
    icons: [
      {
        src: '/icons/plata-life-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  };
}
