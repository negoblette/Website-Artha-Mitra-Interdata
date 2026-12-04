import Link from 'next/link';

export const metadata = {
    title: 'Page Not Found | Artha Mitra Interdata',
    robots: { index: false, follow:false },
};


export default function NotFound() {
    return (
        <div className="flex min-h-[70vh] items-center justify-center px-4 pb-24 pt-36">
            <div className="w-full max-w-xl text-center">
                <p aria-hidden="true" className="text-[clamp(4.5rem,18vw,7.5rem)] font-extrabold leading-none tracking-tight text-[#010268]">
                    404
                </p>
                <h1 className="mt-4 text-[clamp(1.25rem,4vw,1.75rem)] font-bold text-[#010268]">
                    Page Not Found
                </h1>
                <p className="mt-3 text-base leading-relaxed text-gray-500">
                    The page you are looking for does not exist or is no longer available.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-[#010268] bg-[#010268] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#0a0b85] hover:bg-[#0a0b85]"
                    >
                        Back to Home
                    </Link>
                    <Link
                        href="/contact"
                        className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-[#010268] px-7 py-2.5 text-sm font-semibold text-[#010268] transition-colors hover:bg-[#010268] hover:text-white"
                    >
                        Contact Us
                    </Link>
                </div>
            </div>
        </div>
    );
}