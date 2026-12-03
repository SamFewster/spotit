import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!(session as any)?.accessToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 501 });
    }

    const response = await fetch(
        'https://api.spotify.com/v1/me/player/recently-played?limit=50',
        {
            headers: {
                Authorization: `Bearer ${(session as any).accessToken}`,
            },
            cache: 'no-store',
        }
    );

    if (!response.ok)
        return NextResponse.json(
            { error: 'Failed to fetch Spotify history' },
            { status: response.status }
        );

    return NextResponse.json((await response.json()).items);
}
