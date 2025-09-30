import { CaseCard } from "./case-card"
// import { MedicalCase } from "@/lib/types"

// interface CaseGridProps {
//   cases: MedicalCase[]
//   viewMode?: "grid" | "list"
// }

export function CaseGrid({ cases, viewMode = "grid" }) {
  if (cases.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">표시할 사례가 없습니다.</p>
      </div>
    )
  }

  return (
    <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
      {cases.map((case_) => (
        <CaseCard key={case_.id} case={case_} viewMode={viewMode} />
      ))}
    </div>
  )
}
