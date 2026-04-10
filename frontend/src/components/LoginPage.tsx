import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, User, Lock, ArrowRight, Github, Twitter, Youtube } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import logo from "@/assets/images/team/logo2.png"

export default function LoginPage() {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setLoading(true)

        try {
            const response = await fetch('/api/token/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            })

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem('lsxb_token', data.access)
                localStorage.setItem('lsxb_refresh', data.refresh)
                navigate("/admin")
            } else {
                setError(data.detail || "Invalid credentials. Please try again.")
            }
        } catch (err) {
            console.error("Login Error:", err)
            setError("Connection failed. Is the backend running?")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-red-600 font-sans relative overflow-hidden flex flex-col">
            {/* Dynamic Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black/95" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-red-900/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <div className="relative z-10 px-6 h-24 flex items-center justify-between max-w-6xl mx-auto w-full">
                <Link to="/" className="flex items-center gap-3 group">
                    <img src={logo} alt="Logo" className="w-10 h-10 group-hover:scale-105 transition-transform" />
                    <span className="text-xl font-black italic tracking-tighter">San Rio</span>
                </Link>
                <Button variant="ghost" className="text-gray-500 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2 group p-0 px-4 h-10" asChild>
                    <Link to="/">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-bold tracking-widest">BACK TO HOME</span>
                    </Link>
                </Button>
            </div>

            {/* Login Form Container */}
            <div className="relative z-10 flex-grow flex items-center justify-center px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-[440px] bg-white/[0.03] backdrop-blur-3xl border border-white/5 p-10 md:p-14 rounded-[2.5rem] shadow-2xl"
                >
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-black mb-3 tracking-tighter uppercase italic">Welcome Back</h1>
                        <p className="text-gray-500 text-sm font-medium tracking-wide">Enter your credentials to access the hub</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleLogin}>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold py-3 px-4 rounded-xl text-center uppercase tracking-wider"
                            >
                                {error}
                            </motion.div>
                        )}

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Username</Label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-5 flex items-center text-gray-500 group-focus-within:text-red-500 transition-colors z-10">
                                    <User size={18} />
                                </div>
                                <Input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    className="w-full bg-white/[0.02] border-white/10 rounded-2xl py-7 pl-14 pr-6 text-sm font-medium transition-all text-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Password</Label>
                                <a href="#" className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 hover:text-red-400 transition-colors">Forgot?</a>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-5 flex items-center text-gray-500 group-focus-within:text-red-500 transition-colors z-10">
                                    <Lock size={18} />
                                </div>
                                <Input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-white/[0.02] border-white/10 rounded-2xl py-7 pl-14 pr-6 text-sm font-medium transition-all text-white"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black py-8 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-gray-200 transition-all transform active:scale-[0.98] shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2 group mt-4 h-auto"
                        >
                            {loading ? "Authenticating..." : "Login to Arena"}
                            {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                        </Button>

                        <div className="pt-6 text-center">
                            <span className="text-gray-600 text-[10px] font-black uppercase tracking-[0.2em]">Don't have an account? </span>
                            <a href="#" className="text-white text-[10px] font-black uppercase tracking-[0.2em] hover:text-red-400 transition-colors ml-1">Join the club</a>
                        </div>
                    </form>
                </motion.div>
            </div>

            {/* Footer */}
            <div className="relative z-10 p-10 flex flex-col items-center gap-6">
                <div className="flex gap-10">
                    <Twitter className="w-5 h-5 text-gray-700 hover:text-white transition-colors cursor-pointer" />
                    <Youtube className="w-5 h-5 text-gray-700 hover:text-white transition-colors cursor-pointer" />
                    <Github className="w-5 h-5 text-gray-700 hover:text-white transition-colors cursor-pointer" />
                </div>
                <p className="text-[10px] text-gray-800 font-bold uppercase tracking-[0.4em]">&copy; 2026 San Rio Ball Club</p>
            </div>
        </div>
    )
}
