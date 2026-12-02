// @ts-nocheck
import NextAuth, { NextAuthOptions } from 'next-auth';
import Spotify from 'next-auth/providers/spotify';

export const authOptions: NextAuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    providers: [
        Spotify({
            clientId: process.env.SPOTIFY_CLIENT_ID,
            clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
        }),
    ],
};
