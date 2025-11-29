"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Share2, Edit, Save, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CodeViewer } from "@/components/code-viewer"
import { LivePreview } from "@/components/live-preview"

export default function ComponentDetailPage() {
    const params = useParams()
    const id = params?.id
    const router = useRouter()
    const [component, setComponent] = React.useState(null)
    const [loading, setLoading] = React.useState(true)

    // Editing state
    const [isEditing, setIsEditing] = React.useState(false)
    const [editedComponent, setEditedComponent] = React.useState(null)
    const [saving, setSaving] = React.useState(false)

    React.useEffect(() => {
        if (id) {
            fetchComponent(id)
        }
    }, [id])

    async function fetchComponent(compId) {
        try {
            const res = await fetch(`/api/component/${compId}`)
            if (!res.ok) throw new Error("Failed to fetch component")
            const data = await res.json()
            setComponent(data)
        } catch (error) {
            console.error("Error fetching component:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = () => {
        setEditedComponent({ ...component })
        setIsEditing(true)
    }

    const handleCancel = () => {
        setIsEditing(false)
        setEditedComponent(null)
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch(`/api/component/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editedComponent)
            })

            if (!res.ok) throw new Error("Failed to update component")

            // Refresh component data
            setComponent(editedComponent)
            setIsEditing(false)
            setEditedComponent(null)
            alert("Component updated successfully!")
        } catch (error) {
            console.error("Error updating component:", error)
            alert("Failed to update component")
        } finally {
            setSaving(false)
        }
    }

    const handleInputChange = (field, value) => {
        setEditedComponent(prev => ({ ...prev, [field]: value }))
    }

    const handleCodeChange = (field, value) => {
        setEditedComponent(prev => ({ ...prev, [field]: value }))
    }

    // Helper to update nested typescript variants
    const handleTSCodeChange = (type, value) => {
        setEditedComponent(prev => ({
            ...prev,
            typescript_variants: {
                ...prev.typescript_variants,
                [type]: value
            }
        }))
    }

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!component) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4">
                <p className="text-muted-foreground">Component not found.</p>
                <Button onClick={() => router.push("/")}>Go Back</Button>
            </div>
        )
    }

    const displayComponent = isEditing ? editedComponent : component

    return (
        <div className="min-h-screen bg-background p-8 md:p-12">
            <div className="mx-auto max-w-6xl space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2 flex-1">
                        <Button variant="ghost" className="pl-0 hover:bg-transparent" onClick={() => router.push("/")}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
                        </Button>

                        {isEditing ? (
                            <div className="space-y-2 max-w-2xl">
                                <Input
                                    value={displayComponent.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className="text-2xl font-bold h-auto py-2"
                                />
                                <Textarea
                                    value={displayComponent.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    className="text-lg text-muted-foreground"
                                    rows={3}
                                />
                            </div>
                        ) : (
                            <>
                                <h1 className="text-3xl font-bold tracking-tight">{component.name}</h1>
                                <p className="text-lg text-muted-foreground max-w-2xl">{component.description}</p>
                            </>
                        )}

                        <div className="flex flex-wrap gap-2 pt-2">
                            {component.keywords?.map((keyword) => (
                                <Badge key={keyword} variant="secondary">
                                    {keyword}
                                </Badge>
                            ))}
                            {component.provider_used && (
                                <Badge variant="outline" className="ml-2">
                                    Generated by {component.provider_used}
                                </Badge>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <Button variant="outline" onClick={handleCancel} disabled={saving}>
                                    <X className="mr-2 h-4 w-4" /> Cancel
                                </Button>
                                <Button onClick={handleSave} disabled={saving}>
                                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                    Save Changes
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="outline" onClick={handleEdit}>
                                    <Edit className="mr-2 h-4 w-4" /> Edit Code
                                </Button>
                                <Button variant="outline">
                                    <Share2 className="mr-2 h-4 w-4" /> Share
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* Content Tabs */}
                <Tabs defaultValue="preview" className="w-full">
                    <TabsList className="w-full justify-start overflow-x-auto h-auto p-1 bg-muted/50">
                        <TabsTrigger value="preview">Live Preview</TabsTrigger>
                        <TabsTrigger value="frontend_react">React</TabsTrigger>
                        <TabsTrigger value="frontend_next">Next.js</TabsTrigger>
                        <TabsTrigger value="backend_express">Express</TabsTrigger>
                        <TabsTrigger value="backend_next_api">Next API</TabsTrigger>
                        <TabsTrigger value="db_schema">DB Schema</TabsTrigger>
                        {(component.typescript_variants?.frontend_ts || isEditing) && <TabsTrigger value="ts_frontend">TS Frontend</TabsTrigger>}
                        {(component.typescript_variants?.backend_ts || isEditing) && <TabsTrigger value="ts_backend">TS Backend</TabsTrigger>}
                        <TabsTrigger value="workflow">Workflow</TabsTrigger>
                        <TabsTrigger value="notes">Notes</TabsTrigger>
                    </TabsList>

                    <div className="mt-6">
                        <TabsContent value="preview" className="border rounded-lg overflow-hidden">
                            <LivePreview code={displayComponent.frontend_react || "// No React code available"} />
                        </TabsContent>

                        {/* Helper to render code editor or viewer */}
                        {['frontend_react', 'frontend_next', 'backend_express', 'backend_next_api', 'db_schema_supabase'].map(type => (
                            <TabsContent key={type} value={type === 'db_schema_supabase' ? 'db_schema' : type}>
                                {isEditing ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <p className="text-sm text-muted-foreground">Editing {type.replace(/_/g, ' ')}...</p>
                                        </div>
                                        <Textarea
                                            value={displayComponent[type] || ""}
                                            onChange={(e) => handleCodeChange(type, e.target.value)}
                                            className="font-mono text-sm min-h-[500px]"
                                        />
                                    </div>
                                ) : (
                                    <CodeViewer
                                        code={component[type] || `// No ${type.replace(/_/g, ' ')} code available`}
                                        language={type.includes('db') ? 'sql' : 'javascript'}
                                    />
                                )}
                            </TabsContent>
                        ))}

                        {/* TypeScript Variants */}
                        <TabsContent value="ts_frontend">
                            {isEditing ? (
                                <Textarea
                                    value={displayComponent.typescript_variants?.frontend_ts || ""}
                                    onChange={(e) => handleTSCodeChange('frontend_ts', e.target.value)}
                                    className="font-mono text-sm min-h-[500px]"
                                />
                            ) : (
                                <CodeViewer code={component.typescript_variants?.frontend_ts || "// No TS Frontend code available"} language="typescript" />
                            )}
                        </TabsContent>

                        <TabsContent value="ts_backend">
                            {isEditing ? (
                                <Textarea
                                    value={displayComponent.typescript_variants?.backend_ts || ""}
                                    onChange={(e) => handleTSCodeChange('backend_ts', e.target.value)}
                                    className="font-mono text-sm min-h-[500px]"
                                />
                            ) : (
                                <CodeViewer code={component.typescript_variants?.backend_ts || "// No TS Backend code available"} language="typescript" />
                            )}
                        </TabsContent>

                        <TabsContent value="workflow" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Implementation Workflow</CardTitle>
                                    <CardDescription>Step-by-step guide to implement this feature.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-4">
                                        {component.workflow?.map((step, index) => (
                                            <li key={index} className="flex gap-4">
                                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                                    {index + 1}
                                                </div>
                                                <p className="pt-1 text-sm leading-relaxed">{step}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="notes">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Implementation Notes</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="list-disc pl-5 space-y-2">
                                        {component.notes?.map((note, index) => (
                                            <li key={index} className="text-sm text-muted-foreground">{note}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </div>
                </Tabs>
            </div>
        </div>
    )
}
