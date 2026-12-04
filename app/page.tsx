'use client';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';
import React from 'react';
import { useSession } from 'next-auth/react';
import { FaSpotify } from 'react-icons/fa6';
import { Card } from '@/components/ui/card';
import {
    CheckIcon,
    CopyIcon,
    LoaderCircleIcon,
    UserPlusIcon,
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import axios from 'axios';

const Page = () => {
    const session = useSession();

    React.useEffect(() => {
        console.log(session);
    }, [session]);

    const [dialogOpen, setDialogOpen] = React.useState(false);

    const copyInputRef = React.useRef<HTMLInputElement | null>(null);

    const [link, setLink] = React.useState<string>('');
    const [loading, setLoading] = React.useState(false);
    const [copyTick, setCopyTick] = React.useState(false);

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
                    <Button
                        onClick={async () => {
                            if (loading) return;
                            setLoading(true);
                            const request = await axios.get('/api/link/new');
                            setLink(
                                window.location.origin +
                                    '/share/' +
                                    request.data.id
                            );
                            setDialogOpen(true);
                            setLoading(false);
                        }}
                    >
                        {loading ? (
                            <LoaderCircleIcon className="animate-spin" />
                        ) : (
                            <UserPlusIcon />
                        )}
                        Link with friends
                    </Button>
                </Card>
            )}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Share link generated</DialogTitle>
                        <DialogDescription>
                            Copy it below and send it to a friend
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex gap-2">
                        <Input
                            readOnly
                            value={link}
                            ref={copyInputRef}
                            onClick={(event) => {
                                const element = event.currentTarget;
                                element.setSelectionRange(
                                    0,
                                    element.value.length
                                );
                                navigator.clipboard.writeText(element.value);
                            }}
                        />
                        <Button
                            size="icon"
                            onClick={() => {
                                if (!copyInputRef.current) return;
                                navigator.clipboard.writeText(
                                    copyInputRef.current.value
                                );
                                if (!copyTick) {
                                    setCopyTick(true);
                                    setTimeout(() => {
                                        setCopyTick(false);
                                    }, 3000);
                                }
                            }}
                        >
                            {copyTick ? <CheckIcon /> : <CopyIcon />}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Page;
