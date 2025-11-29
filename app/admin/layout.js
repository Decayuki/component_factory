"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { LayoutDashboard, Plus, Settings, LogOut, Package } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"

export default function AdminLayout({ children }) {
    const router = useRouter()
    const pathname = usePathname()
    const [authorized, setAuthorized] = useState(false)

    useEffect(() => {
        // Check auth
        if (pathname === "/admin/login") {
            setAuthorized(true)
            return
        }

        const isAuth = localStorage.getItem("admin_authenticated") === "true"
        if (!isAuth) {
            router.push("/admin/login")
        } else {
            setAuthorized(true)
        }
    }, [pathname, router])

    if (!authorized) return null

    if (pathname === "/admin/login") {
        return <>{children}</>
    }

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full">
                <Sidebar>
                    <SidebarHeader className="p-4 border-b">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Admin Panel
                        </h2>
                    </SidebarHeader>
                    <SidebarContent>
                        <SidebarMenu className="p-2">
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={pathname === "/admin"}>
                                    <Link href="/admin">
                                        <LayoutDashboard className="mr-2 h-4 w-4" />
                                        Dashboard
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={pathname === "/admin/create"}>
                                    <Link href="/admin/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        New Component
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <Link href="/">
                                        <Settings className="mr-2 h-4 w-4" />
                                        Public Site
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarContent>
                    <SidebarFooter className="p-4 border-t">
                        <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => {
                                localStorage.removeItem("admin_authenticated")
                                router.push("/admin/login")
                            }}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                    </SidebarFooter>
                </Sidebar>
                <main className="flex-1 overflow-auto bg-muted/10">
                    <div className="p-4 md:p-6">
                        <SidebarTrigger className="mb-4 md:hidden" />
                        {children}
                    </div>
                </main>
            </div>
        </SidebarProvider>
    )
}
