"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CreateComponentPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        feature: "",
        provider: "openai",
        description: ""
    })

    const handleGenerate = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch("/api/ai/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    feature: formData.feature,
                    provider: formData.provider,
                    // We could pass description as context if the API supported it
                }),
            })

            if (!res.ok) throw new Error("Generation failed")

            const data = await res.json()
            router.push(`/components/${data.id}`)
        } catch (error) {
            console.error("Generation error:", error)
            alert("Failed to generate component")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Component</CardTitle>
                    <CardDescription>
                        Generate a new component using AI.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleGenerate} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="feature">Feature Name</Label>
                            <Input
                                id="feature"
                                placeholder="e.g. 'User Dashboard', 'Payment Form'"
                                value={formData.feature}
                                onChange={(e) => setFormData({ ...formData, feature: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="provider">AI Provider</Label>
                            <Select
                                value={formData.provider}
                                onValueChange={(val) => setFormData({ ...formData, provider: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select provider" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="openai">OpenAI (ChatGPT)</SelectItem>
                                    <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Additional Context (Optional)</Label>
                            <Textarea
                                id="description"
                                placeholder="Any specific requirements?"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4" /> Generate Component
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
