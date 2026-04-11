import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    LayoutDashboard,
    Users,
    Trophy,
    Calendar,
    Settings,
    LogOut,
    Search,
    ChevronDown,
    Plus,
    Shirt,
    Zap,
    Menu,
    X,
    Camera
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Link } from "react-router-dom"
import logo from "@/assets/images/team/logo2.png"
import TeamManagement from "./TeamManagement"
import PlayerManagement from "./PlayerManagement"
import ScheduleManagement from "./ScheduleManagement"
import TournamentManagement from "./TournamentManagement"
import JerseyManagement from "./JerseyManagement"
import TuneUpManagement from "./TuneUpManagement"
import DrafteeManagement from "./DrafteeManagement"
import NewsManagement from "./NewsManagement"
import StandingsManagement from "./StandingsManagement"
import HeroImageManagement from "./HeroImageManagement"
import BallclubOfficerManagement from "./BallclubOfficerManagement"
import AlbumManagement from "./AlbumManagement"
import SiteConfig from "./SiteConfig"
import { UserCheck, Newspaper, ListTodo, Lock, Eye, EyeOff, Video } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"


export default function AdminDashboard() {
    const [isTeamsOpen, setIsTeamsOpen] = useState(false)
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('admin_active_tab') || "Dashboard")
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(() => localStorage.getItem('admin_selected_team_id'))
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
    const [oldPassword, setOldPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [passError, setPassError] = useState<string | null>(null)
    const [passSuccess, setPassSuccess] = useState<string | null>(null)
    const [passLoading, setPassLoading] = useState(false)
    const [showOldPassword, setShowOldPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    useEffect(() => {
        localStorage.setItem('admin_active_tab', activeTab)
    }, [activeTab])

    useEffect(() => {
        if (selectedTeamId) {
            localStorage.setItem('admin_selected_team_id', selectedTeamId)
        } else {
            localStorage.removeItem('admin_selected_team_id')
        }
    }, [selectedTeamId])
    const [teams, setTeams] = useState<any[]>([])

    // Sync teams for sidebar
    useEffect(() => {
        const fetchTeams = async () => {
            try {
                const res = await fetch('/api/teams/')
                const data = await res.json()
                setTeams(data)
            } catch (e) {
                console.error("Dashboard team fetch failed", e)
            }
        }
        fetchTeams()
    }, [activeTab]) // Re-fetch when activeTab changes to reflect deletions/additions from TeamManagement

    const renderContent = () => {
        switch (activeTab) {
            case "Teams":
                return <TeamManagement />
            case "Players":
                return <PlayerManagement selectedTeamId={selectedTeamId} />
            case "Schedule":
                return <ScheduleManagement />
            case "Tournament":
                return <TournamentManagement />
            case "Jersey":
                return <JerseyManagement />
            case "Tune-ups":
                return <TuneUpManagement />
            case "News":
                return <NewsManagement />
            case "Draftees":
                return <DrafteeManagement />
            case "Standings":
                return <StandingsManagement />
            case "Hero Images":
                return <HeroImageManagement />
            case "Ballclub Officers":
                return <BallclubOfficerManagement />
            case "Albums":
                return <AlbumManagement />
            case "Site Config":
                return <SiteConfig />
            case "Dashboard":
            default:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 text-gray-700">
                            <LayoutDashboard size={48} />
                        </div>
                        <h2 className="text-xl font-black italic uppercase tracking-tight mb-2">Welcome to your Portal</h2>
                        <p className="text-gray-500 max-w-sm font-medium">Select a section from the sidebar to start managing your basketball hub.</p>
                    </div>
                )
        }
    }

    return (
        <div className="min-h-screen bg-[#080808] text-white font-sans flex text-sm sm:text-base">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileSidebarOpen(false)}
                        className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside className={`w-64 bg-black border-r border-white/5 flex flex-col fixed inset-y-0 left-0 z-50 shadow-[20px_0_50px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-in-out md:translate-x-0 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-7 pb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 relative">
                            <div className="absolute inset-0 bg-red-600/20 rounded-lg blur-lg" />
                            <img src={logo} alt="Logo" className="w-full h-full relative z-10 drop-shadow-2xl" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-black italic tracking-tighter leading-none whitespace-nowrap text-white">SAN RIO</span>
                            <div className="flex flex-col mt-0.5">
                                <span className="text-[6.5px] uppercase tracking-[0.4em] text-red-600 font-black leading-none">BASKETBALL</span>
                                <span className="text-[6.5px] uppercase tracking-[0.4em] text-red-600 font-black leading-none mt-0.5">CLUB</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setIsMobileSidebarOpen(false)} className="md:hidden text-gray-500 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-grow px-4 space-y-1.5 mt-4 overflow-y-auto custom-scrollbar pb-10">
                    {[
                        { label: "Dashboard", icon: LayoutDashboard },
                        { label: "Teams", icon: Trophy, isDropdown: true },
                        { label: "Players", icon: Users },
                        { label: "Tournament", icon: Trophy },
                        { label: "Schedule", icon: Calendar },
                        { label: "Jersey", icon: Shirt },
                        { label: "Tune-ups", icon: Zap },
                        { label: "Draftees", icon: UserCheck },
                        { label: "News", icon: Newspaper },
                        { label: "Standings", icon: ListTodo },
                        { label: "Hero Images", icon: Camera },
                        { label: "Ballclub Officers", icon: UserCheck },
                        { label: "Albums", icon: Video },
                        { label: "Site Config", icon: LayoutDashboard },
                        { label: "Settings", icon: Settings },
                    ].map((item: any) => (
                        <div key={item.label}>
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    if (item.label === "Settings") {
                                        setIsPasswordModalOpen(true)
                                        setIsMobileSidebarOpen(false)
                                        return
                                    }
                                    if (!item.isDropdown) setIsMobileSidebarOpen(false)
                                    setActiveTab(item.label)
                                    if (item.label === "Players") setSelectedTeamId(null)
                                    if (item.isDropdown) setIsTeamsOpen(!isTeamsOpen)
                                }}
                                className={`w-full flex items-center justify-between px-6 py-5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all h-auto ${activeTab === item.label && item.label !== "Settings"
                                    ? "bg-red-600 text-white shadow-[0_10px_30px_rgba(220,38,38,0.2)] hover:bg-red-700 hover:text-white"
                                    : "text-gray-500 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <item.icon size={18} />
                                    {item.label}
                                </div>
                                {item.isDropdown && (
                                    <ChevronDown size={16} className={`transition-transform duration-300 ${isTeamsOpen ? 'rotate-180' : ''}`} />
                                )}
                            </Button>

                            {item.isDropdown && (
                                <AnimatePresence>
                                    {isTeamsOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: "easeInOut" }}
                                            className="overflow-hidden flex flex-col gap-1 px-4 py-2"
                                        >
                                            <Button
                                                variant="ghost"
                                                onClick={() => {
                                                    setActiveTab("Teams")
                                                    setIsMobileSidebarOpen(false)
                                                }}
                                                className="w-full text-left text-[10px] font-black uppercase tracking-widest text-red-500 py-6 h-auto pl-9 rounded-xl transition-colors hover:bg-white/5 flex items-center gap-3 justify-start"
                                            >
                                                <Plus size={12} /> Manage All Teams
                                            </Button>
                                            <div className="h-[1px] bg-white/5 my-1 mx-4" />
                                            {teams.length > 0 ? (
                                                teams.map((team) => (
                                                    <Button
                                                        key={team.team_id}
                                                        variant="ghost"
                                                        onClick={() => {
                                                            setActiveTab("Players")
                                                            setSelectedTeamId(team.team_id)
                                                            setIsMobileSidebarOpen(false)
                                                        }}
                                                        className={`w-full text-left text-[10px] font-black uppercase tracking-widest py-6 h-auto pl-9 rounded-xl transition-colors hover:bg-white/5 justify-start ${selectedTeamId === team.team_id && activeTab === "Players" ? "text-red-500" : "text-gray-500 hover:text-white hover:bg-white/5"}`}
                                                    >
                                                        {team.name}
                                                    </Button>
                                                ))
                                            ) : (
                                                <div className="px-9 py-3 text-[8px] font-black uppercase text-gray-700 tracking-[0.2em] italic">No Teams Found</div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            )}
                        </div>
                    ))}
                </nav>

                <div className="p-6 border-t border-white/5">
                    <Link to="/" className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 transition-all">
                        <LogOut size={20} />
                        Logout
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-grow w-full md:ml-64 min-w-0 transition-all duration-300">
                {/* Header */}
                <header className="h-24 px-6 md:px-10 border-b border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-xl sticky top-0 z-30">
                    <div className="flex items-center gap-4 w-full">
                        <button
                            className="md:hidden text-white p-2.5 bg-white/5 border border-white/10 rounded-xl"
                            onClick={() => setIsMobileSidebarOpen(true)}
                        >
                            <Menu size={20} />
                        </button>
                        <div className="relative group w-full md:max-w-sm ml-auto md:ml-0">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-red-500 transition-colors z-10" size={18} />
                            <Input
                                type="text"
                                placeholder="Search here..."
                                className="w-full bg-white/5 border-white/10 rounded-2xl py-6 pl-12 pr-4 text-sm font-bold transition-all text-white"
                            />
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="p-4 md:p-10 w-full overflow-hidden">
                    {renderContent()}
                </div>
            </main>
            {/* Password Change Modal */}
            <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
                <DialogContent className="bg-[#0f0f0f] border-white/5 text-white sm:rounded-[2rem] p-0 overflow-hidden max-w-md">
                    <div className="p-8 md:p-10">
                        <DialogHeader className="mb-8">
                            <div className="w-12 h-12 bg-red-600/10 rounded-2xl flex items-center justify-center mb-4 border border-red-600/20">
                                <Lock className="text-red-500" size={24} />
                            </div>
                            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Security Settings</DialogTitle>
                            <DialogDescription className="text-gray-500 font-medium">Update your administrative password.</DialogDescription>
                        </DialogHeader>

                        <form onSubmit={async (e) => {
                            e.preventDefault()
                            setPassError(null)
                            setPassSuccess(null)

                            if (newPassword !== confirmPassword) {
                                setPassError("Passwords do not match")
                                return
                            }

                            setPassLoading(true)
                            try {
                                const res = await fetch('/api/change-password/', {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${localStorage.getItem('lsxb_token')}`
                                    },
                                    body: JSON.stringify({
                                        old_password: oldPassword,
                                        new_password: newPassword
                                    })
                                })
                                const data = await res.json()
                                if (res.ok) {
                                    setPassSuccess("Password updated successfully!")
                                    setOldPassword("")
                                    setNewPassword("")
                                    setConfirmPassword("")
                                    setTimeout(() => setIsPasswordModalOpen(false), 2000)
                                } else {
                                    setPassError(data.error || "Failed to update password")
                                }
                            } catch (err) {
                                setPassError("Connection error")
                            } finally {
                                setPassLoading(false)
                            }
                        }} className="space-y-5">
                            {passError && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest py-3 px-4 rounded-xl text-center">
                                    {passError}
                                </div>
                            )}
                            {passSuccess && (
                                <div className="bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest py-3 px-4 rounded-xl text-center">
                                    {passSuccess}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Current Password</Label>
                                <div className="relative group">
                                    <Input
                                        type={showOldPassword ? "text" : "password"}
                                        required
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="bg-white/5 border-white/10 rounded-2xl py-6 pl-5 pr-12 text-sm font-bold focus:ring-red-600 transition-all w-full"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOldPassword(!showOldPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">New Password</Label>
                                <div className="relative group">
                                    <Input
                                        type={showNewPassword ? "text" : "password"}
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="bg-white/5 border-white/10 rounded-2xl py-6 pl-5 pr-12 text-sm font-bold focus:ring-red-600 transition-all w-full"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Confirm New Password</Label>
                                <div className="relative group">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="bg-white/5 border-white/10 rounded-2xl py-6 pl-5 pr-12 text-sm font-bold focus:ring-red-600 transition-all w-full"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={passLoading}
                                className="w-full bg-red-600 hover:bg-red-700 text-white py-8 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(220,38,38,0.2)] transition-all h-auto mt-4"
                            >
                                {passLoading ? "Processing..." : "Update Password"}
                            </Button>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
