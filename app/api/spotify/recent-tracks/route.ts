import { authOptions } from '@/lib/auth';
import axios from 'axios';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!(session as any)?.accessToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 501 });
    }

    const request = await axios.get(
        'https://api.spotify.com/v1/me/player/recently-played?limit=50',
        {
            headers: {
                Authorization: `Bearer ${(session as any).accessToken}`,
            },
        }
    );

    const tracks = request.data.items.map((item: any) => ({
        id: item.track.id,
        name: item.track.name,
        artists: item.track.artists
            .map((artist: any) => artist.name)
            .join(', '),
        album: item.track.album.name,
        playedAt: item.played_at,
        image: item.track.album.images?.[0]?.url ?? null,
        url: item.track.external_urls.spotify,
    }));

    return NextResponse.json(tracks);
}
