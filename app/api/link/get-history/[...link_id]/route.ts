import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import axios from 'axios';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
    request: NextRequest,
    {
        params,
    }: {
        params: Promise<{ link_id: string[] }>;
    }
) {
    const link_id = (await params).link_id[0];

    const dbLink = await prisma.shareLink.findFirst({
        where: {
            id: link_id,
        },
    });

    const dbUser = await prisma.user.findFirst({
        where: {
            id: dbLink?.user_id,
        },
    });

    const spotify_request = await axios.get(
        'https://api.spotify.com/v1/me/player/recently-played?limit=50',
        {
            headers: {
                Authorization: `Bearer ${dbUser?.accessToken}`,
            },
        }
    );

    const tracks = spotify_request.data.items.map((item: any) => ({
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

    return NextResponse.json({ user_id: dbUser!.id, tracks });
}
