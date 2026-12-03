'use client';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';
import React from 'react';
import { useSession } from 'next-auth/react';
import { FaSpotify } from 'react-icons/fa6';
import { Card } from '@/components/ui/card';
import { UserPlusIcon } from 'lucide-react';

const Page = () => {
    const session = useSession();

    React.useEffect(() => {
        console.log(session);
    }, [session]);
    return (
        <div className="flex flex-col items-center justify-center h-screen gap-2">
            <div className="flex flex-col items-center justify-center">
                <h1 className="font-bold text-3xl">SpotIt</h1>
                <p>Compare your listening habits with friends</p>
            </div>
            {session.status === 'unauthenticated' && (
                <Button
                    onClick={() => {
                        signIn('spotify', {
                            callbackUrl: process.env.NEXTAUTH_URL,
                        });
                    }}
                >
                    <FaSpotify />
                    Connect Spotify
                </Button>
            )}
            {session.status === 'authenticated' && (
                <Card className="p-2">
                    <span className="flex justify-center items-center gap-1">
                        Logged in as{' '}
                        <img
                            className="h-8 w-8 rounded-md"
                            src={session.data.user?.image!}
                            alt="User profile"
                        />{' '}
                        <p className="font-bold">{session.data.user?.name}</p>
                    </span>
                    <Button onClick={() => setDialogOpen(true)}>
                        <UserPlusIcon /> Link with friends
                    </Button>
                </Card>
            )}
        </div>
    );
};

export default Page;
