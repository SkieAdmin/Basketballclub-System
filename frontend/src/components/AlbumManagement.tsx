import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Edit2, Search, Check, Video, Play, ExternalLink, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

export interface AlbumMedia {
    id: number
    title: string
    video_url: string
    description: string
    created_at: string
}

export default function AlbumManagement() {
    const [mediaItems, setMediaItems] = useState<AlbumMedia[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingMedia, setEditingMedia] = useState<AlbumMedia | null>(null)

    const [formData, setFormData] = useState({
        title: "",
        video_url: "",
        description: ""
    })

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

    useEffect(() => {
        fetchMedia()
    }, [])

    const filteredMedia = mediaItems.filter(m =>
        m.title.toLowerCase().includes(search.toLowerCase()) || 
        (m.description && m.description.toLowerCase().includes(search.toLowerCase()))
    )

    const handleOpenModal = (media?: AlbumMedia) => {
        if (media) {
            setEditingMedia(media)
            setFormData({
                title: media.title || "",
                video_url: media.video_url || "",
                description: media.description || ""
            })
        } else {
            setEditingMedia(null)
            setFormData({
                title: "",
                video_url: "",
                description: ""
            })
        }
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const method = editingMedia ? 'PUT' : 'POST'
            const url = editingMedia
                ? `/api/albums/${editingMedia.id}/`
                : '/api/albums/'

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (res.ok) {
                fetchMedia()
                setIsModalOpen(false)
            } else {
                alert("Operation failed. check credentials.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm("Delete this video from the album?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/albums/${id}/`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    setMediaItems(mediaItems.filter(n => n.id !== id))
                }
            } catch (error) {
                console.error("Delete failed:", error)
            }
        }
    }
    
    // Helper to extract a YouTube embed URL if a standard link is provided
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

    const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, video_url: reader.result as string }))
            }
            reader.readAsDataURL(file)
        }
    }

    const handleView = async (url: string) => {
        if (!url) return;
        if (url.startsWith('data:video/')) {
            try {
                const res = await fetch(url);
                const blob = await res.blob();
                const blobUrl = URL.createObjectURL(blob);
                window.open(blobUrl, '_blank');
            } catch (error) {
                console.error("Failed to open local video component:", error);
            }
        } else {
            window.open(url, '_blank');
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2 text-white">Album Management</h1>
                    <p className="text-gray-500 text-sm font-medium">Manage videos and highlight reels displayed in the public album.</p>
                </div>
                <Button onClick={() => handleOpenModal()} className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto">
                    <Plus size={18} /> Add Video
                </Button>
            </div>

            <div className="relative group max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search videos..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-4 text-sm focus:border-red-500/50 transition-all font-bold text-white"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                        </div>
                    ) : filteredMedia.map((media) => (
                        <motion.div layout key={media.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col gap-4 hover:border-white/20 transition-all group overflow-hidden">
                            <div className={`w-full rounded-2xl bg-black overflow-hidden border border-white/5 relative group/vid flex items-center justify-center ${media.video_url && media.video_url.startsWith('data:video/') ? '' : 'aspect-video'}`}>
                                {media.video_url && media.video_url.startsWith('data:video/') ? (
                                    <video 
                                        src={media.video_url} 
                                        className="w-full h-auto max-h-[300px] object-contain pointer-events-none opacity-60 group-hover/vid:opacity-100 transition-opacity"
                                        muted
                                        loop
                                    />
                                ) : media.video_url ? (
                                    <iframe 
                                        src={getEmbedUrl(media.video_url)} 
                                        className="w-full h-full object-cover pointer-events-none opacity-60 group-hover/vid:opacity-100 transition-opacity"
                                        title={media.title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-800"><Video size={60} /></div>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="w-12 h-12 bg-red-600/90 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.5)] opacity-0 group-hover/vid:opacity-100 transition-all transform scale-50 group-hover/vid:scale-100">
                                        <Play size={20} className="text-white ml-1" />
                                    </div>
                                </div>
                            </div>
                            <div className="text-center mt-2 flex-grow">
                                <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-1 line-clamp-1">{media.title || "Untitled Video"}</h3>
                                {media.description && <p className="text-[10px] text-gray-500 uppercase tracking-[0.1em] font-medium line-clamp-2">{media.description}</p>}
                            </div>
                            <div className="flex gap-2 justify-center mt-4">
                                <Button variant="outline" onClick={() => handleView(media.video_url)} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><ExternalLink size={16} className="mr-2"/> View</Button>
                                <Button variant="outline" onClick={() => handleOpenModal(media)} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><Edit2 size={16} className="mr-2"/> Edit</Button>
                                <Button variant="outline" onClick={() => handleDelete(media.id)} className="flex-1 bg-white/5 hover:bg-red-500/20 text-red-500 border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><Trash2 size={16} className="mr-2"/> Delete</Button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-md bg-[#0a0a0a] border-white/10 rounded-[3rem] shadow-2xl p-10">
                    <DialogHeader className="mb-8"><DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">{editingMedia ? "Edit Video" : "Add Video"}</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Video Title</Label>
                            <Input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all" placeholder="e.g. Championship Highlights" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Video Source (URL or Upload)</Label>
                            <div className="flex items-center gap-3">
                                <Input required value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all font-mono flex-grow" placeholder="https://www.youtube.com/watch?v=..." />
                                <div className="relative group/upload h-[58px] aspect-square bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center overflow-hidden hover:border-red-500/50 transition-all shrink-0 cursor-pointer">
                                    <Upload className="text-gray-400 group-hover/upload:text-white" size={24} />
                                    <input type="file" accept="video/*" onChange={handleVideoChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                </div>
                            </div>
                            {formData.video_url.startsWith('data:video/') && <p className="text-[10px] font-bold text-red-500 ml-1 mt-1">Video file attached. Large files may take time to upload.</p>}
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Description (Optional)</Label>
                            <Input value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="bg-white/5 border-white/10 rounded-2xl py-7 px-6 text-sm font-bold text-white focus:border-red-500/50 transition-all" placeholder="Short description of the video..." />
                        </div>
                        <Button type="submit" className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 mt-4"><Check size={18} /> {editingMedia ? "Save Changes" : "Publish to Album"}</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
