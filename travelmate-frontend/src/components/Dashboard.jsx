"use client";
import { useState } from "react";
// 1. Import Outlet from react-router-dom
import { Outlet, Link, useNavigate } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { useAuth } from "./context/AuthContext";
import { Sparkles } from "lucide-react";
import {
    IconArrowLeft,
    IconBrandTabler,
    IconSettings,
    IconUserBolt,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function DashboardLayout() {
    const navLinks = [
        {
            label: "Journey-Log",
            href: "/dashboard/journey-log",
            icon: (
                <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
            ),
        },
        {
            label: "Profile",
            href: "/dashboard/profile",
            icon: (
                <IconUserBolt className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
            ),
        },
        {
            label: "Settings",
            href: "/dashboard/settings",
            icon: (
                <IconSettings className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
            ),
        },
    ];
    const [open, setOpen] = useState(false);
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    return (
        <div
            className={cn(
                "flex w-full flex-1 flex-col rounded-md border border-neutral-200 bg-slate-50 md:h-screen md:flex-row dark:border-neutral-700 dark:bg-neutral-800"
            )}>
            <Sidebar open={open} setOpen={setOpen}>
                <SidebarBody className="justify-between gap-10">
                    <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
                        <Logo />
                        <div className="mt-8 flex flex-col gap-2">
                            {navLinks.map((link, idx) => (
                                <SidebarLink key={idx} link={link} />
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <button
                            onClick={handleLogout}
                            className="flex items-center justify-start gap-2 rounded-lg p-2 group/sidebar hover:bg-neutral-200 dark:hover:bg-neutral-700"
                        >
                            <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                            <motion.span
                                animate={{ display: open ? "inline-block" : "none", opacity: open ? 1 : 0 }}
                                className="text-neutral-700 dark:text-neutral-200 text-sm group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre"
                            >
                                Logout
                            </motion.span>
                        </button>
                    </div>
                </SidebarBody>
            </Sidebar>
            <div className="flex flex-1">
                <div className="h-screen overflow-y-auto w-full flex-1 rounded-tl-2xl border border-neutral-200 bg-slate-50 p-2 md:p-10 dark:border-neutral-700 dark:bg-neutral-900">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export const Logo = () => {
    return (
        <Link
            to="/"
            className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
        >
            <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-6 bg-orange-500 hover:bg-orange-600 rounded text-white"
            >
                <Sparkles className="w-6 h-6 text-white" />
            </motion.span>
        </Link>
    );
};
