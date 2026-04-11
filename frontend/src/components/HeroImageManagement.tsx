import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Camera, Upload, Check, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

export interface HeroImage {
    id: number
    image: string
    is_active: boolean
    created_at: string
}

export default function HeroImageManagement() {
    const [images, setImages] = useState<HeroImage[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [formData, setFormData] = useState({ image: "", is_active: true })

    const fetchImages = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/hero-images/')
            const data = await response.json()
            setImages(data)
        } catch (error) {
            console.error("Failed to fetch hero images:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchImages()
    }, [])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }))
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('lsxb_token')
            const res = await fetch('/api/hero-images/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })
            if (res.ok) {
                fetchImages()
                setIsModalOpen(false)
                setFormData({ image: "", is_active: true })
            } else {
                alert("Operation failed. check credentials.")
            }
        } catch (error) {
            console.error("Save failed:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (confirm("Delete this hero image?")) {
            try {
                const token = localStorage.getItem('lsxb_token')
                const res = await fetch(`/api/hero-images/${id}/`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) setImages(images.filter(n => n.id !== id))
            } catch (error) {
                console.error("Delete failed:", error)
            }
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2 text-white">Hero Images</h1>
                    <p className="text-gray-500 text-sm font-medium">Manage the scrolling images displayed on the homepage.</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="bg-red-600 hover:bg-red-700 text-white px-8 py-7 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-[0_0_40px_rgba(220,38,38,0.3)] transition-all active:scale-95 h-auto">
                    <Plus size={18} /> Add Hero Image
                </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                        </div>
                    ) : images.map((img) => (
                        <motion.div layout key={img.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white/5 border border-white/10 rounded-3xl p-4 flex flex-col gap-4 hover:border-white/20 transition-all group overflow-hidden">
                            <div className="w-full aspect-square rounded-2xl bg-black overflow-hidden border border-white/5 relative">
                                {img.image ? (
                                    <img src={img.image} alt="" className="w-full h-full object-contain" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-800"><ImageIcon size={40} /></div>
                                )}
                            </div>
                            <Button variant="outline" onClick={() => handleDelete(img.id)} className="w-full bg-white/5 hover:bg-red-500/20 text-red-500 border-none rounded-xl py-6 h-auto font-black uppercase tracking-widest text-[10px] transition-all"><Trash2 size={16} className="mr-2"/> Delete</Button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-md bg-[#0a0a0a] border-white/10 rounded-[3rem] shadow-2xl p-10">
                    <DialogHeader className="mb-8"><DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Add Hero Image</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Upload Image</Label>
                            <div className="relative group/img aspect-square rounded-3xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                                {formData.image ? <img src={formData.image} alt="" className="w-full h-full object-contain" /> : <Camera className="text-gray-800" size={32} />}
                                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all">
                                    <Upload className="text-white mb-2" size={24} />
                                    <span className="text-[9px] font-black uppercase text-white">Select Image</span>
                                    <input type="file" required accept="image/*" className="hidden" onChange={handleImageChange} />
                                </label>
                            </div>
                        </div>
                        <Button type="submit" className="w-full bg-white text-black py-8 h-auto rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"><Check size={18} /> Publish</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
