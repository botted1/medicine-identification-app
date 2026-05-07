"use client"

import type React from "react"

import { useState, useCallback, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Upload, ImageIcon, Pill, Sparkles, X, History } from "lucide-react"
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion"

interface UploadHistoryItem {
  id: string
  file: File
  preview: string
  timestamp: number
}

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryItem[]>([])
  const [showDisclaimer, setShowDisclaimer] = useState(true)
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springConfig = { damping: 25, stiffness: 150 }
  const cursorX = useSpring(mouseX, springConfig)
  const cursorY = useSpring(mouseY, springConfig)

  useEffect(() => {
    const savedHistory = sessionStorage.getItem("uploadHistory")
    if (savedHistory) {
      setUploadHistory(JSON.parse(savedHistory))
    }
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  const handleFileSelect = useCallback(
    (file: File) => {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError("Please upload a valid image file")
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB")
        return
      }

      setError(null)
      setSelectedFile(file)

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        const previewUrl = reader.result as string
        setPreview(previewUrl)

        const newItem: UploadHistoryItem = {
          id: Date.now().toString(),
          file,
          preview: previewUrl,
          timestamp: Date.now(),
        }
        const updatedHistory = [newItem, ...uploadHistory].slice(0, 5)
        setUploadHistory(updatedHistory)
        sessionStorage.setItem("uploadHistory", JSON.stringify(updatedHistory))
      }
      reader.readAsDataURL(file)
    },
    [uploadHistory],
  )

  const handleSelectFromHistory = useCallback((item: UploadHistoryItem) => {
    setSelectedFile(item.file)
    setPreview(item.preview)
    setError(null)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragging(false)

      const file = e.dataTransfer.files[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect],
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect],
  )

  const handleAnalyze = async () => {
    if (!selectedFile) return

    setError(null)
    setIsAnalyzing(true)

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error("Failed to read file"))
        reader.readAsDataURL(selectedFile)
      })

      const response = await fetch("/api/analyze-medicine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: base64String }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze medicine")
      }

      sessionStorage.setItem("medicineData", JSON.stringify(data))
      sessionStorage.setItem("medicineImage", base64String)
      router.push("/results")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze medicine")
    } finally {
      setIsAnalyzing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-[20%] left-[15%] w-[500px] h-[500px] rounded-full opacity-20 blur-[120px]"
          style={{
            background: "radial-gradient(circle, rgba(120, 122, 255, 0.4) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.15, 0.25, 0.15],
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 12,
            repeat: Number.POSITIVE_INFINITY,
            ease: [0.45, 0.05, 0.55, 0.95],
          }}
        />
        <motion.div
          className="absolute bottom-[15%] right-[20%] w-[600px] h-[600px] rounded-full opacity-15 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(180, 95, 255, 0.35) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.12, 0.22, 0.12],
            x: [0, -40, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Number.POSITIVE_INFINITY,
            ease: [0.45, 0.05, 0.55, 0.95],
          }}
        />
        <motion.div
          className="absolute top-[50%] right-[10%] w-[400px] h-[400px] rounded-full opacity-10 blur-[90px]"
          style={{
            background: "radial-gradient(circle, rgba(120, 200, 255, 0.3) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.08, 0.15, 0.08],
          }}
          transition={{
            duration: 10,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 relative z-10 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16 md:mb-20"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 10 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] blur-2xl opacity-60 rounded-full animate-[shimmer_3s_ease-in-out_infinite]" />
              <div className="relative bg-gradient-to-br from-primary via-accent to-primary p-5 rounded-2xl shadow-2xl shadow-primary/30">
                <Pill className="w-10 h-10 text-primary-foreground" />
              </div>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.2 }}>
            <h1 className="text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black mb-6 text-balance relative leading-[0.95]">
              <motion.span
                className="bg-gradient-to-r from-foreground via-primary to-accent bg-[length:200%_100%] bg-clip-text text-transparent inline-block"
                style={{ letterSpacing: "-0.04em" }}
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 6,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }}
              >
                MedVision
              </motion.span>
              <motion.div
                className="absolute -inset-8 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-[60px] -z-10"
                animate={{
                  opacity: [0.25, 0.5, 0.25],
                  scale: [0.92, 1.08, 0.92],
                }}
                transition={{
                  duration: 4,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: [0.45, 0.05, 0.55, 0.95],
                }}
              />
            </h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex items-center justify-center gap-2 mb-2"
            >
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }}
              >
                <Sparkles className="w-5 h-5 text-accent" />
              </motion.div>
              <p className="text-xl md:text-2xl font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                AI-Powered Medicine Intelligence
              </p>
              <motion.div
                animate={{
                  rotate: [0, -360],
                }}
                transition={{
                  duration: 20,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }}
              >
                <Sparkles className="w-5 h-5 text-primary" />
              </motion.div>
            </motion.div>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
              Instant medication identification and comprehensive safety information
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleMouseMove}
          className="relative"
        >
          <motion.div
            className="pointer-events-none absolute rounded-full opacity-0 transition-opacity duration-300 hover:opacity-100"
            style={{
              width: 400,
              height: 400,
              x: useTransform(cursorX, (x) => x - 200),
              y: useTransform(cursorY, (y) => y - 200),
              background: "radial-gradient(circle, rgba(var(--primary-rgb, 99, 102, 241), 0.15) 0%, transparent 70%)",
            }}
          />

          <Card className="max-w-3xl mx-auto p-10 md:p-12 bg-card/25 backdrop-blur-2xl border-2 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-700 ease-out hover:shadow-[0_0_80px_rgba(var(--primary-rgb),0.25),0_8px_40px_rgba(0,0,0,0.5)] hover:border-primary/20 relative overflow-hidden hover:scale-[1.01]">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.05] pointer-events-none" />
            <motion.div
              className="absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 pointer-events-none"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(180,95,255,0.1) 100%)",
                maskImage: "linear-gradient(to bottom, black, transparent, black)",
                WebkitMaskImage: "linear-gradient(to bottom, black, transparent, black)",
              }}
              whileHover={{ opacity: 1 }}
            />

            <motion.div
              animate={{
                scale: isDragging ? 1.02 : 1,
              }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-2xl p-14 text-center transition-all duration-500 ease-out relative z-10 ${
                isDragging
                  ? "border-primary bg-primary/15 shadow-[0_0_40px_rgba(var(--primary-rgb),0.35),inset_0_0_30px_rgba(var(--primary-rgb),0.1)]"
                  : "border-border/60 hover:border-primary/40 hover:bg-primary/[0.06]"
              }`}
            >
              {preview ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  <motion.div className="relative w-full max-w-md mx-auto group" whileHover="hover" initial="initial">
                    <motion.div
                      animate={{ opacity: [0.5, 0.8, 0.5] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                      className="absolute inset-0 bg-primary/10 blur-2xl rounded-xl"
                      variants={{
                        initial: { scale: 1 },
                        hover: { scale: 1.1 },
                      }}
                    />
                    <motion.img
                      src={preview || "/placeholder.svg"}
                      alt="Preview"
                      className="relative rounded-xl w-full h-auto max-h-96 object-contain shadow-lg"
                      variants={{
                        initial: { scale: 1, rotateY: 0 },
                        hover: { scale: 1.05, rotateY: 2, z: 50 },
                      }}
                      transition={{ duration: 0.4 }}
                    />
                  </motion.div>
                  <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedFile(null)
                        setPreview(null)
                        setError(null)
                      }}
                      className="mx-auto border-border/50 hover:bg-secondary/80 hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10"
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Choose Different Image
                    </Button>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  <motion.div className="relative w-20 h-20 mx-auto" whileHover="hover" initial="initial">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-2xl blur-xl"
                      variants={{
                        initial: { scale: 1, opacity: 0.5 },
                        hover: { scale: 1.3, opacity: 0.8 },
                      }}
                      transition={{ duration: 0.3 }}
                    />
                    <motion.div
                      className="relative w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/10"
                      variants={{
                        initial: { scale: 1, rotateZ: 0 },
                        hover: { scale: 1.1, rotateZ: 5, y: -5 },
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                      <Upload className="w-10 h-10 text-primary" />
                    </motion.div>
                  </motion.div>
                  <div>
                    <p className="text-xl font-semibold mb-2 text-foreground">Drag and drop an image here</p>
                    <p className="text-sm text-muted-foreground mb-6">or click to browse your files</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInput}
                      className="hidden"
                      id="file-input"
                    />
                    <label htmlFor="file-input">
                      <motion.div
                        whileHover={{ y: -3, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        className="relative inline-block"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent blur-xl opacity-50 rounded-lg" />
                        <Button
                          asChild
                          className="relative bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/40"
                        >
                          <span>Select Image</span>
                        </Button>
                      </motion.div>
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground">Supported formats: JPG, PNG, WEBP (Max 5MB)</p>
                </motion.div>
              )}
            </motion.div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 p-4 bg-destructive/10 border-2 border-destructive/30 rounded-xl backdrop-blur-sm relative overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 border-2 border-destructive rounded-xl"
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                />
                <p className="text-sm text-destructive font-medium relative z-10">{error}</p>
              </motion.div>
            )}

            {selectedFile && !error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mt-6 relative"
              >
                <motion.div whileHover={{ scale: 1.1, y: -5 }} whileTap={{ scale: 0.98 }} className="relative">
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-white" />
                  </div>
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="relative w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/40"
                    size="lg"
                  >
                    {isAnalyzing ? (
                      <>
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                          className="inline-block mr-2"
                        >
                          ⏳
                        </motion.span>
                        Analyzing Medicine...
                      </>
                    ) : (
                      <>
                        <Pill className="w-5 h-5 mr-2" />
                        Analyze Medicine
                      </>
                    )}
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </Card>
        </motion.div>

        {uploadHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl mx-auto mt-12"
          >
            <Card className="p-8 bg-card/25 backdrop-blur-2xl border-2 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-lg">Recent Uploads</h3>
              </div>
              <div className="grid grid-cols-5 gap-3">
                {uploadHistory.map((item, index) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ scale: 1.1, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelectFromHistory(item)}
                    className="relative aspect-square rounded-lg overflow-hidden border-2 border-border/50 hover:border-primary/50 transition-all group"
                  >
                    <img
                      src={item.preview || "/placeholder.svg"}
                      alt="History"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-white" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        <AnimatePresence>
          {showDisclaimer && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="max-w-3xl mx-auto mt-16 mb-8"
            >
              <Card className="p-4 bg-muted/20 backdrop-blur-md border-border/30 relative overflow-hidden group hover:border-primary/30 transition-all">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="flex items-start gap-3 relative z-10">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Medical Disclaimer:</strong> This information is AI-generated
                      and not a substitute for professional medical advice. Always consult with a qualified healthcare
                      provider before making any decisions about medication.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowDisclaimer(false)}
                    className="p-1 hover:bg-secondary rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="max-w-3xl mx-auto mt-16 mb-8"
        >
          <Card className="p-8 bg-card/20 backdrop-blur-xl border-border/40 shadow-2xl relative overflow-hidden group hover:shadow-[0_0_60px_rgba(var(--primary-rgb,99,102,241),0.15)] transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 20,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            />

            <div className="relative z-10 text-center space-y-6">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.3 }}
                className="flex items-center justify-center gap-2"
              >
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Built By</p>
              </motion.div>

              <motion.div
                className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 1.4 }}
              />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 1.5 }}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="relative group/name"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent blur-xl opacity-0 group-hover/name:opacity-60 transition-opacity duration-300 rounded-lg" />
                  <p className="relative text-xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] bg-clip-text text-transparent animate-[shimmer_3s_ease-in-out_infinite]">
                    Shashank R Sankannanavar
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 1.6 }}
                  className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent hidden sm:block"
                />

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 1.7 }}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="relative group/name"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-accent to-primary blur-xl opacity-0 group-hover/name:opacity-60 transition-opacity duration-300 rounded-lg" />
                  <p className="relative text-xl font-bold bg-gradient-to-r from-accent via-primary to-accent bg-[length:200%_100%] bg-clip-text text-transparent animate-[shimmer_3s_ease-in-out_infinite]">
                    Aishwarya S
                  </p>
                </motion.div>
              </div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 1.8 }}>
                <p className="text-xs text-muted-foreground/70">Built using AI technologies</p>
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
