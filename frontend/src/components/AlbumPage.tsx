import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, ExternalLink, Video } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import logo from "@/assets/images/team/logo2.png"

interface AlbumMedia {
    id: number
    title: string
    video_url: string
    description: string
    created_at: string
}

const MediaCard = ({ media, index, getEmbedUrl }: { media: AlbumMedia, index: number, getEmbedUrl: (url: string) => string }) => {
    const isNative = media.video_url && media.video_url.startsWith('data:video/');
    const iframeSrc = getEmbedUrl(media.video_url);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="group flex flex-col"
        >
            <div className={`relative w-full rounded-3xl overflow-hidden bg-black border border-white/5 hover:border-red-600/50 transition-all duration-500 shadow-2xl z-10 group-hover:shadow-[0_20px_60px_rgba(220,38,38,0.15)] group-hover:-translate-y-2 flex items-center justify-center ${isNative ? '' : 'aspect-video'}`}>
                {isNative ? (
                    <video
                        src={media.video_url}
                        className="w-full h-auto max-h-[80vh] z-10 bg-black object-contain"
                        controls
                        playsInline
                    />
                ) : (
                    <iframe
                        src={iframeSrc}
                        className="w-full h-full z-10"
                        title={media.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                )}
            </div>
            <div className="mt-6 flex flex-col items-center text-center">
                <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white hover:text-red-500 transition-colors cursor-pointer mb-2">
                    {media.title || "Untitled Presentation"}
                </h3>
                <p className="text-sm font-medium text-gray-500 max-w-md line-clamp-3 leading-relaxed">
                    {media.description}
                </p>
                <Button
                    variant="outline"
                    onClick={() => window.open(media.video_url, '_blank')}
                    className="mt-6 bg-white/5 hover:bg-red-600 hover:text-white hover:border-red-600 text-gray-400 border-white/10 rounded-xl py-6 px-10 h-auto font-black uppercase tracking-[0.3em] text-[10px] transition-all"
                >
                    <ExternalLink size={16} className="mr-3" /> Open Original
                </Button>
            </div>
        </motion.div>
    );
};

export default function AlbumPage() {
    const [mediaItems, setMediaItems] = useState<AlbumMedia[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchMedia = async () => {
            setLoading(true)
            try {
                const response = await fetch('/api/albums/')
                const data = await response.json()
                setMediaItems(data)
            } catch (error) {
                console.error("Failed to fetch albums:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchMedia()
    }, [])

    // Helper to extract a proper YouTube embed URL
    const getEmbedUrl = (url: string) => {
        if (!url) return "";
        try {
            if (url.includes('youtube.com/watch?v=')) {
                return url.replace('watch?v=', 'embed/').split('&')[0];
            } else if (url.includes('youtu.be/')) {
                return url.replace('youtu.be/', 'youtube.com/embed/').split('?')[0];
            }
            return url;
        } catch (e) {
            return url;
        }
    }

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-red-600/30 overflow-hidden flex flex-col relative pb-32">
            {/* Background Aesthetics */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-red-600/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-white/5 sticky top-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 md:h-20">
                    <div className="flex justify-start w-full md:w-auto">
                        <Link to="/" className="inline-flex items-center gap-2 group text-gray-400 hover:text-white transition-all md:bg-transparent px-3 py-1.5 md:p-0 rounded-lg bg-white/5">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Back to Arena</span>
                        </Link>
                    </div>

                    <div className="flex items-center justify-center gap-3 md:gap-4 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
                        <div className="w-10 h-10 flex shrink-0 items-center justify-center p-1.5 bg-white/5 rounded-xl border border-white/10 shadow-2xl">
                            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                        </div>
                        <h1 className="text-xl md:text-2xl font-black italic tracking-tighter uppercase whitespace-nowrap overflow-hidden text-ellipsis">
                            SAN RIO <span className="text-gray-500">ALBUM</span>
                        </h1>
                    </div>

                    <div className="hidden md:block w-32" />
                </div>
            </div>

            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-16 flex-grow w-full">
                <div className="mb-16 text-center max-w-2xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 mb-6 tracking-[0.3em] uppercase w-auto mx-auto shadow-[0_0_20px_rgba(220,38,38,0.2)]"
                    >
                        <Video size={14} className="animate-pulse" />
                        Media Gallery
                    </motion.div>
                    <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter mb-4 leading-none bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent pb-2">
                        Video Highlights
                    </h1>
                    <p className="text-gray-500 font-medium italic mt-4 max-w-lg mx-auto text-sm md:text-base leading-relaxed">
                        Re-live the greatest moments, interviews, and highlights from entirely across the San Rio Basketball organization.
                    </p>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-6">
                        <div className="relative w-16 h-16">
                            <div className="absolute inset-0 border-4 border-red-500/10 rounded-full" />
                            <div className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
                        </div>
                        <p className="text-gray-500 font-black uppercase tracking-[0.4em] italic text-[10px] animate-pulse">Loading Video Archives...</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-12"
                    >
                        <AnimatePresence mode="popLayout">
                            {mediaItems.map((media, index) => (
                                <MediaCard key={media.id} media={media} index={index} getEmbedUrl={getEmbedUrl} />
                            ))}
                        </AnimatePresence>

                        {mediaItems.length === 0 && (
                            <div className="col-span-full py-32 text-center flex flex-col items-center">
                                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
                                    <Video className="w-10 h-10 text-gray-700" />
                                </div>
                                <h3 className="text-2xl font-black uppercase italic tracking-tighter text-gray-600 mb-2">The Album is Empty</h3>
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-700">Check back later for new highlights</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </main>
        </div>
    )
}
