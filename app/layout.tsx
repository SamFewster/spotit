import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import ClientProvider from '@/components/client-provider';
import { ModeToggle } from '@/components/mode-toggle';
import { ThemeProvider } from '@/components/theme-provider';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: 'SpotIt',
    description: 'Compare your listening habits with friends!',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
            suppressHydrationWarning
        >
            <ClientProvider>
                <body className="min-h-full flex flex-col">
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="system"
                        enableSystem
                        disableTransitionOnChange
                    >
                        {children}
                        <div className="fixed h-screen w-screen select-none cursor-events-non pointer-events-none flex justify-end items-start p-5 z-0">
                            <ModeToggle />
                        </div>
                    </ThemeProvider>
                </body>
            </ClientProvider>
        </html>
    );
}
