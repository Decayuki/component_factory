"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, Loader2, Sparkles, ArrowRight, Zap, Code2, Layers, Terminal, Cpu, Plus, Activity, Database, Command as CommandIcon, Image as ImageIcon } from "lucide-react"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Home() {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [generateDialogOpen, setGenerateDialogOpen] = React.useState(false)
  const [generating, setGenerating] = React.useState(false)
  const [selectedProvider, setSelectedProvider] = React.useState("openai")
  const [recentComponents, setRecentComponents] = React.useState([])

  // Projects State
  const [projects, setProjects] = React.useState([])
  const [selectedProject, setSelectedProject] = React.useState("all")
  const [newProjectName, setNewProjectName] = React.useState("")
  const [createProjectOpen, setCreateProjectOpen] = React.useState(false)

  // Vision State
  const [referenceImage, setReferenceImage] = React.useState(null)

  React.useEffect(() => {
    fetchProjects()
  }, [])

  React.useEffect(() => {
    fetchRecentComponents()
  }, [selectedProject]) // Refetch when project changes

  async function fetchProjects() {
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      setProjects(data || [])
    } catch (error) {
      console.error("Error fetching projects:", error)
    }
  }

  async function createProject() {
    if (!newProjectName.trim()) return
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName })
      })
      if (res.ok) {
        setNewProjectName("")
        setCreateProjectOpen(false)
        fetchProjects()
      }
    } catch (error) {
      console.error("Error creating project:", error)
    }
  }

  async function fetchRecentComponents() {
    try {
      // Add projectId to query
      const url = selectedProject === 'all'
        ? '/api/search?q='
        : `/api/search?q=&projectId=${selectedProject}`

      const res = await fetch(url)
      const data = await res.json()
      if (Array.isArray(data)) {
        setRecentComponents(data.slice(0, 4))
      }
    } catch (error) {
      console.error("Error fetching recent components:", error)
    }
  }

  async function searchComponents(q) {
    setLoading(true)
    try {
      // Add projectId to search
      const url = selectedProject === 'all'
        ? `/api/search?q=${encodeURIComponent(q)}`
        : `/api/search?q=${encodeURIComponent(q)}&projectId=${selectedProject}`

      const res = await fetch(url)
      const data = await res.json()
      setResults(data || [])
    } catch (error) {
      console.error("Search error:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleGenerate() {
    setGenerating(true)
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature: query,
          provider: selectedProvider,
          projectId: selectedProject === 'all' ? null : selectedProject,
          image: referenceImage // Send base64 image
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Generation failed");
      }

      const data = await res.json()
      router.push(`/components/${data.id}`)
    } catch (error) {
      console.error("Generation error:", error)
      alert(`Failed to generate component: ${error.message}`)
    } finally {
      setGenerating(false)
      setGenerateDialogOpen(false)
    }
  }

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length > 2) {
        searchComponents(query)
      } else {
        setResults([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  return (
    <main className="relative min-h-screen bg-black text-white font-mono selection:bg-white selection:text-black overflow-hidden flex flex-col">

      {/* Precision Grid Background */}
      <div className="absolute inset-0 bg-grid-precision opacity-20 pointer-events-none" />

      {/* Header / Nav */}
      <header className="relative z-10 w-full border-b border-white/10 bg-black/50 backdrop-blur-sm">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 bg-white" />
            <span className="text-sm font-bold tracking-widest uppercase hidden md:block">Component Factory</span>

            {/* Project Switcher */}
            <div className="ml-4 h-6 w-[1px] bg-white/20" />
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-[180px] h-8 bg-transparent border-none text-xs uppercase tracking-wider focus:ring-0">
                <SelectValue placeholder="SELECT PROJECT" />
              </SelectTrigger>
              <SelectContent className="bg-black border-white/20 text-white rounded-none">
                <SelectItem value="all">ALL PROJECTS</SelectItem>
                {projects.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name.toUpperCase()}</SelectItem>
                ))}
                <div className="p-2 border-t border-white/10">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-xs uppercase h-6 px-2"
                    onClick={(e) => {
                      e.preventDefault()
                      setCreateProjectOpen(true)
                    }}
                  >
                    <Plus className="mr-2 h-3 w-3" /> New Project
                  </Button>
                </div>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-6 text-[10px] text-zinc-500 uppercase tracking-widest">
            <span>System: Online</span>
            <span>V 2.4.0</span>
            <span>Latency: 12ms</span>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto p-6 flex flex-col justify-center">

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-4 md:grid-rows-3 gap-4 h-full min-h-[600px]">

          {/* 1. Hero / Search Module (Spans 2x2) */}
          <div className="col-span-1 md:col-span-2 row-span-2 relative group border border-white/10 bg-zinc-950/50 p-8 flex flex-col justify-between hover:border-white/30 transition-colors">
            <div className="corner-marker corner-tl" />
            <div className="corner-marker corner-tr" />
            <div className="corner-marker corner-bl" />
            <div className="corner-marker corner-br" />

            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Module: Generator</span>
                <Activity className="h-4 w-4 text-zinc-700" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
                Fabricate <br />
                <span className="text-zinc-500">Intelligence.</span>
              </h1>
              <p className="text-zinc-400 text-sm max-w-md">
                Initialize component synthesis protocol. Enter parameters below to generate React/Tailwind structures.
              </p>
              {/* Search Section */}
              <div className="w-full max-w-2xl mb-16">
                <div className="relative rounded-xl border bg-card text-card-foreground shadow-sm group-focus-within:ring-1 group-focus-within:ring-white/20">
                  <Command className="rounded-xl border-none bg-transparent relative">
                    <CommandInput
                      id="search-input"
                      placeholder="What do you want to build? (e.g., 'Pricing Table', 'Navbar')..."
                      value={query}
                      onValueChange={setQuery}
                      className="h-14 text-base pr-12" // Add padding for the button
                    />

                    {/* Direct Image Upload Button */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="search-image-upload"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) {
                            const reader = new FileReader()
                            reader.onloadend = () => {
                              setReferenceImage(reader.result)
                              setGenerateDialogOpen(true)
                            }
                            reader.readAsDataURL(file)
                          }
                        }}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-white"
                        onClick={() => document.getElementById('search-image-upload')?.click()}
                        title="Upload Reference Image"
                      >
                        <ImageIcon className="h-4 w-4" />
                      </Button>
                    </div>

                    <CommandList className="absolute bottom-full left-0 w-full bg-black border border-white/20 border-b-0 max-h-[200px] overflow-y-auto">
                      {!loading && query.length > 2 && results.length === 0 && (
                        <div className="p-4 text-center">
                          <Button onClick={() => setGenerateDialogOpen(true)} variant="outline" className="w-full border-white/20 hover:bg-white hover:text-black rounded-none text-xs uppercase tracking-widest h-10">
                            <Plus className="mr-2 h-3 w-3" />
                            Initialize New Build
                          </Button>
                        </div>
                      )}
                      <CommandGroup>
                        {results.map((component) => (
                          <CommandItem
                            key={component.id}
                            onSelect={() => router.push(`/components/${component.id}`)}
                            className="cursor-pointer py-3 aria-selected:bg-white aria-selected:text-black rounded-none"
                          >
                            <span className="font-mono text-xs uppercase tracking-wider">{component.name}</span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Stats Module (1x1) */}
          <div className="col-span-1 row-span-1 border border-white/10 bg-zinc-950/50 p-6 flex flex-col justify-between hover:border-white/30 transition-colors group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Database</span>
              <Database className="h-4 w-4 text-zinc-700 group-hover:text-white transition-colors" />
            </div>
            <div className="text-4xl font-bold">
              {recentComponents.length > 0 ? "248" : "0"}
            </div>
            <div className="text-xs text-zinc-500 uppercase">
              Components Stored
            </div>
          </div>

          {/* 3. Action Module (1x1) */}
          <div
            onClick={() => router.push('/components')}
            className="col-span-1 row-span-1 border border-white/10 bg-zinc-950/50 p-6 flex flex-col justify-center items-center gap-4 hover:bg-white hover:text-black transition-all cursor-pointer group"
          >
            <Layers className="h-8 w-8 text-zinc-500 group-hover:text-black transition-colors" />
            <span className="text-xs font-bold uppercase tracking-widest">Access Library</span>
          </div>

          {/* 4. Recent Components (Grid of 4) */}
          {recentComponents.map((comp, i) => (
            <div
              key={comp.id}
              onClick={() => router.push(`/components/${comp.id}`)}
              className="col-span-1 row-span-1 border border-white/10 bg-zinc-950/50 p-6 flex flex-col justify-between hover:border-white/50 hover:bg-zinc-900 transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute top-2 right-2 text-[8px] text-zinc-700 font-mono group-hover:text-zinc-500">
                ID: {comp.id.slice(0, 4)}
              </div>

              <div className="mt-2">
                <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-white group-hover:text-black transition-colors">
                  <Code2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-1 truncate">{comp.name}</h3>
                <p className="text-[10px] text-zinc-500 line-clamp-2 uppercase">{comp.description}</p>
              </div>

              <div className="w-full h-[1px] bg-white/10 mt-4 group-hover:bg-white/30" />
            </div>
          ))}

          {/* Fillers if less than 4 components */}
          {Array.from({ length: Math.max(0, 4 - recentComponents.length) }).map((_, i) => (
            <div key={`filler-${i}`} className="col-span-1 row-span-1 border border-white/5 bg-zinc-950/30 p-6 flex items-center justify-center">
              <div className="h-1 w-1 bg-zinc-800 rounded-full" />
            </div>
          ))}

        </div>
      </div>

      {/* Generation Dialog */}
      <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-black border border-white/20 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-lg font-mono uppercase tracking-widest">Initialize Build</DialogTitle>
            <DialogDescription className="text-zinc-500 text-xs uppercase">
              Configure parameters for new component generation.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Target</span>
              <input
                className="flex w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 font-mono uppercase"
                placeholder="DESCRIBE_COMPONENT..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Reference Image (Optional)</span>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onloadend = () => {
                        setReferenceImage(reader.result)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="flex w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white file:bg-transparent file:text-white file:text-xs file:font-mono file:uppercase file:border-0 file:mr-4 font-mono uppercase focus:outline-none focus:border-white/30"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Model</span>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="bg-black border-white/10 text-white font-mono uppercase h-10 rounded-none focus:ring-0 focus:ring-offset-0">
                  <SelectValue placeholder="SELECT_PROVIDER" />
                </SelectTrigger>
                <SelectContent className="bg-black border-white/10 text-white font-mono uppercase rounded-none">
                  <SelectItem value="openai">GPT-4 (OpenAI)</SelectItem>
                  <SelectItem value="anthropic">Claude 3.5 (Anthropic)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setGenerateDialogOpen(false)} className="text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-none text-xs uppercase">Abort</Button>
            <Button onClick={handleGenerate} disabled={generating} className="bg-white text-black hover:bg-zinc-200 rounded-none text-xs uppercase font-bold tracking-widest h-10 px-6">
              {generating && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
              {generating ? "Processing..." : "Execute"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Create Project Dialog */}
      <Dialog open={createProjectOpen} onOpenChange={setCreateProjectOpen}>
        <DialogContent className="sm:max-w-[425px] bg-black border border-white/20 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-lg font-mono uppercase tracking-widest">New Project</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Project Name</span>
              <input
                className="flex h-10 w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 font-mono uppercase"
                placeholder="MY_PROJECT_V1"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateProjectOpen(false)} className="text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-none text-xs uppercase">Cancel</Button>
            <Button onClick={createProject} className="bg-white text-black hover:bg-zinc-200 rounded-none text-xs uppercase font-bold tracking-widest h-10 px-6">
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
