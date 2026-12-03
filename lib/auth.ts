//@ts-nocheck
import NextAuth, { NextAuthOptions } from 'next-auth';
import Spotify from 'next-auth/providers/spotify';
import { prisma } from '@/lib/prisma';
import { JWT } from 'next-auth/jwt';

const scopes = [
    'user-read-email',
    'user-read-private',
    'user-read-recently-played',
];

async function refreshAccessToken(token: JWT): Promise<JWT> {
    try {
        const basicAuth = Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString('base64');

        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                Authorization: `Basic ${basicAuth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: token.refreshToken as string,
            }),
        });

        const data = await response.json();
        if (!response.ok) throw data;

        return {
            ...token,
            accessToken: data.access_token,
            accessTokenExpires: Date.now() + data.expires_in * 1000,
            refreshToken: data.refresh_token ?? token.refreshToken,
        };
    } catch (error) {
        return { ...token, error: 'RefreshAccessTokenError' };
    }
}

export const authOptions: NextAuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    providers: [
        Spotify({
            clientId: process.env.SPOTIFY_CLIENT_ID!,
            clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
            authorization: `https://accounts.spotify.com/authorize?scope=${encodeURIComponent(scopes)}`,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            if (!user.email) return false;

            const dbUser = await prisma.user.upsert({
                where: { email: user.email },
                update: {
                    name: user.name,
                    accessToken: account?.access_token,
                },
                create: {
                    email: user.email,
                    name: user.name,
                    accessToken: account?.access_token,
                },
            });

            user.id = dbUser.id;

            return true;
        },
        async jwt({ token, account, user }) {
            if (account) {
                return {
                    ...token,
                    accessToken: account.access_token,
                    refreshToken: account.refresh_token,
                    id: user.id,
                    accessTokenExpires: (account.expires_at ?? 3600) * 1000,
                };
            }

            if (Date.now() < (token.accessTokenExpires as number)) return token;
            return refreshAccessToken(token);
        },
        async session({ session, token }) {
            session.accessToken = token.accessToken as string;
            session.user.id = token.id;
            return session;
        },
    },
};
