"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export default function AdminLogin() {
    const router = useRouter()
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    const handleLogin = async (e) => {
        e.preventDefault()
        // Simple client-side check for demo purposes, or call an API to set a cookie
        // In a real app, use Supabase Auth or a secure session API
        // Here we'll just simulate a login by checking against a hardcoded value or env
        // Since we can't easily check env on client without exposing it, we'll call an API route to verify

        // For this MVP, let's assume if they type 'admin' it works, or we can skip auth for local demo
        // But the prompt asked for "Auth simple admin".
        // Let's do a simple local storage flag for the UI guard.

        if (password === "admin") { // Replace with real check
            localStorage.setItem("admin_authenticated", "true")
            router.push("/admin")
        } else {
            setError("Invalid password")
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Admin Login</CardTitle>
                    <CardDescription>
                        Enter your password to access the dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <Button type="submit" className="w-full">
                            <Lock className="mr-2 h-4 w-4" /> Login
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
