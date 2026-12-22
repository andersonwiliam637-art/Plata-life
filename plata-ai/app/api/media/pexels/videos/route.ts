import { NextRequest, NextResponse } from 'next/server';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

type PexelsVideo = {
  id: number;
  url: string;
  duration: number;
  image: string;
  user?: { name?: string; url?: string };
  video_files?: Array<{
    link?: string;
    file_type?: string;
    quality?: string;
    width?: number;
    height?: number;
  }>;
};

export async function GET(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'La biblioteca de videos aún no está conectada. Falta configurar PEXELS_API_KEY en el entorno Preview.' },
      { status: 503 },
    );
  }

  const query = (request.nextUrl.searchParams.get('query') ?? '').trim().slice(0, 100);
  if (query.length < 3) {
    return NextResponse.json({ error: 'Especifica un ejercicio para buscar su demostración.' }, { status: 400 });
  }

  try {
    const endpoint = new URL('https://api.pexels.com/v1/videos/search');
    endpoint.searchParams.set('query', query);
    endpoint.searchParams.set('per_page', '5');
    endpoint.searchParams.set('orientation', 'portrait');
    endpoint.searchParams.set('size', 'medium');
    endpoint.searchParams.set('locale', 'es-ES');

    const response = await fetch(endpoint, {
      headers: { Authorization: apiKey },
      next: { revalidate: 60 * 60 * 12 },
    });
    if (!response.ok) {
      console.error('Pexels API returned status', response.status);
      return NextResponse.json({ error: 'El proveedor de videos no respondió correctamente. Inténtalo más tarde.' }, { status: 502 });
    }

    const payload = await response.json() as { videos?: PexelsVideo[] };
    const videos = (payload.videos ?? []).map((video) => {
      const files = (video.video_files ?? [])
        .filter((file) => file.file_type === 'video/mp4' && Boolean(file.link))
        .sort((a, b) => {
          const aScore = (a.width ?? 0) * (a.height ?? 0);
          const bScore = (b.width ?? 0) * (b.height ?? 0);
          return Math.abs(aScore - 921600) - Math.abs(bScore - 921600);
        });
      return {
        id: video.id,
        pageUrl: video.url,
        durationSeconds: video.duration,
        posterUrl: video.image,
        videoUrl: files[0]?.link ?? null,
        authorName: video.user?.name ?? 'Autor de Pexels',
        authorUrl: video.user?.url ?? null,
        license: 'Pexels License',
        source: 'Pexels',
      };
    }).filter((video) => video.videoUrl && video.pageUrl);

    return NextResponse.json({
      provider: 'Pexels',
      providerUrl: 'https://www.pexels.com',
      licenseUrl: 'https://www.pexels.com/license/',
      checkedAt: new Date().toISOString(),
      videos,
    }, { headers: { 'Cache-Control': 'private, max-age=300' } });
  } catch (error) {
    console.error('Pexels video search failed', error);
    return NextResponse.json({ error: 'No se pudo consultar la biblioteca de videos.' }, { status: 503 });
  }
}
