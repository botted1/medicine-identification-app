"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Pill, AlertTriangle, Info, Users, Package, FlaskConical, ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface MedicineData {
  medicine_name: string
  composition: string
  uses: string[]
  dosage: string
  side_effects: string[]
  warnings: string[]
  drug_interactions: string[]
  alternatives: string[]
  manufacturer: string
  confidence: string
}

const CollapsibleSection = ({
  title,
  icon: Icon,
  children,
  variant = "default",
  delay = 0,
}: {
  title: string
  icon: any
  children: React.ReactNode
  variant?: "default" | "warning" | "danger"
  delay?: number
}) => {
  const [isOpen, setIsOpen] = useState(true)

  const variantStyles = {
    default: "border-white/[0.08] hover:shadow-[0_20px_60px_rgba(var(--primary-rgb),0.18)]",
    warning: "border-accent/25 hover:shadow-[0_20px_60px_rgba(var(--accent-rgb),0.18)]",
    danger: "border-destructive/25 hover:shadow-[0_20px_60px_rgba(220,38,38,0.18)]",
  }

  const iconBgStyles = {
    default: "bg-primary/10",
    warning: "bg-accent/10",
    danger: "bg-destructive/10",
  }

  const iconColorStyles = {
    default: "text-primary",
    warning: "text-accent",
    danger: "text-destructive",
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8, scale: 1.01 }}
    >
      <Card
        className={`p-8 bg-card/25 backdrop-blur-2xl border-2 shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-700 ease-out ${variantStyles[variant]} ${variant === "danger" ? "bg-destructive/[0.03]" : ""}`}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between gap-3 mb-4 group"
        >
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: variant === "default" ? 360 : variant === "warning" ? 180 : 10, scale: 1.15 }}
              transition={{ duration: variant === "default" ? 0.5 : 0.4 }}
              className={`p-2 rounded-lg ${iconBgStyles[variant]}`}
            >
              <Icon className={`w-5 h-5 ${iconColorStyles[variant]}`} />
            </motion.div>
            <h2 className="text-xl font-bold text-left">{title}</h2>
          </div>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </motion.div>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  )
}

export default function ResultsPage() {
  const [medicineData, setMedicineData] = useState<MedicineData | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Retrieve data from sessionStorage
    const dataStr = sessionStorage.getItem("medicineData")
    const imgStr = sessionStorage.getItem("medicineImage")

    if (!dataStr || !imgStr) {
      router.push("/")
      return
    }

    setMedicineData(JSON.parse(dataStr))
    setImageUrl(imgStr)
  }, [router])

  if (!medicineData || !imageUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full"
          ></motion.div>
          <p className="text-muted-foreground">Loading results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-[25%] left-[25%] w-[550px] h-[550px] rounded-full opacity-18 blur-[110px]"
          style={{
            background: "radial-gradient(circle, rgba(120, 122, 255, 0.4) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.14, 0.24, 0.14],
            x: [0, 40, 0],
          }}
          transition={{
            duration: 13,
            repeat: Number.POSITIVE_INFINITY,
            ease: [0.45, 0.05, 0.55, 0.95],
          }}
        />
        <motion.div
          className="absolute bottom-[20%] right-[25%] w-[500px] h-[500px] rounded-full opacity-15 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(180, 95, 255, 0.35) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1.15, 1, 1.15],
            opacity: [0.12, 0.2, 0.12],
          }}
          transition={{
            duration: 11,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 relative z-10 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <motion.div whileHover={{ x: -5, scale: 1.02 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              onClick={() => router.push("/")}
              className="mb-6 hover:bg-secondary/80 transition-all hover:shadow-md hover:shadow-primary/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Analyze Another Medicine
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5 mb-4"
          >
            <div className="relative">
              <motion.div
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                className="absolute inset-0 bg-primary/10 blur-xl rounded-xl"
                variants={{
                  initial: { scale: 1 },
                  hover: { scale: 1.1 },
                }}
              />
              <motion.img
                src={imageUrl || "/placeholder.svg"}
                alt="Medicine"
                className="relative w-full rounded-xl shadow-lg"
                variants={{
                  initial: { scale: 1 },
                  hover: { scale: 1.05, rotateY: 3, z: 50 },
                }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <div className="relative">
              <h1
                className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent"
                style={{ letterSpacing: "-0.025em" }}
              >
                {medicineData.medicine_name}
              </h1>
              <motion.div
                className="h-1.5 bg-gradient-to-r from-primary via-accent to-primary rounded-full mt-2"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "100%", opacity: 1 }}
                transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>

          {medicineData.confidence && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex items-center gap-4 mt-3 ml-[60px]"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Confidence:</span>
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  className={`relative overflow-hidden text-sm font-semibold px-4 py-1.5 rounded-lg transition-all cursor-default ${
                    medicineData.confidence === "high"
                      ? "bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-400 border-2 border-green-500/30"
                      : medicineData.confidence === "medium"
                        ? "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-400 border-2 border-yellow-500/30"
                        : "bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-400 border-2 border-red-500/30"
                  }`}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  />
                  <span className="relative z-10">{medicineData.confidence.toUpperCase()}</span>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-xs font-medium text-primary"
              >
                ✓ Identified
              </motion.div>
            </motion.div>
          )}
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-1"
          >
            <Card className="p-8 sticky top-6 bg-card/25 backdrop-blur-2xl border-2 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.35)] hover:shadow-[0_12px_48px_rgba(var(--primary-rgb),0.15),0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-700 ease-out">
              <h3 className="font-semibold mb-4 text-lg">Uploaded Image</h3>
              <motion.div className="relative mb-6 group" whileHover="hover" initial="initial">
                <motion.div
                  animate={{ opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                  className="absolute inset-0 bg-primary/10 blur-xl rounded-xl"
                  variants={{
                    initial: { scale: 1 },
                    hover: { scale: 1.1 },
                  }}
                />
                <motion.img
                  src={imageUrl || "/placeholder.svg"}
                  alt="Medicine"
                  className="relative w-full rounded-xl shadow-lg"
                  variants={{
                    initial: { scale: 1 },
                    hover: { scale: 1.05, rotateY: 3, z: 50 },
                  }}
                  transition={{ duration: 0.4 }}
                />
              </motion.div>
              {medicineData.manufacturer && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="space-y-3 p-4 bg-secondary/30 rounded-lg border border-border/30 transition-all hover:border-primary/30 hover:shadow-lg"
                >
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-foreground">Manufacturer:</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{medicineData.manufacturer}</p>
                </motion.div>
              )}
            </Card>
          </motion.div>

          <div className="md:col-span-2 space-y-7">
            <CollapsibleSection title="Composition" icon={FlaskConical} delay={0.4}>
              <p className="text-muted-foreground leading-relaxed">{medicineData.composition}</p>
            </CollapsibleSection>

            <CollapsibleSection title="Uses" icon={Info} delay={0.48}>
              <ul className="space-y-3">
                {medicineData.uses.map((use, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                    className="flex items-start gap-3 text-muted-foreground"
                  >
                    <span className="text-primary mt-1 text-lg">•</span>
                    <span className="leading-relaxed">{use}</span>
                  </motion.li>
                ))}
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Dosage Information" icon={Pill} delay={0.56}>
              <p className="text-muted-foreground leading-relaxed">{medicineData.dosage}</p>
              <p className="text-xs text-destructive mt-4 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                Note: This is general information only. Always follow your doctor's prescribed dosage.
              </p>
            </CollapsibleSection>

            <CollapsibleSection title="Common Side Effects" icon={AlertTriangle} variant="danger" delay={0.64}>
              <ul className="space-y-3">
                {medicineData.side_effects.map((effect, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                    className="flex items-start gap-3 text-muted-foreground"
                  >
                    <span className="text-destructive mt-1 text-lg">•</span>
                    <span className="leading-relaxed">{effect}</span>
                  </motion.li>
                ))}
              </ul>
            </CollapsibleSection>

            <CollapsibleSection title="Warnings & Precautions" icon={AlertTriangle} variant="danger" delay={0.72}>
              <ul className="space-y-3">
                {medicineData.warnings.map((warning, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ x: 4 }}
                    className="flex items-start gap-3 text-muted-foreground"
                  >
                    <span className="text-destructive mt-1 text-lg">⚠</span>
                    <span className="leading-relaxed">{warning}</span>
                  </motion.li>
                ))}
              </ul>
            </CollapsibleSection>

            {medicineData.drug_interactions && medicineData.drug_interactions.length > 0 && (
              <CollapsibleSection title="Drug Interactions" icon={AlertTriangle} variant="warning" delay={0.8}>
                <ul className="space-y-3">
                  {medicineData.drug_interactions.map((interaction, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ x: 4 }}
                      className="flex items-start gap-3 text-muted-foreground"
                    >
                      <span className="text-accent mt-1 text-lg">•</span>
                      <span className="leading-relaxed">{interaction}</span>
                    </motion.li>
                  ))}
                </ul>
              </CollapsibleSection>
            )}

            {medicineData.alternatives && medicineData.alternatives.length > 0 && (
              <CollapsibleSection title="Alternative Medicines" icon={Users} delay={0.88}>
                <div className="flex flex-wrap gap-3">
                  {medicineData.alternatives.map((alternative, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ scale: 1.08, y: -3 }}
                      className="px-4 py-2 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground rounded-lg text-sm font-medium border border-border/30 hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/10 cursor-default"
                    >
                      {alternative}
                    </motion.span>
                  ))}
                </div>
              </CollapsibleSection>
            )}

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.1 }}
            >
              <Card className="p-6 bg-muted/20 backdrop-blur-md border-border/30">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Important Medical Disclaimer:</strong> This information is
                  AI-generated for educational purposes only and should not be considered as professional medical
                  advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health
                  provider with any questions you may have regarding a medical condition or medication.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="max-w-4xl mx-auto mt-16 mb-8"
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
