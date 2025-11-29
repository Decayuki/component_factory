"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Edit, Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AdminDashboard() {
    const router = useRouter()
    const [components, setComponents] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    useEffect(() => {
        fetchComponents()
    }, [])

    async function fetchComponents() {
        try {
            // Reusing the search API for listing, or we could have a dedicated list API
            const res = await fetch("/api/search?q=")
            const data = await res.json()
            setComponents(data || [])
        } catch (error) {
            console.error("Error fetching components:", error)
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(id) {
        if (!confirm("Are you sure you want to delete this component?")) return

        try {
            const res = await fetch(`/api/admin/delete?id=${id}`, { method: "DELETE" })
            if (!res.ok) throw new Error("Delete failed")
            setComponents(components.filter(c => c.id !== id))
        } catch (error) {
            console.error("Error deleting component:", error)
            alert("Failed to delete component")
        }
    }

    const filteredComponents = components.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <Button onClick={() => router.push("/admin/create")}>
                    <Plus className="mr-2 h-4 w-4" /> New Component
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Components</CardTitle>
                    <div className="flex items-center py-4">
                        <Input
                            placeholder="Filter components..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Provider</TableHead>
                                <TableHead>Created At</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">Loading...</TableCell>
                                </TableRow>
                            ) : filteredComponents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">No components found.</TableCell>
                                </TableRow>
                            ) : (
                                filteredComponents.map((component) => (
                                    <TableRow key={component.id}>
                                        <TableCell className="font-medium">{component.name}</TableCell>
                                        <TableCell className="max-w-md truncate">{component.description}</TableCell>
                                        <TableCell>{component.provider_used || "Manual"}</TableCell>
                                        <TableCell>{new Date(component.created_at).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => router.push(`/components/${component.id}`)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(component.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
