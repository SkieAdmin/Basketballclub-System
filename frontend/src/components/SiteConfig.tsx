import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Save, AlertCircle, CheckCircle2, Megaphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function SiteConfig() {
    const [heroAlert, setHeroAlert] = useState("")
    const [settingsId, setSettingsId] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/site-settings/')
                const data = await res.json()
                const alert = data.find((s: any) => s.key === 'hero_alert')
                if (alert) {
                    setHeroAlert(alert.value)
                    setSettingsId(alert.id)
                }
            } catch (e) {
                console.error("Settings fetch failed", e)
                setError("Failed to load settings")
            } finally {
                setLoading(false)
            }
        }
        fetchSettings()
    }, [])

    const handleSave = async () => {
        setSaving(true)
        setError(null)
        setSuccess(null)

        try {
            const url = settingsId
                ? `/api/site-settings/${settingsId}/`
                : '/api/site-settings/'

            const method = settingsId ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('lsxb_token')}`
                },
                body: JSON.stringify({
                    key: 'hero_alert',
                    value: heroAlert
                })
            })

            if (res.ok) {
                const data = await res.json()
                setSettingsId(data.id)
                setSuccess("Banner text updated successfully!")
                setTimeout(() => setSuccess(null), 3000)
            } else {
                setError("Update failed. Check your permissions.")
            }
        } catch (e) {
            setError("Connection error")
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    return (
        <div className="max-w-4xl mx-auto">
            <header className="mb-10">
                <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2">Site Configuration</h2>
                <p className="text-gray-500 font-medium">Manage global banner text and home page alerts.</p>
            </header>

            <div className="grid gap-8">
                {/* Hero Alert Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 md:p-12"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-red-600/10 rounded-2xl flex items-center justify-center border border-red-600/20">
                            <Megaphone className="text-red-500" size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black uppercase tracking-tight">Announcement Banner</h3>
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Appears at the top of the home page</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Banner Text</Label>
                            <Input
                                value={heroAlert}
                                onChange={(e) => setHeroAlert(e.target.value)}
                                placeholder="e.g. SEASON 4 • Coming Soon"
                                className="bg-white/5 border-white/10 rounded-2xl py-8 px-6 text-sm font-bold focus:ring-red-600 transition-all uppercase tracking-widest"
                            />
                            <p className="text-[9px] text-gray-600 font-black uppercase tracking-widest italic ml-1">
                                TIP: Use symbols like • or | to separate parts of the text.
                            </p>
                        </div>

                        {error && (
                            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest py-4 px-6 rounded-2xl">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest py-4 px-6 rounded-2xl">
                                <CheckCircle2 size={16} />
                                {success}
                            </div>
                        )}

                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-2xl px-10 py-8 h-auto font-black uppercase tracking-[0.2em] text-[10px] transition-all shadow-[0_10px_30px_rgba(220,38,38,0.2)] disabled:opacity-50 flex items-center gap-3"
                        >
                            <Save size={18} />
                            {saving ? "SAVING CHANGES..." : "PUBLISH UPDATE"}
                        </Button>
                    </div>
                </motion.div>

                {/* Preview Section */}
                <div className="px-12 py-8 bg-black border border-white/5 rounded-3xl">
                    <h4 className="text-[9px] font-black text-gray-700 uppercase tracking-[0.4em] mb-6 italic">LIVE PREVIEW</h4>
                    <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-red-600/10 border border-red-600/30 rounded-full text-[10px] font-black text-red-500 tracking-[0.3em] uppercase opacity-80 backdrop-blur-sm">
                        <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse" />
                        <span>{heroAlert || "PREVIEW TEXT"}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
