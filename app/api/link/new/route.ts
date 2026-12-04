import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!(session as any)?.accessToken || !session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 501 });
    }

    const link = await prisma.shareLink.create({
        data: {
            user_id: (session?.user as any)?.id,
        },
    });

    return NextResponse.json({ ...link });
}
