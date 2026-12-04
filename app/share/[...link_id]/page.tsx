'use client';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import React from 'react';

type Track = {
    id: string;
    name: string;
    artists: string[];
    album: string;
    playedAt: number;
    image: string;
    url: string;
};

const Page = ({ params }: { params: Promise<{ link_id: string[] }> }) => {
    const session = useSession();

    const [value, setValue] = React.useState<string | null>(null);
    const [listeningHistory, setListeningHistory] = React.useState<Track[]>([]);
    const [sharedListeningHistory, setSharedListeningHistory] = React.useState<
        Track[]
    >([]);
    const [sharedUserId, setSharedUserId] = React.useState('');

    React.useEffect(() => {
        (async () => {
            if (session.status !== 'authenticated') return;
            const request = await axios.get('/api/spotify/recent-tracks');

            setListeningHistory(request.data);
        })();
    }, [session]);

    React.useEffect(() => {
        (async () => {
            const { link_id } = await params;

            setValue(link_id[0]);
        })();
    }, []);

    React.useEffect(() => {
        if (value) {
            (async () => {
                const request = await axios.get(
                    `/api/link/get-history/${value}`
                );
                setSharedUserId(request.data.user_id);
                setSharedListeningHistory(request.data.tracks);
            })();
        }
    }, [value]);

    const [similarTracks, setSimilarTracks] = React.useState<Track[]>([]);

    React.useEffect(() => {
        if (!listeningHistory || !sharedListeningHistory) return;

        const map1 = new Map<Track['id'], { item: Track; count: number }>();
        const counts2 = new Map<Track['id'], number>();

        for (const item of listeningHistory) {
            const existing = map1.get(item.id);
            if (existing) {
                existing.count += 1;
            } else {
                map1.set(item.id, { item, count: 1 });
            }
        }

        for (const item of sharedListeningHistory) {
            counts2.set(item.id, (counts2.get(item.id) ?? 0) + 1);
        }

        const shared: { item: Track; total: number }[] = [];

        for (const [id, { item, count: count1 }] of map1) {
            const count2 = counts2.get(id);
            if (count2 !== undefined) {
                shared.push({ item, total: count1 + count2 });
            }
        }

        setSimilarTracks(
            shared.sort((a, b) => b.total - a.total).map(({ item }) => item)
        );
    }, [sharedListeningHistory, listeningHistory]);

    return (
        <div className="flex flex-col justify-center items-center w-screen h-screen">
            {session.status === 'unauthenticated' ? (
                <p>
                    Error! You are not logged in! Log in to the site{' '}
                    <Link
                        href="/"
                        className="hover:underline text-muted-foreground"
                    >
                        here
                    </Link>
                </p>
            ) : (
                <>
                    {session &&
                    session.data &&
                    session.data.user &&
                    (session.data.user as any).id === sharedUserId ? (
                        <p>Cannot compare listening history to yourself!</p>
                    ) : (
                        <>
                            {similarTracks.length === 0 ? (
                                <p>No similar tracks found!</p>
                            ) : (
                                <>
                                    <p className="font-bold text-2xl">
                                        Similar Tracks
                                    </p>
                                    {similarTracks.map((item, i) => (
                                        <div
                                            className="flex justify-center items-center gap-2 p-2"
                                            key={i}
                                        >
                                            <img
                                                src={item.image}
                                                alt=""
                                                className="h-[100px] aspect-squar rounded-md"
                                            />
                                            <p className="font-bold">
                                                {item.name}
                                            </p>
                                        </div>
                                    ))}
                                </>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
};

export default Page;
