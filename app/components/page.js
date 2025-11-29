"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ComponentsPage() {
    const router = useRouter()
    const [components, setComponents] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    useEffect(() => {
        fetchComponents()
    }, [])

    async function fetchComponents() {
        try {
            const res = await fetch("/api/search?q=")
            const data = await res.json()
            setComponents(data || [])
        } catch (error) {
            console.error("Error fetching components:", error)
        } finally {
            setLoading(false)
        }
    }

    const filteredComponents = components.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="container py-8 md:py-12">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Component Library</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage and view your AI-generated components.
                    </p>
                </div>
                <Button onClick={() => router.push("/")}>
                    <Plus className="mr-2 h-4 w-4" /> Generate New
                </Button>
            </div>

            <div className="relative mb-8">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search components..."
                    className="pl-9 max-w-md"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : filteredComponents.length === 0 ? (
                <div className="text-center py-12 border rounded-lg bg-muted/10">
                    <h3 className="text-lg font-semibold">No components found</h3>
                    <p className="text-muted-foreground mt-2 mb-4">
                        {search ? "Try adjusting your search query." : "Start by generating your first component."}
                    </p>
                    {!search && (
                        <Button onClick={() => router.push("/")}>
                            Generate Component
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredComponents.map((component) => (
                        <Card key={component.id} className="flex flex-col hover:border-primary/50 transition-colors cursor-pointer" onClick={() => router.push(`/components/${component.id}`)}>
                            <CardHeader>
                                <div className="flex items-start justify-between gap-2">
                                    <CardTitle className="line-clamp-1">{component.name}</CardTitle>
                                    {component.provider_used && (
                                        <Badge variant="secondary" className="shrink-0 text-xs">
                                            {component.provider_used}
                                        </Badge>
                                    )}
                                </div>
                                <CardDescription className="line-clamp-2">
                                    {component.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="flex flex-wrap gap-2">
                                    {component.keywords?.slice(0, 3).map((keyword) => (
                                        <Badge key={keyword} variant="outline" className="text-xs">
                                            {keyword}
                                        </Badge>
                                    ))}
                                    {component.keywords?.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{component.keywords.length - 3}
                                        </Badge>
                                    )}
                                </div>
                            </CardContent>
                            <CardFooter className="text-xs text-muted-foreground border-t pt-4 mt-auto">
                                Created {new Date(component.created_at).toLocaleDateString()}
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
